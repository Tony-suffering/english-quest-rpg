'use client';

/**
 * 声で壊す(2026-12-17)。当てた英語を、こんどは自分の声で言う。声が岩盤を割っていき、声を切った瞬間に 吹き飛ぶ。
 *   - マイク: 声が出ている間だけ ひびが広がる。大声でなくてよい(部屋の雑音の大きさを先に測って、それより大きければ数える)
 *     音は この端末の中で 大きさを測るだけ。録らない、送らない
 *   - 長押し: マイクを使えない場所用。満ちた瞬間に離すと いちばん強い。持ちすぎると しぼむ
 *   - 岩の中には石が埋まっている。割れた所にあった石だけ 手に入る
 * 岩は1枚の絵を 形のちがう かけらに切って、1つずつ 重さを持って飛ばす。
 * とにおラボの野生の勝負(Hunt.tsx)と、iwasaki の先生との対戦(TeacherDuel.tsx)で 同じ物を使う。
 */
import { useEffect, useRef, useState } from 'react';
import { micClose, micLive, micOpen, micRead, micWanted, setWanted } from './voiceMic';

/**
 * 声の溜め。hook だけ。先生との対戦では、英文を読んでいる間の溜めにも使う。
 * secs = 満ちるまでに要る声の長さ。k は 0〜1
 */
