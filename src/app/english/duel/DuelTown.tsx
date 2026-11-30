'use client';

/**
 * カード対戦(単語パック)のホーム = 上から見た2Dの街。建物が、そのまま行き先になる。
 * 本人(2026-11-30)「ホーム画面がまだしょぼい。なにをすればいいのかよくわからない。導線がとにかく命。2Dの昔のRPGみたいな町とか作ってほしい」
 * 本人(同日)「ドットアートを作るなら最高品質に。超精密に。あと PC 画面にカスタマイズされてない」
 *   - 街の絵は DuelTownArt.ts が1ドットずつ描く(1マス32ドット、20×13マス、動きは8コマ)。よその絵は使わない
 *   - 次に行く建物が光って、矢印が出る。建物を押すと、運び屋が道を歩いて入る。矢印キー・WASD でも歩ける
 *   - 急ぐ人のために「次にやること」の大きいボタンを置く(歩かずに入る)
 *   - 横長の画面(PC)は、街を左に大きく、右に目標とボタン。縦長(スマホ)は上から順に積む
 *   - 建物には入れる(DuelTownInside.ts)。中の家具3つが、それぞれ機能の入口。出るまで、ほかの画面から戻っても同じ部屋にいる
 *   - 触っていないとき(body.duel-rest)と、裏のタブでは、描き直さない(端末を熱くしない)
 * iwasaki とトニオラボで同じファイルを置く。
 */

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { buildTown, walk, COLS, TILE, TW, TH, FRAMES, HERO_W, HERO_H, type TownArt } from './DuelTownArt';
import { buildRoom, ROOMS, type RoomKey, type Place } from './DuelTownInside';

type Lang = 'ja' | 'en';
export type TownSpot = { key: string; label: [string, string]; place?: [string, string]; note?: string; badge?: string; on: () => void };
/** 建物の中の家具(左・中・右の順に3つまで)。key が next と同じなら光る */
export type TownRooms = Record<string, TownSpot[]>;

/** 行き先ごとの、運び屋が立つマスと、建物の範囲(押せる所)、名札の位置 */
const PLACE: Record<string, Place> = {
    duel: { at: [9, 5], box: [7, 1, 6, 4], tag: [10, 1.15] },
    zukan: { at: [3, 5], box: [2, 2, 3, 3], tag: [3.5, 1.3] },
    daily: { at: [16, 5], box: [15, 2, 3, 3], tag: [16.5, 1.3] },
    practice: { at: [3, 10], box: [2, 8, 3, 2], tag: [3.5, 7.2] },
    record: { at: [16, 10], box: [15, 8, 3, 2], tag: [16.5, 7.3] },
    guide: { at: [12, 11], box: [11.4, 9.6, 2.2, 1.4], tag: [12.5, 9.2] },
};
const START: [number, number] = [9, 6];

/** 最短の道(幅優先) */
function route(from: [number, number], to: [number, number], walk: (x: number, y: number) => boolean): [number, number][] {
    const key = (x: number, y: number) => y * COLS + x;
    const prev = new Map<number, number>([[key(from[0], from[1]), -1]]);
    const q: [number, number][] = [from];
    while (q.length) {
        const [x, y] = q.shift()!;
        if (x === to[0] && y === to[1]) break;
        for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { const nx = x + dx, ny = y + dy; if (walk(nx, ny) && !prev.has(key(nx, ny))) { prev.set(key(nx, ny), key(x, y)); q.push([nx, ny]); } }
    }
    const out: [number, number][] = [];
    let k = key(to[0], to[1]);
    if (!prev.has(k)) return [];
    while (k !== -1 && k !== key(from[0], from[1])) { out.unshift([k % COLS, Math.floor(k / COLS)]); k = prev.get(k)!; }
    return out;
}

const TOWN_CSS = `
@keyframes dt-arrow { 0%,100% { transform: translate(-50%, 0); } 50% { transform: translate(-50%, -7px); } }
@keyframes dt-ring { 0% { opacity: .9; transform: scale(.94); } 100% { opacity: 0; transform: scale(1.12); } }
.dt-tag { transition: transform .12s ease; }
.dt-hit:hover + .dt-lab .dt-tag, .dt-lab.on .dt-tag { transform: translate(-50%, -3px) scale(1.06); }
`;
const useIso = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
const STEP = 100;
/** いまいる場所。ほかの画面(図鑑など)から戻ったとき、同じ部屋・同じ位置から続ける */
const MEM: { scene: 'town' | RoomKey; pos: [number, number] } = { scene: 'town', pos: START };
const SLOT = ['a', 'b', 'c'];
/** 映す範囲(ドット)。建物の中は、部屋のまわりの暗がりを切って大きく映す */
type View = { x: number; y: number; w: number; h: number };
const FULL: View = { x: 0, y: 0, w: TW, h: TH }, ROOM: View = { x: 56, y: 41, w: 528, h: 343 };
const viewOf = (k: string): View => k === 'town' || k === 'practice' ? FULL : ROOM;   // 1マス進む時間(ms)

