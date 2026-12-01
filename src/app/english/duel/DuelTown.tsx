'use client';

/**
 * カード対戦(単語パック)のホーム = 上から見た街。建物が、そのまま行き先になる。建物には入れて、中の家具が機能の入口。
 * 本人(2026-11-30)「ホーム画面がしょぼい。導線が命。2Dの昔のRPGみたいな町を」「PC 画面にカスタマイズされてない」「建物の中も。ちゃんと機能がないと、はりぼて」
 * 本人(2026-12-01)「アートのクオリティをもっと高めて。テーマをちゃんと反映させて」「しょぼすぎる」
 *   - 絵は public/duel/town/<場面>.webp(1536×1024。scripts/duel-town-generate.mjs)。テーマ = 消された物語のページを、おばあちゃんがホチキスで留めた街。
 *     絵柄のちがう世界の継ぎはぎで、継ぎ目に針と金色の糸。建物の中も、1部屋ずつ絵柄がちがう
 *   - 運び屋は「絵がつく前に消された登場人物」なので、色がない(紙の白と鉛筆の線、赤いマフラーだけ)。歩くコマは public/duel/town/hero.webp(scripts/duel-town-hero.mjs)。
 *     絵の上の道(下の SCENES の点と線)に沿って歩く
 *   - 絵を作り直したら、SCENES の座標(絵のドット)を絵に合わせて書き直す
 *   - 横長の画面(PC)は、街を左に大きく、右に目標とボタン。縦長(スマホ)は上から順に積む
 *   - 触っていないとき(body.duel-rest)と、裏のタブでは、描き直さない(端末を熱くしない)
 * iwasaki とトニオラボで同じファイルを置く。
 */

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

type Lang = 'ja' | 'en';
export type TownSpot = { key: string; label: [string, string]; place?: [string, string]; note?: string; badge?: string; on: () => void };
/** 建物の中の家具(左・中・右の順に3つまで)。key が next と同じなら光る */
export type TownRooms = Record<string, TownSpot[]>;

const IW = 1536, IH = 1024;
// 運び屋のコマの表: 横4コマ × 縦3向き(正面・背中・右向き)。1コマ 240×320、足元はコマの下から8ドット。立ち姿は3コマ目
const HC = 240, HR = 320, HFOOT = 8, IDLE = 2;
type Pt = [number, number];
/** at = 立つ点の番号、box = 押せる範囲 [x, y, w, h]、tag = 名札の位置。どれも絵のドット */
type Place = { at: number; box: [number, number, number, number]; tag: Pt };
/** size = 運び屋の背の高さ(絵のドット) */
type Scene = { nodes: Pt[]; links: [number, number][]; start: number; exit: number; size: number; speed: number; places: Record<string, Place> };
type SceneKey = 'town' | 'duel' | 'zukan' | 'daily' | 'record' | 'practice';

