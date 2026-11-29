// カード対戦の Service Worker(2026-11-29)
//
// 本人「モバイルデータで絵の読み込みが多すぎる」→ 小さい版の絵に続いて、1度取った絵・声・曲を端末に貯め、2回目からは通信しない。
//
// 守っていること(iwasaki では 2026-06 に、ページの HTML を貯める Service Worker で古い画面が出続ける事故があった。/sw.js の注記):
//  - 扱うのは /duel/ の下の素材ファイル(絵・声・曲・効果音・物語)だけ。ページの HTML も /_next/ の JS も一切さわらない(素通し)
//  - 登録の範囲(scope)は /english/duel だけ。ほかのページはこの Service Worker の外
//  - 一覧(manifest.json)と問題集(reading.json)は、いつも最新を取りに行く(取れないときだけ貯めた分)
//  - 絵や声を同じ名前で作り直したときのために、貯めた分は7日に1回だけ「変わった?」と問い合わせる(変わっていなければ数百バイト)
//  - 貯める数には上限を置き、古いものから捨てる
//
// 消したいときは CACHE の数字を上げる(全員の貯めた分が捨てられ、取り直しになる)。

const CACHE = 'duel-assets-v1';
const ASSET = /^\/duel\/(art|art-s|voice|bgm|sfx|opening|story)\/[^/]+\.(webp|png|jpg|mp3|m4a|ogg)$/;
const LIVE = /^\/duel\/(.*manifest\.json|reading\.json)$/;
const RECHECK_MS = 7 * 24 * 3600 * 1000;
const MAX_ITEMS = 4000;
let puts = 0;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys.filter((k) => k.startsWith('duel-assets-') && k !== CACHE).map((k) => caches.delete(k)));
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return;
    if (LIVE.test(url.pathname)) { event.respondWith(networkFirst(req, url)); return; }
    if (ASSET.test(url.pathname)) { event.respondWith(cacheFirst(req, url)); return; }
    // それ以外(ページ・JS・API)は何もしない = いつもどおりネットへ
});

const keyOf = (url) => url.origin + url.pathname;   // ?v= などは無視して1つにまとめる

/** 貯める。いつ貯めたかを x-duel-at に書いておく(7日ごとの問い合わせに使う) */
async function store(cache, key, res) {
    const headers = new Headers(res.headers);
    headers.set('x-duel-at', String(Date.now()));
    const body = await res.blob();
    await cache.put(key, new Response(body, { status: 200, statusText: 'OK', headers }));
    if (++puts % 50 === 0) trim(cache);
}

async function trim(cache) {
    const keys = await cache.keys();   // 入れた順に並ぶ
    if (keys.length <= MAX_ITEMS) return;
    await Promise.all(keys.slice(0, keys.length - MAX_ITEMS + 200).map((k) => cache.delete(k)));
}

async function cacheFirst(req, url) {
    const cache = await caches.open(CACHE);
    const key = keyOf(url);
    let res = await cache.match(key);
    if (res) {
        const at = Number(res.headers.get('x-duel-at') || 0);
        if (Date.now() - at > RECHECK_MS) recheck(cache, key, res);
    } else {
        // 声や曲は、再生のときに一部だけ(Range)を頼んでくる。貯めるのは丸ごとなので、ここでは丸ごと取る
        const net = await fetch(key, { credentials: 'same-origin' });
        if (!net.ok || net.status !== 200) return net;
        await store(cache, key, net.clone());
        res = net;
    }
    const range = req.headers.get('range');
    return range ? slice(res, range) : res;
}

/** 7日たった分: 変わっていなければ 304(中身は来ない)。変わっていれば新しい方を貯める */
async function recheck(cache, key, old) {
    try {
        const headers = {};
        const etag = old.headers.get('etag'), lm = old.headers.get('last-modified');
        if (etag) headers['If-None-Match'] = etag;
        if (lm) headers['If-Modified-Since'] = lm;
        const net = await fetch(key, { headers, cache: 'no-store', credentials: 'same-origin' });
        if (net.status === 200) await store(cache, key, net);
        else if (net.status === 304) await store(cache, key, old.clone());
    } catch { /* 通信できなければ、次の機会に */ }
}

/** 一覧と問題集: 新しい方を取りに行き、取れたら貯め直す。通信できないときだけ貯めた分 */
async function networkFirst(req, url) {
    const cache = await caches.open(CACHE);
    try {
        const net = await fetch(req);
        if (net.ok && net.status === 200) await store(cache, keyOf(url), net.clone());
        return net;
    } catch (e) {
        const hit = await cache.match(keyOf(url));
        if (hit) return hit;
        throw e;
    }
}

/** 貯めた丸ごとの音から、頼まれた範囲だけを切り出す(206) */
async function slice(res, range) {
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    const buf = await res.clone().arrayBuffer();
    const size = buf.byteLength;
    let start = m && m[1] ? Number(m[1]) : 0;
    let end = m && m[2] ? Number(m[2]) : size - 1;
    if (m && !m[1] && m[2]) { start = Math.max(0, size - Number(m[2])); end = size - 1; }
    end = Math.min(end, size - 1);
    if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    return new Response(buf.slice(start, end + 1), {
        status: 206, statusText: 'Partial Content',
        headers: { 'Content-Type': res.headers.get('Content-Type') || 'application/octet-stream', 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' },
    });
}