export function useVoice(on: boolean, secs: number, onEnd: (k: number, just: boolean) => void) {
    const [mic, setMic] = useState<'off' | 'ask' | 'on' | 'ng'>('off');
    const k = useRef(0), level = useRef(0), holding = useRef(false);
    const endRef = useRef(onEnd); endRef.current = onEnd;
    const enable = async () => { setMic('ask'); const ok = await micOpen(); setWanted(ok); setMic(ok ? 'on' : 'ng'); };
    const disable = () => { setWanted(false); micClose(); setMic('off'); };
    useEffect(() => { if (on && micWanted()) void micOpen().then(ok => setMic(ok ? 'on' : 'off')); }, [on]);
    useEffect(() => {
        if (!on) return;
        k.current = 0; level.current = 0; holding.current = false;
        let raf = 0, last = performance.now(), voiced = 0, quiet = 0, over = 0, was = false, fin = false;
        const end = (just: boolean) => { if (fin) return; fin = true; endRef.current(Math.min(1, k.current), just); };
        const step = (t: number) => {
            const dt = Math.min(.05, (t - last) / 1000); last = t;
            if (fin) return;
            if (holding.current) {
                was = true; level.current = .6 + Math.sin(t / 40) * .2;
                if (k.current < 1) k.current = Math.min(1, k.current + dt / secs);
                else { over += dt; if (over > .45) k.current = Math.max(.999 - (over - .45) * .8, .45); if (over > 1.4) end(false); }
            } else if (was) { end(k.current >= 1 && over <= .45); return; }
            else if (micLive()) {
                const r = micRead(dt); level.current += (Math.min(1, r.v / .12) - level.current) * .4;
                if (r.voice) { voiced += dt; quiet = 0; k.current = Math.min(1, k.current + dt / secs); }
                else if (voiced > .18) { quiet += dt; if (quiet > (secs > 1.5 ? .9 : .32)) { end(k.current >= 1); return; } }
                if (k.current >= 1 && secs <= 1.5) { over += dt; if (over > .35) { end(true); return; } }
            }
            raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
        return () => cancelAnimationFrame(raf);
    }, [on, secs]);
    return { mic, enable, disable, k, level, hold: (v: boolean) => { holding.current = v; } };
}

type Piece = { c: HTMLCanvasElement; x: number; y: number; w: number; h: number; d: number; a: number; gem: boolean; vx: number; vy: number; vr: number; r: number; s: number; vs: number; go: number; jx: number; bounced: number };
const ROCK: Record<string, [string, string, string]> = { default: ['#6B5B4A', '#3E3329', '#A08B70'], cave: ['#4A5568', '#252D3A', '#8DA0BC'] };

/** 岩盤を1枚描いて、形のちがう かけらに切る */
function buildWall(W: number, H: number, seedGem: number, tone: [string, string, string]): Piece[] {
    const dpr = 1.5, tex = document.createElement('canvas'); tex.width = W * dpr; tex.height = H * dpr;
    const g = tex.getContext('2d')!; g.scale(dpr, dpr);
    const bg = g.createLinearGradient(0, 0, W * .4, H); bg.addColorStop(0, tone[2]); bg.addColorStop(.35, tone[0]); bg.addColorStop(1, tone[1]);
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) { const y = H * (i + .3) / 9; g.strokeStyle = i % 2 ? 'rgba(255,240,210,.10)' : 'rgba(0,0,0,.20)'; g.lineWidth = 5 + Math.random() * 13; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += W / 8) g.lineTo(x, y + (Math.random() - .5) * 26); g.stroke(); }
    for (let i = 0; i < 520; i++) { const r = Math.random() * 3.4; g.fillStyle = Math.random() < .5 ? 'rgba(0,0,0,.18)' : 'rgba(255,244,220,.14)'; g.beginPath(); g.arc(Math.random() * W, Math.random() * H, r, 0, 7); g.fill(); }
    const nx = Math.max(7, Math.round(W / 58)), ny = Math.max(6, Math.round(H / 56));
    const P = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => [
        i === 0 ? -6 : i === nx ? W + 6 : (i + (Math.random() - .5) * .66) * W / nx, j === 0 ? -6 : j === ny ? H + 6 : (j + (Math.random() - .5) * .66) * H / ny] as [number, number]));
    const out: Piece[] = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const q = [P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]];
        for (const t of Math.random() < .35 ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : [q]) {
            const x0 = Math.min(...t.map(p => p[0])), y0 = Math.min(...t.map(p => p[1])), x1 = Math.max(...t.map(p => p[0])), y1 = Math.max(...t.map(p => p[1])), w = x1 - x0, h = y1 - y0;
            const c = document.createElement('canvas'); c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr);
            const k = c.getContext('2d')!; k.scale(dpr, dpr); k.translate(-x0, -y0);
            k.beginPath(); t.forEach((p, n) => (n ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1]))); k.closePath(); k.save(); k.clip();
            k.drawImage(tex, 0, 0, W, H);
            const sh = k.createLinearGradient(x0, y0, x1, y1); sh.addColorStop(0, 'rgba(255,246,220,.22)'); sh.addColorStop(.5, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.38)');
            k.fillStyle = sh; k.fillRect(x0, y0, w, h);
            k.strokeStyle = 'rgba(0,0,0,.5)'; k.lineWidth = 2.4; k.stroke(); k.restore();
            const cx = x0 + w / 2, cy = y0 + h / 2;
            out.push({ c, x: cx, y: cy, w, h, d: Math.hypot((cx - W / 2) / (W / 2), (cy - H * .45) / (H / 2)), a: Math.atan2(cy - H * .45, cx - W / 2), gem: false, vx: 0, vy: 0, vr: 0, r: 0, s: 1, vs: 0, go: -1, jx: Math.random() * 6.28, bounced: 0 });
        }
    }
    const mid = out.filter(p => p.d > .25 && p.d < 1.05).sort(() => Math.random() - .5);
    mid.slice(0, seedGem).forEach(p => {
        p.gem = true;
        const k = p.c.getContext('2d')!; k.setTransform(dpr, 0, 0, dpr, 0, 0);
        const gx = p.w / 2, gy = p.h / 2, R = Math.min(p.w, p.h) * .3;
        k.shadowColor = '#FFE9A0'; k.shadowBlur = 14; k.fillStyle = '#F6C85F'; k.beginPath(); k.moveTo(gx, gy - R); k.lineTo(gx + R * .8, gy); k.lineTo(gx, gy + R); k.lineTo(gx - R * .8, gy); k.closePath(); k.fill();
        k.shadowBlur = 0; k.fillStyle = 'rgba(255,255,255,.75)'; k.beginPath(); k.moveTo(gx, gy - R); k.lineTo(gx + R * .25, gy); k.lineTo(gx - R * .8, gy); k.closePath(); k.fill();
    });
    return out;
}