/** 部屋。0=入口 1=まん中 2,3,4=左・中・右の家具の前 5=出口 */
const room = (door: Pt, mid: Pt, a: Pt, b: Pt, c: Pt, out: Pt, boxes: [number, number, number, number][], tags: Pt[], size = 150): Scene => ({
    nodes: [door, mid, a, b, c, out], links: [[0, 1], [1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [0, 5]], start: 0, exit: 5, size, speed: 640,
    places: { a: { at: 2, box: boxes[0], tag: tags[0] }, b: { at: 3, box: boxes[1], tag: tags[1] }, c: { at: 4, box: boxes[2], tag: tags[2] } },
});
export const SCENES: Record<SceneKey, Scene> = {
    town: {
        // 0 広場の南 1〜8 噴水のまわり(北から時計回り) 9 依頼所 10〜13 図鑑の館へ 14〜17 印刷室へ 18〜20 立て札の前へ 21〜22 家へ 23〜25 練習場へ
        nodes: [[765, 700], [765, 405], [885, 440], [935, 520], [885, 605], [765, 640], [645, 605], [595, 520], [645, 440],
            [765, 338], [535, 468], [400, 440], [310, 408], [268, 378], [995, 468], [1130, 440], [1210, 402], [1240, 384],
            [905, 745], [918, 885], [790, 945], [1005, 795], [1092, 822], [1183, 850], [585, 930], [455, 952], [432, 900]],
        links: [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 1], [5, 0], [1, 9], [7, 10], [10, 11], [11, 12], [12, 13], [3, 14], [14, 15], [15, 16], [16, 17],
            [0, 18], [4, 18], [18, 19], [19, 20], [18, 21], [21, 22], [22, 23], [20, 24], [24, 25], [25, 26]],
        start: 0, exit: -1, size: 88, speed: 520,
        places: {
            duel: { at: 9, box: [500, 20, 540, 310], tag: [765, 108] },
            zukan: { at: 13, box: [85, 110, 360, 265], tag: [265, 120] },
            daily: { at: 17, box: [1030, 110, 400, 285], tag: [1250, 110] },
            practice: { at: 26, box: [120, 580, 470, 310], tag: [370, 585] },
            record: { at: 23, box: [1000, 590, 350, 255], tag: [1190, 595] },
            guide: { at: 20, box: [640, 750, 250, 160], tag: [765, 742] },
        },
    },
    duel: room([770, 870], [770, 620], [320, 430], [780, 445], [1200, 440], [770, 985], [[140, 80, 350, 300], [540, 130, 520, 280], [1110, 80, 340, 310]], [[315, 62], [790, 62], [1280, 62]]),
    zukan: room([765, 800], [765, 660], [330, 520], [765, 565], [1225, 520], [765, 950], [[110, 80, 410, 390], [600, 80, 340, 430], [1040, 190, 380, 290]], [[315, 52], [765, 52], [1230, 170]]),
    daily: room([765, 810], [765, 610], [410, 400], [790, 425], [1175, 440], [765, 950], [[270, 60, 250, 280], [560, 80, 440, 310], [1010, 150, 400, 250]], [[395, 50], [800, 50], [1210, 132]]),
    record: room([765, 840], [765, 630], [350, 405], [765, 432], [1115, 402], [765, 965], [[210, 60, 280, 310], [600, 140, 340, 255], [1030, 130, 340, 250]], [[350, 52], [765, 122], [1150, 118]]),
    practice: room([765, 700], [765, 560], [380, 425], [765, 432], [1160, 425], [765, 870], [[230, 215, 300, 180], [650, 200, 230, 195], [1050, 140, 230, 260]], [[380, 205], [765, 185], [1160, 128]], 128),
};
const SLOT = ['a', 'b', 'c'];
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** 点から点への、いちばん短い道(点の番号の列。出発点は含まない) */
function route(sc: Scene, from: number, to: number): number[] {
    const n = sc.nodes.length, d = new Array<number>(n).fill(Infinity), prev = new Array<number>(n).fill(-1), done = new Array<boolean>(n).fill(false);
    d[from] = 0;
    for (let k = 0; k < n; k++) {
        let u = -1; for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || d[i] < d[u])) u = i;
        if (u < 0 || d[u] === Infinity) break; done[u] = true;
        for (const [a, b] of sc.links) { const v = a === u ? b : b === u ? a : -1; if (v < 0) continue; const w = d[u] + dist(sc.nodes[u], sc.nodes[v]); if (w < d[v]) { d[v] = w; prev[v] = u; } }
    }
    const out: number[] = []; if (d[to] === Infinity) return out;
    for (let v = to; v !== from && v >= 0; v = prev[v]) out.unshift(v);
    return out;
}

