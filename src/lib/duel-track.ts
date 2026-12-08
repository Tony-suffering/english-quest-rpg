/**
 * WORD DUEL の足あと(1人ずつ)。旅・最初の3戦・本編(町)から呼ぶ。読むのは /word-duel/admin。
 * 送るもの: 端末の番号(この端末で作った乱数)、段の名前、入口、端末の種類、最初に来た所、感想の文。名前・メールは送らない。
 * 自動で残るもの: 環境(画面の大きさ・言語・時間帯)、3回押した時点の印、離れた画面と秒数、押すだけの感想。機械か人かを見分けるため。
 * 送らない時: とにおラボ以外 / アドレスに ?me / 作者の端末(管理画面を1回開くと印が付く) / 機械で動かしているブラウザ。
 */
export type Area = 'quest' | 'play' | 'town' | 'official' | 'spin';
const OWNER = 'duel:owner:v1', VIDK = 'duel:vid:v1', SRCK = 'duel:src:v1', LAST = 'duel:track:last:v1';

/** この端末を作者として覚える(以後は数えない)。管理画面が開いたときに呼ぶ */
export function markOwner(on = true) { try { if (on) localStorage.setItem(OWNER, '1'); else localStorage.removeItem(OWNER); } catch { /* 同上 */ } }
export function isOwner() { try { return localStorage.getItem(OWNER) === '1'; } catch { return false; } }

/** 数えてよい端末か(とにおラボ・?me なし・作者でない・機械でない) */
export function countable(): boolean {
    try {
        if (typeof window === 'undefined') return false;
        if (!/toniolab\.com$/.test(window.location.hostname)) return false;
        if (/[?&]me\b/.test(window.location.search)) return false;
        if (navigator.webdriver) return false;   // 機械で動かしているブラウザ(自動の確認など)
        if (isOwner()) return false;
        return true;
    } catch { return false; }
}

function vid(): string {
    let v = localStorage.getItem(VIDK);
    if (!v || !/^[a-z0-9]{6,16}$/.test(v)) { v = Math.random().toString(36).slice(2, 10).padEnd(8, '0'); localStorage.setItem(VIDK, v); }
    return v;
}
/** 端末の種類と OS(画面の幅と UA から) */
function device(): { dev: string; os: string } {
    const ua = navigator.userAgent;
    const os = /Android/i.test(ua) ? 'Android' : /iPhone|iPod/i.test(ua) ? 'iPhone' : /iPad/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'iPad' : /Windows/i.test(ua) ? 'Windows' : /Mac OS X/i.test(ua) ? 'Mac' : /Linux/i.test(ua) ? 'Linux' : 'ほか';
    const touch = navigator.maxTouchPoints > 0;
    const w = Math.min(window.screen.width, window.screen.height);
    const dev = os === 'iPad' || (touch && w >= 600 && /Android/i.test(ua) && !/Mobile/i.test(ua)) ? 'タブレット' : /Mobi|iPhone|Android/i.test(ua) ? 'スマホ' : 'PC';
    return { dev, os };
}
/** 最初に来た所(1回だけ決める): ?from= / utm_source / 前のページのホスト / 直接 */
function source(): string {
    let s = localStorage.getItem(SRCK);
    if (s) return s;
    const q = new URLSearchParams(window.location.search);
    const tag = q.get('utm_source') || q.get('ref');
    let host = '';
    try { host = document.referrer ? new URL(document.referrer).hostname : ''; } catch { /* 読めなければ直接 */ }
    if (host && /toniolab\.com$/.test(host)) host = '';
    const named = (h: string) => /(^|\.)x\.com$|twitter\.com$|t\.co$/.test(h) ? 'X' : /note\.com$/.test(h) ? 'note' : /google\./.test(h) ? 'Google' : /line\.me$/.test(h) ? 'LINE' : /instagram\.com$/.test(h) ? 'Instagram' : /youtube\.com$/.test(h) ? 'YouTube' : h;
    s = tag ? tag.slice(0, 40) : host ? named(host) : '直接';
    localStorage.setItem(SRCK, s);
    return s;
}