const TXT = {
    ja: { say: '声に出して 壊せ', hold: '長押しで ためる', letgo: '離せ！', mic: 'マイクで 叫ぶ', micOn: 'マイク ON', ng: 'マイクが使えない。長押しで壊せる', priv: '声は録らない・送らない', skip: 'とばす', max: '大破壊', mid: '破壊', low: 'ひび', just: 'ジャスト！', dug: '石' },
    en: { say: 'SAY IT. BREAK IT.', hold: 'HOLD TO CHARGE', letgo: 'LET GO!', mic: 'USE YOUR VOICE', micOn: 'MIC ON', ng: 'No mic. Hold to break it.', priv: 'Nothing is recorded or sent', skip: 'Skip', max: 'TOTAL WRECK', mid: 'SMASH', low: 'CRACKED', just: 'PERFECT!', dug: 'GEMS' },
};

export type SmashResult = { k: number; just: boolean; dug: number };
/**
 * auto を渡すと、溜めは見せるだけで その強さで勝手に壊れる(先生との対戦で、相手の画面にも同じ破壊を出す)。
 * gems = 埋まっている石の数
 */
export default function Smash({ word, color, foe, lang = 'ja', gems = 2, auto, tone = 'default', onDone, sfx }: {
    word: string; color: string; foe: string; lang?: 'ja' | 'en'; gems?: number; auto?: number; tone?: string;
    onDone: (r: SmashResult) => void; sfx: (n: string) => void;
}) {
    const T = TXT[lang], cv = useRef<HTMLCanvasElement>(null), root = useRef<HTMLDivElement>(null), foeEl = useRef<HTMLImageElement>(null), wordEl = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null);
    const [ph, setPh] = useState<'charge' | 'boom'>('charge');
    const [res, setRes] = useState<SmashResult | null>(null);
    const [full, setFull] = useState(false);
    const fire = useRef<{ k: number; just: boolean } | null>(null), doneRef = useRef(onDone), sfxRef = useRef(sfx);
    doneRef.current = onDone; sfxRef.current = sfx;
    const go = (k: number, just: boolean) => { if (!fire.current) { fire.current = { k: Math.max(.22, k), just }; setPh('boom'); } };
    const v = useVoice(auto === undefined && ph === 'charge', .85, go);
    const vk = v.k, vl = v.level, autoRef = useRef(auto);

    // 手が止まっている人を待たせない
    useEffect(() => { if (auto !== undefined || v.mic === 'ask') return; const t = window.setTimeout(() => go(.22, false), 9000); return () => window.clearTimeout(t); }, [auto, v.mic]);

    useEffect(() => {
        const c = cv.current!, box = root.current!.getBoundingClientRect(), W = box.width, H = box.height, dpr = Math.min(2, window.devicePixelRatio || 1);
        c.width = W * dpr; c.height = H * dpr;
        const g = c.getContext('2d')!, pcs = buildWall(W, H, gems, ROCK[tone] || ROCK.default);
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const dust: { x: number; y: number; vx: number; vy: number; r: number; l: number; c: string }[] = [];
        const fly: { x: number; y: number; t: number; x0: number; y0: number }[] = [];
        const t0 = performance.now();
        let raf = 0, last = t0, boom = 0, stop = 0, shake = 0, lastCrack = 0, ended = false, R = 0, dug = 0, full0 = false, lastK = 0;
        const draw = (now: number) => {
            let dt = Math.min(.034, (now - last) / 1000); last = now;
            if (stop > 0) { stop -= dt; dt = 0; }
            const a = autoRef.current;
            let k = vk.current;
            if (a !== undefined && !boom) { k = Math.min(a, (now - t0) / 700); if (now - t0 > 850 && !fire.current) { fire.current = { k: Math.max(.22, a), just: a >= 1 }; setPh('boom'); } }
            if (fire.current) k = fire.current.k;
            if (!boom && Math.floor(k * 6) > lastCrack) { lastCrack = Math.floor(k * 6); shake = Math.max(shake, 3 + lastCrack * 1.6); sfxRef.current(lastCrack >= 5 ? 'strike' : 'hit'); try { navigator.vibrate?.(12 + lastCrack * 5); } catch { /* 震えない端末 */ } for (let i = 0; i < 10 + lastCrack * 3; i++) dust.push({ x: W / 2 + (Math.random() - .5) * W * k, y: H * .45 + (Math.random() - .5) * H * k * .8, vx: (Math.random() - .5) * 120, vy: -Math.random() * 110, r: 1 + Math.random() * 3, l: .6, c: '#D9C7A5' }); }
            if (k < lastK && k < .8) lastCrack = Math.min(lastCrack, 5);
            lastK = k;
            if ((k >= 1) !== full0) { full0 = k >= 1; setFull(full0); }
            if (bar.current) bar.current.style.transform = `scaleX(${k})`;
            if (wordEl.current && !boom) wordEl.current.style.transform = `scale(${1 + k * .28 + vl.current * .08}) rotate(${(Math.random() - .5) * k * 3}deg)`;

            if (fire.current && !boom) {
                boom = now; R = .35 + fire.current.k * 1.5; stop = still ? 0 : .07 + fire.current.k * .13; shake = 10 + fire.current.k * 26;
                sfxRef.current('strike'); window.setTimeout(() => sfxRef.current(fire.current!.k > .8 ? 'win' : 'hit'), 110);
                try { navigator.vibrate?.(fire.current.k > .8 ? [40, 30, 120] : 60); } catch { /* 同上 */ }
                for (const p of pcs) if (p.d < R) {
                    const f = (1.25 - Math.min(1.1, p.d / R)) * (420 + fire.current.k * 720);
                    p.go = p.d * .1; p.vx = Math.cos(p.a) * f * (.7 + Math.random() * .6); p.vy = Math.sin(p.a) * f * (.7 + Math.random() * .6) - 180 - Math.random() * 260; p.vr = (Math.random() - .5) * 15; p.vs = Math.random() < .25 ? 1.1 + Math.random() * 1.6 : Math.random() * .25;
                    if (p.gem) { dug++; fly.push({ x: p.x, y: p.y, x0: p.x, y0: p.y, t: -.25 - Math.random() * .2 }); }
                }
                for (let i = 0; i < 90 * fire.current.k; i++) { const an = Math.random() * 6.28, f = 150 + Math.random() * 700; dust.push({ x: W / 2, y: H * .45, vx: Math.cos(an) * f, vy: Math.sin(an) * f - 120, r: 1.5 + Math.random() * 6, l: .5 + Math.random() * .6, c: Math.random() < .35 ? color : Math.random() < .5 ? '#FFF1C9' : '#B59C78' }); }
                const r: SmashResult = { k: fire.current.k, just: fire.current.just, dug };
                setRes(r);
                foeEl.current?.animate([{ transform: 'scale(.9)', filter: 'brightness(3)' }, { transform: `translateY(-${18 + r.k * 40}px) scale(1.12) rotate(${8 * r.k}deg)`, offset: .25 }, { transform: 'none', filter: 'none' }], { duration: 900, easing: 'ease-out' });
            }
            shake *= .9;
            g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
            if (!still) g.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
            // ひびの光: かけらの下に 相棒の色の光を敷いて、すき間から漏らす
            const glow = boom ? Math.max(0, 1 - (now - boom) / 380) : k;
            if (glow > .02) { const rr = Math.max(40, (boom ? R : k * 1.25) * Math.max(W, H) * .55), q = g.createRadialGradient(W / 2, H * .45, 0, W / 2, H * .45, rr); q.addColorStop(0, '#fff'); q.addColorStop(.3, color); q.addColorStop(1, 'transparent'); g.globalAlpha = glow; g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
            const el = boom ? (now - boom) / 1000 : 0;
            for (const p of pcs) {
                let al = 1;
                if (p.go >= 0 && el > p.go) {
                    p.vy += 1500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.s += p.vs * dt;
                    if (p.y > H - 10 && p.vy > 0 && p.bounced < 2 && p.vs < .3) { p.y = H - 10; p.vy *= -.36; p.vx *= .6; p.vr *= .5; p.bounced++; }
                    al = Math.max(0, 1 - Math.max(0, el - .85) / .5);
                    if (p.gem) al = 0;
                } else if (boom) al = Math.max(0, 1 - Math.max(0, el - .55) / .5);
                if (al <= 0) continue;
                const near = boom ? 0 : Math.max(0, 1 - p.d / (k * 1.35 + .01)), sh = near * (1.5 + vl.current * 4);
                g.save(); g.globalAlpha = al;
                g.translate(p.x + Math.sin(now / 22 + p.jx) * sh + Math.cos(p.a) * near * 5, p.y + Math.cos(now / 19 + p.jx) * sh + Math.sin(p.a) * near * 5);
                g.rotate(p.r + Math.sin(now / 60 + p.jx) * near * .05); const s = p.s * (1 - near * .1); g.scale(s, s);
                g.drawImage(p.c, -p.w / 2, -p.h / 2, p.w, p.h); g.restore();
            }
            for (let i = dust.length - 1; i >= 0; i--) { const d = dust[i]; d.l -= dt; if (d.l <= 0) { dust.splice(i, 1); continue; } d.vy += 520 * dt; d.x += d.vx * dt; d.y += d.vy * dt; g.globalAlpha = Math.min(1, d.l * 2); g.fillStyle = d.c; g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill(); }
            g.globalAlpha = 1;
            for (const f of fly) { f.t += dt * 1.5; const t = Math.max(0, Math.min(1, f.t)), e = t * t; f.x = f.x0 + (W / 2 - f.x0) * e; f.y = f.y0 - Math.sin(Math.min(1, Math.max(0, f.t + .3)) * 3.14) * 70 + (H * .13 - f.y0) * e; if (t >= 1) continue; g.save(); g.translate(f.x, f.y); g.rotate(now / 200); g.shadowColor = '#F6C85F'; g.shadowBlur = 18; g.fillStyle = '#FFE9A0'; g.beginPath(); g.moveTo(0, -13); g.lineTo(10, 0); g.lineTo(0, 13); g.lineTo(-10, 0); g.closePath(); g.fill(); g.restore(); }
            if (boom && el > 1.45 && !ended) { ended = true; doneRef.current({ k: fire.current!.k, just: fire.current!.just, dug }); return; }
            raf = requestAnimationFrame(draw);
        };
        raf = requestAnimationFrame(draw);
        // 画面が裏に回ると 描画が止まる。そのまま勝負が止まらないように
        const guard = window.setInterval(() => { if (document.hidden && !ended && (fire.current || autoRef.current !== undefined)) { ended = true; const f = fire.current || { k: autoRef.current || .22, just: false }; doneRef.current({ ...f, dug }); } }, 1500);
        return () => { cancelAnimationFrame(raf); window.clearInterval(guard); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const n = Math.max(6, word.length), long = word.length > 16, down = (e: React.PointerEvent) => { e.preventDefault(); (e.target as HTMLElement).setPointerCapture?.(e.pointerId); v.hold(true); }, up = () => v.hold(false);
    return (
        <div ref={root} data-smash={ph} data-smash-k={res ? res.k.toFixed(2) : undefined} style={{ position: 'absolute', inset: 0, zIndex: 60, overflow: 'hidden', background: 'radial-gradient(circle at 50% 42%, rgba(60,40,16,.55), rgba(6,4,2,.92))', userSelect: 'none', WebkitUserSelect: 'none', touchAction: 'none', animation: 'sm-in .18s both' }}>
            <style>{CSS}</style>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img ref={foeEl} src={foe} alt="" style={{ position: 'absolute', left: '50%', top: '42%', width: 'min(300px, 40vh)', height: 'min(300px, 40vh)', margin: 'calc(min(300px, 40vh) / -2) 0 0 calc(min(300px, 40vh) / -2)', objectFit: 'contain', filter: 'drop-shadow(0 12px 18px rgba(0,0,0,.7))' }} />
            <canvas ref={cv} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
            {ph === 'charge' && <>
                <div style={{ position: 'absolute', left: 10, right: 10, top: '30%', textAlign: 'center', pointerEvents: 'none' }}>
                    <div style={{ fontSize: 15, fontWeight: 900, letterSpacing: 3, color: '#FFF6C8', textShadow: '0 2px 6px #000' }}>{T.say}</div>
                    <div ref={wordEl} className="sm-word" style={{ fontSize: long ? 'min(7vw, 34px)' : `min(${Math.min(17, 96 / n)}vw, ${Math.min(92, 560 / n)}px)`, whiteSpace: long ? 'normal' : 'nowrap', color: full ? '#FFF6C8' : '#fff', textShadow: `0 4px 0 #1A1206, 0 0 ${full ? 46 : 22}px ${color}` }}>{word}</div>
                </div>
                {auto === undefined && (
                    <div style={{ position: 'absolute', left: 16, right: 16, bottom: 'calc(env(safe-area-inset-bottom) + 18px)', maxWidth: 420, margin: '0 auto', display: 'grid', gap: 9 }}>
                        <button data-smash-hold onPointerDown={down} onPointerUp={up} onPointerCancel={up} onContextMenu={e => e.preventDefault()}
                            onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); v.hold(true); } }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') up(); }}
                            style={{ position: 'relative', overflow: 'hidden', minHeight: 76, borderRadius: 20, border: `3px solid ${full ? '#FFF6C8' : color}`, background: '#16100A', color: '#fff', fontFamily: 'inherit', fontWeight: 900, fontSize: full ? 27 : 20, letterSpacing: 3, cursor: 'pointer', touchAction: 'none', boxShadow: full ? `0 0 40px ${color}` : '0 6px 0 rgba(0,0,0,.5)' }}>
                            <div ref={bar} style={{ position: 'absolute', inset: 0, transformOrigin: '0 50%', transform: 'scaleX(0)', background: `linear-gradient(90deg, ${color}, #FFE9A0)`, opacity: .85 }} />
                            <span style={{ position: 'relative', textShadow: '0 2px 4px #000' }}>{full ? T.letgo : T.hold}</span>
                        </button>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                            <button data-smash-mic={v.mic} onClick={() => (v.mic === 'on' ? v.disable() : void v.enable())} style={{ flex: 1, minHeight: 46, borderRadius: 14, border: `2px solid ${v.mic === 'on' ? '#86EFAC' : '#FFF6C8'}`, background: v.mic === 'on' ? 'rgba(21,128,61,.9)' : 'rgba(11,9,7,.85)', color: '#FFF8E2', fontFamily: 'inherit', fontWeight: 900, fontSize: 14.5, cursor: 'pointer' }}>{v.mic === 'on' ? T.micOn : T.mic}<span style={{ display: 'block', fontSize: 10.5, fontWeight: 700, opacity: .85 }}>{v.mic === 'ng' ? T.ng : T.priv}</span></button>
                            <button data-smash-skip onClick={() => go(.22, false)} style={{ minHeight: 46, padding: '0 16px', borderRadius: 14, border: '1px solid rgba(255,246,200,.35)', background: 'rgba(11,9,7,.7)', color: '#C9BB94', fontFamily: 'inherit', fontWeight: 800, fontSize: 12.5, cursor: 'pointer' }}>{T.skip}</button>
                        </div>
                    </div>
                )}
            </>}
            {res && (
                <div style={{ position: 'absolute', left: 0, right: 0, top: '62%', textAlign: 'center', pointerEvents: 'none', animation: 'sm-hit .3s .12s cubic-bezier(.2,1.5,.4,1) both' }}>
                    <div className="sm-word" style={{ fontSize: res.k > .8 ? 'min(13vw, 66px)' : 'min(10vw, 46px)', color: res.k > .8 ? '#FFF6C8' : '#fff', textShadow: `0 4px 0 #1A1206, 0 0 30px ${color}` }}>{res.just ? T.just : res.k > .8 ? T.max : res.k > .4 ? T.mid : T.low}</div>
                    {res.dug > 0 && <div data-smash-dug={res.dug} style={{ marginTop: 6, fontSize: 18, fontWeight: 900, color: '#F6C85F', textShadow: '0 2px 5px #000' }}>{T.dug} +{res.dug}</div>}
                </div>
            )}
        </div>
    );
}

const CSS = `
@keyframes sm-in { from { opacity: 0 } to { opacity: 1 } }
@keyframes sm-hit { from { opacity: 0; transform: scale(2.2) rotate(-6deg) } to { opacity: 1; transform: scale(1) rotate(-3deg) } }
.sm-word { font-family: "Arial Black", Impact, Arial, sans-serif; font-style: italic; font-weight: 900; line-height: 1.12; letter-spacing: -.5px; -webkit-text-stroke: 2px #1A1206; paint-order: stroke fill; }
`;