const TOWN_CSS = `
@keyframes dt-arrow { 0%,100% { transform: translate(-50%, 0); } 50% { transform: translate(-50%, -7px); } }
@keyframes dt-ring { 0% { opacity: .9; transform: scale(.94); } 100% { opacity: 0; transform: scale(1.1); } }
.dt-tag { transition: transform .12s ease; }
.dt-lab.on .dt-tag { transform: translate(-50%, -3px) scale(1.06); }
.dt-glow { opacity: 0; transition: opacity .15s ease; }
.dt-hit:hover .dt-glow { opacity: 1; }
`;
const useIso = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
/** いまいる場所。ほかの画面(図鑑など)から戻ったとき、同じ部屋・同じ位置から続ける */
const MEM: { scene: SceneKey; at: number } = { scene: 'town', at: 0 };
const IMG = new Map<string, HTMLImageElement>();
/** 絵を読む。small = 幅800の軽い版 */
function loadPic(key: SceneKey, small: boolean, done: (im: HTMLImageElement) => void) {
    const id = `${key}${small ? '-s' : ''}`; let im = IMG.get(id);
    if (!im) { im = new Image(); im.decoding = 'async'; im.src = `/duel/town/${id}.webp`; IMG.set(id, im); }
    const got = im;
    if (got.complete && got.naturalWidth) done(got); else got.addEventListener('load', () => done(got), { once: true });
}
// 舞う紙きれ(この街は紙でできている)。位置は時刻から決まるので、覚えておく物はない
const MOTES = Array.from({ length: 16 }, (_, i) => ({ x: (i * 397) % IW, y: (i * 211) % IH, v: 14 + (i * 7) % 16, w: 5 + (i % 3) * 2, ph: i * 1.7 }));

type Walk = { at: number; hx: number; hy: number; dir: number; flip: boolean; wf: number; t: number; path: number[] | null; from: Pt; t0: number; done: (() => void) | null };