// ── 自動で残るもの(本人 2026-12-07「来た人にフィードバックをのこさせないと成長はない。自動で全部」「ボットとかみきわめて」) ──
let WHERE = '', AREA_NOW: Area = 'quest', MOVES = 0, TAPS = 0, KEYS = 0, T0 = 0, wired = false, lastLeave = 0;
/** いま見ている画面の名前。離れたときに、どこで離れたかとして送る */
export function trackWhere(s: string) { WHERE = s.slice(0, 80); }
const secs = () => Math.round((Date.now() - (T0 || Date.now())) / 1000);
const hands = () => `動かした${MOVES} 押した${TAPS}${KEYS ? ` 鍵${KEYS}` : ''}`;
/** 機械か人かを見分ける材料: 画面の大きさ・言語・時間帯・自動操作の印 */
function env(): string {
    let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* 読めなければ空 */ }
    return `画面${window.screen.width}x${window.screen.height} 窓${window.innerWidth}x${window.innerHeight} ・ ${navigator.language || '?'} ・ ${tz || '?'} ・ ${navigator.webdriver ? '自動操作' : '手動'}${document.referrer ? ` ・ 前 ${(() => { try { return new URL(document.referrer).hostname; } catch { return '?'; } })()}` : ''}`;
}
function raw(area: Area, step: string, note: string) {
    try {
        const body = JSON.stringify({ v: vid(), area, step, ...device(), src: source(), page: window.location.pathname.slice(0, 60), note: note.slice(0, 600) });
        if (navigator.sendBeacon) navigator.sendBeacon('/duel-log', new Blob([body], { type: 'application/json' }));
        else fetch('/duel-log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => { /* 届かなくても続く */ });
    } catch { /* 同上 */ }
}
function leave() {
    if (!countable() || Date.now() - lastLeave < 15000) return;
    lastLeave = Date.now();
    raw(AREA_NOW, 'leave', `${WHERE || '?'} ・ ${secs()}秒 ・ ${hands()}`);
}
function wire() {
    if (wired) return; wired = true; T0 = Date.now();
    window.addEventListener('pointermove', e => { if (e.isTrusted && MOVES < 9999) MOVES++; }, { passive: true });
    window.addEventListener('pointerdown', e => { if (e.isTrusted) { TAPS++; if (TAPS === 3 && countable()) raw(AREA_NOW, 'hand', `${secs()}秒で3回目 ・ ${hands()} ・ ${e.pointerType || '?'}`); } }, { passive: true });
    window.addEventListener('keydown', e => { if (e.isTrusted) KEYS++; }, { passive: true });
    window.addEventListener('pagehide', leave);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') leave(); });
}
/** 押すだけの感想(同じ場所では1回)。at = どこで聞いたか */
export function react(area: Area, at: string, label: string) { if (countable()) raw(area, 'react', `${at}: ${label}`); }

/** 足あとを1つ送る。同じ段は10分に1回まで(連打や再読み込みで埋まらないように) */
export function track(area: Area, step: string, note?: string): Promise<boolean> {
    try {
        if (!countable()) return Promise.resolve(false);
        AREA_NOW = area; wire();
        if (!sessionStorage.getItem('duel:env:v1')) { sessionStorage.setItem('duel:env:v1', '1'); raw(area, 'env', env()); }
        if (step !== 'feedback') {
            const last: Record<string, number> = JSON.parse(sessionStorage.getItem(LAST) || '{}');
            const key = `${area}:${step}`;
            if (last[key] && Date.now() - last[key] < 600000) return Promise.resolve(false);
            last[key] = Date.now(); sessionStorage.setItem(LAST, JSON.stringify(last));
        }
        const body = JSON.stringify({ v: vid(), area, step, ...device(), src: source(), page: window.location.pathname.slice(0, 60), note: note ? note.slice(0, 600) : undefined });
        if (step !== 'feedback' && navigator.sendBeacon) { navigator.sendBeacon('/duel-log', new Blob([body], { type: 'application/json' })); return Promise.resolve(true); }
        return fetch('/duel-log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).then(r => r.ok).catch(() => false);
    } catch { return Promise.resolve(false); }
}