type Walk = { pos: [number, number]; hx: number; hy: number; dir: number; flip: boolean; wf: number; f: number; path: [number, number][] | null; from: [number, number]; t0: number; done: (() => void) | null };

export function Town({ spots, rooms, next, lang, top, under }: { spots: TownSpot[]; rooms?: TownRooms; next: string; lang: Lang; top?: React.ReactNode; under?: React.ReactNode }) {
    const J = (ja: string, en: string) => lang === 'ja' ? ja : en;
    const wrap = useRef<HTMLDivElement>(null);
    const cvRef = useRef<HTMLCanvasElement>(null);
    const art = useRef<TownArt | null>(null);
    const [ready, setReady] = useState(false);
    const [box, setBox] = useState({ cw: 0, vh: 0, dpr: 1 });
    const [hover, setHover] = useState('');
    const st = useRef<Walk>({ pos: MEM.pos, hx: MEM.pos[0] * TILE + 6, hy: MEM.pos[1] * TILE - 2, dir: MEM.scene === 'town' ? 0 : 1, flip: false, wf: 0, f: 0, path: null, from: MEM.pos, t0: 0, done: null });
    const [sceneKey, setSceneKey] = useState<'town' | RoomKey>(MEM.scene);
    const [fade, setFade] = useState(false);
    const inRoom = sceneKey !== 'town';
    const sceneWalk = inRoom ? ROOMS[sceneKey].walk : walk;
    const walkRef = useRef(sceneWalk); walkRef.current = sceneWalk;
    const pics = useRef<{ frames: HTMLCanvasElement[]; fg: HTMLCanvasElement | null; v: View }>({ frames: [], fg: null, v: FULL });
    const V = viewOf(sceneKey);
    const raf = useRef(0);
    const timers = useRef<number[]>([]);

    const paint = useCallback(() => {
        const cv = cvRef.current, a = art.current, pc = pics.current; if (!cv || !a || !pc.frames.length) return;
        const c = cv.getContext('2d'); if (!c) return;
        const s = st.current, v = pc.v, k = cv.width / v.w, hx = Math.round(s.hx) - v.x, hy = Math.round(s.hy) - v.y;
        c.imageSmoothingEnabled = false;
        c.drawImage(pc.frames[s.f % FRAMES], v.x, v.y, v.w, v.h, 0, 0, cv.width, cv.height);
        c.fillStyle = 'rgba(18,48,31,0.32)'; c.fillRect((hx + 4) * k, (hy + 26) * k, 12 * k, 2 * k); c.fillRect((hx + 6) * k, (hy + 25) * k, 8 * k, 4 * k);
        const sx = s.wf * HERO_W, sy = s.dir * HERO_H;
        if (s.flip) { c.save(); c.translate((hx + HERO_W) * k, hy * k); c.scale(-1, 1); c.drawImage(a.hero, sx, sy, HERO_W, HERO_H, 0, 0, HERO_W * k, HERO_H * k); c.restore(); }
        else c.drawImage(a.hero, sx, sy, HERO_W, HERO_H, hx * k, hy * k, HERO_W * k, HERO_H * k);
        if (pc.fg) c.drawImage(pc.fg, v.x, v.y, v.w, v.h, 0, 0, cv.width, cv.height);
    }, []);

    // 絵を描く(1度だけ)。動くコマは、触っていないときと裏のタブでは進めない
    useEffect(() => {
        art.current = buildTown(); setReady(true);
        const iv = window.setInterval(() => {
            if (document.hidden || document.body.classList.contains('duel-rest') || st.current.path) return;
            st.current.f = (st.current.f + 1) % FRAMES; paint();
        }, 170);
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
            mapW = Math.min(cw - sideW - 18, (vh - 70) * TW / TH);
            const kInt = Math.floor(mapW * dpr / TW);                      // ドットがちょうど整数倍になる幅が近ければ、そこに合わせる(にじまない)
            if (kInt >= 1 && kInt * TW / (mapW * dpr) >= 0.9) mapW = kInt * TW / dpr;
            sideW = Math.max(270, Math.min(440, cw - mapW - 18));
        } else mapW = Math.min(cw, 860, Math.max(320, (vh - 330) * TW / TH));
    }
    const mapH = mapW * TH / TW;
    // 画面より細かく描いてから縮める(半端な倍率でもドットの大きさがそろう)
    const scale = mapW ? Math.max(1, Math.min(4, Math.ceil(mapW * dpr / V.w - 0.01))) : 1;
    const exact = Math.abs(scale * V.w - mapW * dpr) < 1;
    useEffect(() => {
        const cv = cvRef.current; if (!cv || !ready) return;
        if (cv.width !== V.w * scale || cv.height !== V.h * scale) { cv.width = V.w * scale; cv.height = V.h * scale; }
        paint();
    }, [scale, ready, wide, paint, V, sceneKey]);
    // 場面(街か、部屋か)の絵を差し替える
    useEffect(() => {
        if (!ready || !art.current) return;
        pics.current = sceneKey === 'town' ? { frames: art.current.frames, fg: art.current.fg, v: FULL } : { frames: buildRoom(sceneKey), fg: null, v: viewOf(sceneKey) };
        const cv = cvRef.current, v = pics.current.v;
        if (cv && (cv.width !== v.w * scale || cv.height !== v.h * scale)) { cv.width = v.w * scale; cv.height = v.h * scale; }
        paint();
    }, [sceneKey, ready, paint, scale]);
    const jump = useCallback((to: 'town' | RoomKey, pos: [number, number], dir: number) => {
        setFade(true);
        timers.current.push(window.setTimeout(() => {
            const s = st.current; cancelAnimationFrame(raf.current);
            s.path = null; s.done = null; s.pos = pos; s.hx = pos[0] * TILE + 6; s.hy = pos[1] * TILE - 2; s.dir = dir; s.flip = false; s.wf = 0;
            MEM.scene = to; MEM.pos = pos; setSceneKey(to); setFade(false);
        }, 190));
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

    const loop = useCallback((now: number) => {
        const s = st.current; if (!s.path) return;
        const p = Math.max(0, (now - s.t0) / STEP), i = Math.floor(p);   // 描画の時刻が歩き出しより前のことがある
        if (i >= s.path.length) {
            const last = s.path[s.path.length - 1], d = s.done;
            s.pos = last; MEM.pos = last; s.hx = last[0] * TILE + 6; s.hy = last[1] * TILE - 2; s.path = null; s.done = null; s.wf = 0;
            if (d) { s.dir = 1; s.flip = false; }                          // 戸口に着いたら、建物のほうを向く
            paint();
            if (d) timers.current.push(window.setTimeout(d, 180));
            return;
        }
        const a = i === 0 ? s.from : s.path[i - 1], b = s.path[i], fr = p - i;
        if (b[1] > a[1]) { s.dir = 0; s.flip = false; } else if (b[1] < a[1]) { s.dir = 1; s.flip = false; } else { s.dir = 2; s.flip = b[0] < a[0]; }
        s.pos = fr > 0.5 ? b : a;
        s.hx = (a[0] + (b[0] - a[0]) * fr) * TILE + 6; s.hy = (a[1] + (b[1] - a[1]) * fr) * TILE - 2;
        s.wf = Math.floor(p * 2) % 4;
        paint();
        raf.current = requestAnimationFrame(loop);
    }, [paint]);
    const walkTo = useCallback((path: [number, number][], done: (() => void) | null) => {
        const s = st.current; cancelAnimationFrame(raf.current);
        s.from = s.pos; s.path = path; s.t0 = performance.now(); s.done = done;
        raf.current = requestAnimationFrame(loop);
    }, [loop]);

    // 押せる所。街では建物、部屋では家具
    type Hot = { key: string; label: string; badge?: string; pl: Place; isNext: boolean; act: () => void };
    const L = (t: [string, string]) => t[lang === 'ja' ? 0 : 1];
    const hots: Hot[] = inRoom
        ? (rooms?.[sceneKey] || []).slice(0, 3).map((it, i) => ({ key: it.key, label: L(it.label), badge: it.badge, pl: ROOMS[sceneKey].places[SLOT[i]], isNext: it.key === next, act: it.on }))
        : spots.filter(s => PLACE[s.key]).map(s => ({ key: s.key, label: L(s.label), badge: s.badge, pl: PLACE[s.key], isNext: s.key === next || !!rooms?.[s.key]?.some(it => it.key === next), act: rooms?.[s.key]?.length ? () => jump(s.key as RoomKey, ROOMS[s.key as RoomKey].start, 1) : s.on }));
    const hotsRef = useRef(hots); hotsRef.current = hots;
    const leave = useCallback(() => { if (sceneKey !== 'town') jump('town', PLACE[sceneKey].at, 0); }, [sceneKey, jump]);
    const go = (h: Hot) => {
        const s = st.current;
        if (s.path && s.done) { cancelAnimationFrame(raf.current); s.path = null; s.done = null; h.act(); return; }   // 歩いている途中でもう1回押したら、すぐ入る
        const path = route(s.pos, h.pl.at, walkRef.current);
        if (!path.length) { s.dir = 1; s.flip = false; paint(); h.act(); return; }
        walkTo(path, h.act);
    };
    const goExit = () => { const s = st.current, ex = ROOMS[sceneKey as RoomKey].exit[0]; if (s.path && s.done) { leave(); return; } const path = route(s.pos, ex, walkRef.current); if (!path.length) { leave(); return; } walkTo(path, leave); };
    // 矢印キー・WASD で歩く。街では戸口のマスに乗ったら入る。部屋では家具の前で上(か Enter)を押すと使う
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            const s = st.current; if (s.path || fade) return;
            const room = sceneKey !== 'town', [x, y] = s.pos;
            const here = hotsRef.current.find(h => h.pl.at[0] === x && h.pl.at[1] === y);
            if ((e.key === 'Enter' || e.key === ' ') && here && (room || here.key === 'guide')) { e.preventDefault(); s.dir = 1; s.flip = false; paint(); here.act(); return; }
            const d = ({ ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] } as Record<string, [number, number]>)[e.key];
            if (!d) return;
            const nx = x + d[0], ny = y + d[1];
            if (here && d[1] === -1 && (room || here.key === 'guide')) { e.preventDefault(); s.dir = 1; s.flip = false; paint(); here.act(); return; }
            if (!walkRef.current(nx, ny)) { if (d[1] > 0) { s.dir = 0; s.flip = false; } else if (d[1] < 0) { s.dir = 1; s.flip = false; } else { s.dir = 2; s.flip = d[0] < 0; } paint(); return; }
            e.preventDefault();
            if (room) { const out = ROOMS[sceneKey].exit.some(t => t[0] === nx && t[1] === ny); walkTo([[nx, ny]], out ? leave : null); return; }
            const hit = hotsRef.current.find(h => h.key !== 'guide' && h.pl.at[0] === nx && h.pl.at[1] === ny);
            walkTo([[nx, ny]], hit ? hit.act : null);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [sceneKey, fade, paint, walkTo, leave]);

    const PX = (t: number) => `${((t * TILE - V.x) / V.w) * 100}%`, PY = (t: number) => `${((t * TILE - V.y) / V.h) * 100}%`, PW = (t: number) => `${(t * TILE / V.w) * 100}%`, PH = (t: number) => `${(t * TILE / V.h) * 100}%`;
    const fs = Math.max(9.5, Math.min(19, (mapW || 360) * 0.0215));
    const here = spots.find(s => s.key === sceneKey);
    const mapEl = (
        <div style={{ position: 'relative', width: '100%', aspectRatio: `${TW} / ${TH}`, borderRadius: 14, overflow: 'hidden', border: '3px solid #D4AF37', boxShadow: '0 16px 40px rgba(0,0,0,0.6), inset 0 0 0 2px rgba(255,246,200,0.3)', background: inRoom && sceneKey !== 'practice' ? '#17110d' : '#55a34f' }}>
            <canvas ref={cvRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', imageRendering: exact ? 'pixelated' : 'auto', opacity: ready && !fade ? 1 : 0, transition: `opacity ${fade ? 0.18 : 0.3}s ease` }} />
            {/* 押せる建物と、名札 */}
            {!fade && hots.map(s => {
                const pl = s.pl, isNext = s.isNext;
                return (
                    <div key={`${sceneKey}-${s.key}`}>
                        <button data-town={s.key} className="dt-hit" aria-label={s.label} onClick={() => go(s)} onMouseEnter={() => setHover(s.key)} onMouseLeave={() => setHover(h => h === s.key ? '' : h)}
                            style={{ position: 'absolute', left: PX(pl.box[0] - 0.4), top: PY(pl.box[1] - 0.9), width: PW(pl.box[2] + 0.8), height: PH(pl.box[3] + 1.9), border: 'none', background: 'transparent', padding: 0, cursor: 'pointer', zIndex: 2 }}>
                            {isNext && <span style={{ position: 'absolute', inset: '14% 4% 20%', borderRadius: 12, border: '3px solid #FFF6C8', boxShadow: '0 0 18px 4px rgba(246,200,95,0.9)', animation: 'dt-ring 1.3s ease-out infinite', pointerEvents: 'none' }} />}
                        </button>
                        <div className={`dt-lab${hover === s.key ? ' on' : ''}`} style={{ position: 'absolute', left: PX(pl.tag[0]), top: PY(pl.tag[1]), pointerEvents: 'none', zIndex: 3 }}>
                            {isNext && <div style={{ position: 'absolute', left: 0, bottom: '100%', marginBottom: 2, transform: 'translate(-50%, 0)', animation: 'dt-arrow .9s ease-in-out infinite', whiteSpace: 'nowrap', fontSize: fs * 0.9, fontWeight: 900, color: '#2A1F08', background: 'linear-gradient(180deg, #FFF6C8, #F6C85F)', border: '2px solid #2A1F08', borderRadius: 999, padding: '1px 9px' }}>{J('つぎはここ ▼', 'GO HERE ▼')}</div>}
                            <div className="dt-tag" style={{ transform: 'translate(-50%, 0)', whiteSpace: 'nowrap', fontSize: fs, fontWeight: 900, letterSpacing: 1, color: '#FFF6C8', background: 'rgba(20,14,4,0.86)', border: `1.5px solid ${isNext ? '#FFF6C8' : '#D4AF37'}`, borderRadius: 7, padding: `${fs > 14 ? 3 : 1}px ${fs > 14 ? 12 : 8}px`, boxShadow: '0 3px 8px rgba(0,0,0,0.5)' }}>
                                {s.label}{s.badge && <span style={{ marginLeft: 5, fontSize: '0.78em', color: '#2A1F08', background: '#F6C85F', borderRadius: 999, padding: '0 5px' }}>{s.badge}</span>}
                            </div>
                        </div>
                    </div>
                );
            })}
            {/* 部屋の名前と、出口 */}
            {inRoom && !fade && (
                <>
                    <div data-town-room={sceneKey} style={{ position: 'absolute', left: '2.5%', bottom: '2.5%', zIndex: 3, pointerEvents: 'none', fontFamily: 'Georgia, "Yu Mincho", serif', fontWeight: 900, fontSize: fs * 1.25, letterSpacing: 2, color: '#FFF6C8', textShadow: '0 2px 6px #000' }}>{here ? L(here.place || here.label) : ''}</div>
                    <button data-town-exit onClick={goExit} style={{ position: 'absolute', left: PX(8), top: PY(10.7), width: PW(4), bottom: 0, border: 'none', background: 'transparent', padding: 0, cursor: 'pointer', zIndex: 2 }}>
                        <span style={{ position: 'absolute', left: '50%', bottom: '8%', transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: fs * 0.9, fontWeight: 900, color: '#2A1F08', background: 'linear-gradient(180deg, #FFF6C8, #F6C85F)', border: '2px solid #2A1F08', borderRadius: 999, padding: '1px 12px' }}>{J('外へ ▼', 'EXIT ▼')}</span>
                    </button>
                </>
            )}
        </div>
    );
    return (
        <div ref={wrap} data-act="town" data-town-layout={wide ? 'wide' : 'tall'} data-town-scene={sceneKey} style={{ width: '100%' }}>
            <style>{TOWN_CSS}</style>
            {wide ? (
                <div style={{ display: 'flex', gap: 18, justifyContent: 'center', alignItems: 'center', minHeight: avail }}>
                    <div style={{ width: mapW, flexShrink: 0 }}>{mapEl}</div>
                    <div ref={holdRef} className="dt-side" style={{ width: sideW, flexShrink: 0, overflow: 'hidden' }}>
                        <div ref={sideRef} style={{ width: sideW, transformOrigin: '0 0' }}>{top}{under}</div>
                    </div>
                </div>
            ) : (
                <div style={{ width: '100%', maxWidth: mapW || 'min(860px, max(320px, calc((100dvh - 330px) * 1.538)))', margin: '0 auto' }}>
                    {top}{mapEl}{under}
                </div>
            )}
        </div>
    );
}