export function Town({ spots, rooms, next, lang, top, under }: { spots: TownSpot[]; rooms?: TownRooms; next: string; lang: Lang; top?: React.ReactNode; under?: React.ReactNode }) {
    const J = (ja: string, en: string) => lang === 'ja' ? ja : en;
    const wrap = useRef<HTMLDivElement>(null);
    const cvRef = useRef<HTMLCanvasElement>(null);
    const hero = useRef<HTMLImageElement | null>(null);
    const pic = useRef<HTMLImageElement | null>(null);
    const [box, setBox] = useState({ cw: 0, vh: 0, dpr: 1 });
    const [hover, setHover] = useState('');
    const [sceneKey, setSceneKey] = useState<SceneKey>(MEM.scene);
    const [fade, setFade] = useState(true);
    const sc = SCENES[sceneKey], inRoom = sceneKey !== 'town';
    const scRef = useRef(sc); scRef.current = sc;
    const p0 = sc.nodes[MEM.at] || sc.nodes[sc.start];
    const st = useRef<Walk>({ at: MEM.at, hx: p0[0], hy: p0[1], dir: inRoom ? 1 : 0, flip: false, wf: IDLE, t: 0, path: null, from: p0, t0: 0, done: null });
    const raf = useRef(0);
    const timers = useRef<number[]>([]);

    const paint = useCallback(() => {
        const cv = cvRef.current, im = pic.current; if (!cv || !im || !im.naturalWidth) return;
        const c = cv.getContext('2d'); if (!c) return;
        const s = st.current, k = cv.width / IW, hh = scRef.current.size * k * (HR / (HR - HFOOT - 22)), hw = hh * HC / HR;
        c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
        c.drawImage(im, 0, 0, cv.width, cv.height);
        // 紙きれ
        for (const m of MOTES) { const t = s.t * 0.14, x = ((m.x + t * m.v * 0.6 + Math.sin(t * 0.7 + m.ph) * 26) % IW) * k, y = ((m.y + t * m.v) % IH) * k, a = 0.5 + 0.5 * Math.sin(t * 1.3 + m.ph);
            c.globalAlpha = 0.28 + a * 0.4; c.fillStyle = '#fffaf0'; c.fillRect(x, y, m.w * k * (0.4 + a * 0.6), m.w * 0.7 * k); }
        c.globalAlpha = 1;
        // 運び屋(足元が hx, hy)
        const h = hero.current, hx = s.hx * k - hw / 2, hy = s.hy * k - hh * (1 - HFOOT / HR);
        c.fillStyle = 'rgba(10,8,20,0.36)'; c.beginPath(); c.ellipse(s.hx * k, s.hy * k - hh * 0.012, hw * 0.3, hh * 0.05, 0, 0, Math.PI * 2); c.fill();
        if (h && h.naturalWidth) {
            const sx = s.wf * HC, sy = s.dir * HR;
            if (s.flip) { c.save(); c.translate(hx + hw, hy); c.scale(-1, 1); c.drawImage(h, sx, sy, HC, HR, 0, 0, hw, hh); c.restore(); }
            else c.drawImage(h, sx, sy, HC, HR, hx, hy, hw, hh);
        }
    }, []);

    // 運び屋の絵と、動きの刻み。触っていないときと裏のタブでは進めない
    useEffect(() => {
        const hi = new Image(); hi.src = '/duel/town/hero.webp'; hi.onload = () => paint(); hero.current = hi;
        const iv = window.setInterval(() => {
            if (document.hidden || document.body.classList.contains('duel-rest') || st.current.path) return;
            st.current.t += 1; paint();
        }, 130);
        const tm = timers.current;
        return () => { window.clearInterval(iv); cancelAnimationFrame(raf.current); tm.forEach(t => window.clearTimeout(t)); };
    }, [paint]);

    // 画面の大きさ
    useEffect(() => {
        const read = () => setBox({ cw: wrap.current?.clientWidth || 0, vh: window.innerHeight, dpr: window.devicePixelRatio || 1 });
        read();
        const ro = new ResizeObserver(read); if (wrap.current) ro.observe(wrap.current);
        window.addEventListener('resize', read);
        return () => { ro.disconnect(); window.removeEventListener('resize', read); };
    }, []);
    const { cw, vh, dpr } = box;
    const wide = cw >= 720 && cw / Math.max(1, vh) >= 1.3;
    let mapW = 0, sideW = 0;
    if (cw) {
        if (wide) {
            sideW = Math.max(270, Math.min(400, Math.round(cw * 0.3)));
            mapW = Math.max(300, Math.min(cw - sideW - 18, (vh - 70) * IW / IH));
            sideW = Math.max(270, Math.min(440, cw - mapW - 18));
        } else mapW = Math.min(cw, 900, Math.max(320, (vh - 330) * IW / IH));
    }
    const mapH = mapW * IH / IW;
    const bw = mapW ? Math.min(IW, Math.round(mapW * dpr)) : 0, small = !!bw && bw <= 820;

    // 場面の絵を読んで、描く
    useEffect(() => {
        if (!bw) return;
        let live = true;
        loadPic(sceneKey, small, im => { if (!live) return; pic.current = im; const cv = cvRef.current; if (cv) { if (cv.width !== bw) { cv.width = bw; cv.height = Math.round(bw * IH / IW); } paint(); } setFade(false); });
        if (sceneKey === 'town' && rooms && small) (Object.keys(rooms) as SceneKey[]).forEach(k => { if (SCENES[k]) loadPic(k, small, () => { /* 軽い版だけ先読み(大きい版は入るときに読む) */ }); });
        return () => { live = false; };
    }, [sceneKey, bw, small, paint, wide]);   // eslint-disable-line react-hooks/exhaustive-deps

    const jump = useCallback((to: SceneKey, at: number, dir: number) => {
        setFade(true);
        timers.current.push(window.setTimeout(() => {
            const s = st.current, p = SCENES[to].nodes[at]; cancelAnimationFrame(raf.current);
            s.path = null; s.done = null; s.at = at; s.hx = p[0]; s.hy = p[1]; s.dir = dir; s.flip = false; s.wf = IDLE;
            MEM.scene = to; MEM.at = at; setSceneKey(to);
        }, 200));
    }, []);

    // 横長で背の低い画面では、右の欄を縮めて1画面に収める(スクロールさせない)
    const sideRef = useRef<HTMLDivElement>(null), holdRef = useRef<HTMLDivElement>(null);
    const avail = Math.max(mapH, vh - 70);
    useIso(() => {
        const el = sideRef.current, hold = holdRef.current; if (!el || !hold || !wide) return;
        const fits = (v: number) => { el.style.width = `${sideW / v}px`; return el.offsetHeight * v <= avail; };
        let z = 1;
        if (!fits(1)) { let lo = 0.5, hi = 1; for (let i = 0; i < 7; i++) { const mid = (lo + hi) / 2; if (fits(mid)) lo = mid; else hi = mid; } z = lo; }   // 収まるいちばん大きい倍率
        el.style.width = `${sideW / z}px`; el.style.transform = `scale(${z})`; hold.style.height = `${el.offsetHeight * z}px`;
    });

    // 歩く。道の点から点へ、同じ速さで
    const loop = useCallback((now: number) => {
        const s = st.current, S = scRef.current; if (!s.path) return;
        let left = Math.max(0, now - s.t0) / 1000 * S.speed, a = s.from, i = 0;
        for (; i < s.path.length; i++) { const b = S.nodes[s.path[i]], d = dist(a, b); if (left <= d) { const f = d ? left / d : 1, dx = b[0] - a[0], dy = b[1] - a[1];
            s.hx = a[0] + dx * f; s.hy = a[1] + dy * f;
            if (Math.abs(dx) > Math.abs(dy) * 1.15) { s.dir = 2; s.flip = dx < 0; } else { s.dir = dy > 0 ? 0 : 1; s.flip = false; }
            break; } left -= d; a = b; }
        if (i >= s.path.length) {
            const last = s.path[s.path.length - 1], p = S.nodes[last], d = s.done;
            s.at = last; MEM.at = last; s.hx = p[0]; s.hy = p[1]; s.path = null; s.done = null; s.wf = IDLE;
            if (d && last !== S.exit) { s.dir = 1; s.flip = false; }                 // 着いたら、建物や家具のほうを向く
            paint();
            if (d) timers.current.push(window.setTimeout(d, 170));
            return;
        }
        s.wf = Math.floor(Math.max(0, now - s.t0) / 125) % 4;
        paint();
        raf.current = requestAnimationFrame(loop);
    }, [paint]);
    const walkTo = useCallback((path: number[], done: (() => void) | null) => {
        const s = st.current; cancelAnimationFrame(raf.current);
        s.from = [s.hx, s.hy]; s.path = path; s.t0 = performance.now(); s.done = done;
        raf.current = requestAnimationFrame(loop);
    }, [loop]);

    // 押せる所。街では建物、部屋では家具
    type Hot = { key: string; label: string; badge?: string; pl: Place; isNext: boolean; act: () => void };
    const L = (t: [string, string]) => t[lang === 'ja' ? 0 : 1];
    const hots: Hot[] = inRoom
        ? (rooms?.[sceneKey] || []).slice(0, 3).map((it, i) => ({ key: it.key, label: L(it.label), badge: it.badge, pl: sc.places[SLOT[i]], isNext: it.key === next, act: it.on }))
        : spots.filter(s => sc.places[s.key]).map(s => ({ key: s.key, label: L(s.label), badge: s.badge, pl: sc.places[s.key], isNext: s.key === next || !!rooms?.[s.key]?.some(it => it.key === next),
            act: rooms?.[s.key]?.length && SCENES[s.key as SceneKey] ? () => jump(s.key as SceneKey, SCENES[s.key as SceneKey].start, 1) : s.on }));
    const hotsRef = useRef(hots); hotsRef.current = hots;
    const leave = useCallback(() => { if (sceneKey !== 'town') jump('town', SCENES.town.places[sceneKey].at, 0); }, [sceneKey, jump]);
    const go = (h: Hot) => {
        const s = st.current;
        if (s.path && s.done) { cancelAnimationFrame(raf.current); s.path = null; s.done = null; h.act(); return; }   // 歩いている途中でもう1回押したら、すぐ入る
        if (s.path) return;
        const path = route(sc, s.at, h.pl.at);
        if (!path.length) { s.dir = 1; s.flip = false; paint(); h.act(); return; }
        walkTo(path, h.act);
    };
    const goExit = () => { const s = st.current; if (s.path) { if (s.done) leave(); return; } const path = route(sc, s.at, sc.exit); if (!path.length) { leave(); return; } walkTo(path, leave); };
    // 矢印キー・WASD で、道の次の点へ歩く。建物や家具の前で上(か Enter)を押すと使う。部屋の出口では下で出る
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            const s = st.current, S = scRef.current; if (s.path || fade) return;
            const here = hotsRef.current.find(h => h.pl.at === s.at);
            if ((e.key === 'Enter' || e.key === ' ') && here) { e.preventDefault(); s.dir = 1; s.flip = false; paint(); here.act(); return; }
            const d = ({ ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] } as Record<string, Pt>)[e.key];
            if (!d) return;
            e.preventDefault();
            const me = S.nodes[s.at]; let best = -1, bs = 0.5;
            for (const [a, b] of S.links) { const v = a === s.at ? b : b === s.at ? a : -1; if (v < 0) continue; const q = S.nodes[v], len = dist(me, q) || 1, dot = ((q[0] - me[0]) * d[0] + (q[1] - me[1]) * d[1]) / len; if (dot > bs) { bs = dot; best = v; } }
            if (best < 0) { if (here && d[1] === -1) { s.dir = 1; s.flip = false; paint(); here.act(); } return; }
            walkTo([best], best === S.exit ? leave : null);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [fade, paint, walkTo, leave]);

    const PX = (v: number) => `${(v / IW) * 100}%`, PY = (v: number) => `${(v / IH) * 100}%`;
    const fs = Math.max(9.5, Math.min(19, (mapW || 360) * 0.0215));
    const here = spots.find(s => s.key === sceneKey);
    const mapEl = (
        <div style={{ position: 'relative', width: '100%', aspectRatio: `${IW} / ${IH}`, borderRadius: 14, overflow: 'hidden', border: '3px solid #D4AF37', boxShadow: '0 16px 40px rgba(0,0,0,0.6), inset 0 0 0 2px rgba(255,246,200,0.3)', background: '#17110d' }}>
            <canvas ref={cvRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: fade ? 0 : 1, transition: `opacity ${fade ? 0.18 : 0.32}s ease` }} />
            {/* 押せる建物・家具と、名札 */}
            {!fade && hots.map(s => {
                const pl = s.pl, isNext = s.isNext;
                return (
                    <div key={`${sceneKey}-${s.key}`}>
                        <button data-town={s.key} className="dt-hit" aria-label={s.label} onClick={() => go(s)} onMouseEnter={() => setHover(s.key)} onMouseLeave={() => setHover(h => h === s.key ? '' : h)}
                            style={{ position: 'absolute', left: PX(pl.box[0]), top: PY(pl.box[1]), width: PX(pl.box[2]), height: PY(pl.box[3]), border: 'none', background: 'transparent', padding: 0, cursor: 'pointer', zIndex: 2 }}>
                            <span className="dt-glow" style={{ position: 'absolute', inset: '4%', borderRadius: 16, boxShadow: '0 0 0 2px rgba(255,246,200,0.75), 0 0 22px 4px rgba(246,200,95,0.55)', pointerEvents: 'none' }} />
                            {isNext && <span style={{ position: 'absolute', inset: '4%', borderRadius: 16, border: '3px solid #FFF6C8', boxShadow: '0 0 20px 5px rgba(246,200,95,0.9)', animation: 'dt-ring 1.3s ease-out infinite', pointerEvents: 'none' }} />}
                        </button>
                        <div className={`dt-lab${hover === s.key ? ' on' : ''}`} style={{ position: 'absolute', left: PX(pl.tag[0]), top: PY(pl.tag[1]), pointerEvents: 'none', zIndex: 3 }}>
                            {isNext && <div style={{ position: 'absolute', left: 0, bottom: '100%', marginBottom: 2, transform: 'translate(-50%, 0)', animation: 'dt-arrow .9s ease-in-out infinite', whiteSpace: 'nowrap', fontSize: fs * 0.9, fontWeight: 900, color: '#2A1F08', background: 'linear-gradient(180deg, #FFF6C8, #F6C85F)', border: '2px solid #2A1F08', borderRadius: 999, padding: '1px 9px' }}>{J('つぎはここ ▼', 'GO HERE ▼')}</div>}
                            <div className="dt-tag" style={{ transform: 'translate(-50%, 0)', whiteSpace: 'nowrap', fontSize: fs, fontWeight: 900, letterSpacing: 1, color: '#FFF6C8', background: 'rgba(20,14,4,0.88)', border: `1.5px solid ${isNext ? '#FFF6C8' : '#D4AF37'}`, borderRadius: 7, padding: `${fs > 14 ? 3 : 1}px ${fs > 14 ? 12 : 8}px`, boxShadow: '0 3px 8px rgba(0,0,0,0.5)' }}>
                                {s.label}{s.badge && <span style={{ marginLeft: 5, fontSize: '0.78em', color: '#2A1F08', background: '#F6C85F', borderRadius: 999, padding: '0 5px' }}>{s.badge}</span>}
                            </div>
                        </div>
                    </div>
                );
            })}
            {/* 部屋の名前と、出口 */}
            {inRoom && !fade && (
                <>
                    <div data-town-room={sceneKey} style={{ position: 'absolute', left: '2%', bottom: '2.5%', zIndex: 3, pointerEvents: 'none', fontFamily: 'Georgia, "Yu Mincho", serif', fontWeight: 900, fontSize: fs * 1.2, letterSpacing: 2, color: '#FFF6C8', background: 'rgba(20,14,4,0.7)', borderRadius: 8, padding: '2px 12px' }}>{here ? L(here.place || here.label) : ''}</div>
                    <button data-town-exit onClick={goExit} style={{ position: 'absolute', left: PX(sc.nodes[sc.exit][0] - 170), top: PY(sc.nodes[sc.exit][1] - 150), width: PX(340), bottom: 0, border: 'none', background: 'transparent', padding: 0, cursor: 'pointer', zIndex: 2 }}>
                        <span style={{ position: 'absolute', left: '50%', bottom: '6%', transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: fs * 0.9, fontWeight: 900, color: '#2A1F08', background: 'linear-gradient(180deg, #FFF6C8, #F6C85F)', border: '2px solid #2A1F08', borderRadius: 999, padding: '1px 12px' }}>{J('外へ ▼', 'EXIT ▼')}</span>
                    </button>
                </>
            )}
        </div>
    );
    return (
        <div ref={wrap} data-act="town" data-town-layout={wide ? 'wide' : 'tall'} data-town-scene={sceneKey} style={{ width: '100%' }}>
            <style>{TOWN_CSS}</style>
            {wide ? (
                <div key="wide" style={{ display: 'flex', gap: 18, justifyContent: 'center', alignItems: 'center', minHeight: avail }}>
                    <div style={{ width: mapW, flexShrink: 0 }}>{mapEl}</div>
                    <div ref={holdRef} className="dt-side" style={{ width: sideW, flexShrink: 0, overflow: 'hidden' }}>
                        <div ref={sideRef} style={{ width: sideW, transformOrigin: '0 0' }}>{top}{under}</div>
                    </div>
                </div>
            ) : (
                <div key="tall" style={{ width: '100%', maxWidth: mapW || 'min(900px, max(320px, calc((100dvh - 330px) * 1.5)))', margin: '0 auto' }}>
                    {top}{mapEl}{under}
                </div>
            )}
        </div>
    );
}
