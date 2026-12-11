/**
 * 案3 すべらせて止める: 氷の上で石をすべらせ、正しい意味の輪の中で止める。
 * すべっているあいだ画面をこすると、氷がみがかれて遠くまでのびる。弱めに出して、こすって合わせる。
 * ちがう輪で止まる・どの輪にも入らない = 灯が消える。ど真ん中で確変に入りやすい。
 */
import { Stage, type Game, type GameProps, deal, R, clamp, GLD, WHITE, buzz, payout, gauge, shuffle } from './kit';
import { tx } from '../MonKit';

type House = { x: number; y: number; r: number; label: string; c: string; pulse: number };
const HC = ['239,68,68', '59,130,246', '168,85,247'];

export function curl(st: Stage, p: GameProps): Game {
    let houses: House[] = [], ok = 0, qi = 0, state: 'aim' | 'slide' | 'wait' = 'aim', sweep = 0, feverT = 0, lastX = 0, lastY = 0;
    let aim: null | { x0: number; y0: number; x: number; y: number } = null; const stone = { x: 0, y: 0, vx: 0, vy: 0, r: 20, rot: 0 }, blocks: { x: number; y: number; r: number; hit: number }[] = [], rain: { x: number; y: number; t: number }[] = [];
    let L = 0, Rr = 0, T = 0, Bm = 0;
    const layout = () => { const { w, h, k } = st; L = w * .06; Rr = w - L; T = h * .04; Bm = h - T; stone.r = 20 * k; };
    const next = () => {
        layout(); const { w, h, k } = st, d = deal(p.qs[qi++ % p.qs.length]); st.word = d.word; st.prompt = tx('正しい意味の輪の中で 止める', 'Stop inside the ring with the right meaning'); st.rollLamp(); ok = d.ok;
        const hr = Math.max(36, 52 - qi * 2) * k, slots = shuffle([[.26, .17], [.72, .25], [.34, .42], [.74, .47], [.5, .3]]).slice(0, 3);
        houses = slots.map(([fx, fy], i) => ({ x: clamp(w * fx + R(-14, 14) * k, L + hr + 6, Rr - hr - 6), y: h * fy + R(-12, 12) * k, r: hr, label: d.labels[i], c: HC[i], pulse: 0 }));
        for (let n = 0; n < 30; n++) { let moved = false; for (const a of houses) for (const b of houses) { if (a === b) continue; const dx = b.x - a.x, dy = b.y - a.y, dd = Math.hypot(dx, dy) || 1, m = a.r + b.r + 26 * k; if (dd < m) { b.x = clamp(b.x + dx / dd * (m - dd), L + hr, Rr - hr); b.y = clamp(b.y + dy / dd * (m - dd), T + hr + 30 * k, h * .56); moved = true; } } if (!moved) break; }
        stone.x = w / 2; stone.y = Bm - 70 * k; stone.vx = stone.vy = 0; state = 'aim'; sweep = 0; blocks.length = 0;
        if (qi >= 3) for (let i = 0; i < Math.min(2, qi - 2); i++) blocks.push({ x: R(L + 50 * k, Rr - 50 * k), y: h * R(.6, .68), r: 19 * k, hit: 0 });
    };
    const settle = () => {
        state = 'wait'; let hit: House | null = null, best = 1e9; for (const hs of houses) { const dd = Math.hypot(stone.x - hs.x, stone.y - hs.y); if (dd < hs.r + stone.r * .25 && dd < best) { best = dd; hit = hs; } }
        if (!hit) st.fail(stone.x, stone.y, stone.y > st.h * .6 ? tx('とどかず', 'Too short') : tx('輪の外', 'Outside the ring'));
        else if (houses.indexOf(hit) !== ok) { hit.pulse = 1; st.fail(stone.x, stone.y, tx('ちがう輪', 'Wrong ring')); }
        else { hit.pulse = 1; const q = clamp(1 - best / hit.r, 0, 1), bull = best < hit.r * .34; st.success(stone.x, stone.y, Math.round(150 + 450 * q), bull ? tx('ど真ん中!', 'Bullseye!') : tx('イン!', 'In!'), bull); }
        st.later(1500, () => { if (!st.fever.on && !st.over) next(); });
    };
    const dirOf = () => { if (!aim) return null; const dx = aim.x0 - aim.x, dy = aim.y0 - aim.y, len = Math.hypot(dx, dy); if (len < 10 * st.k) return null; return { ux: dx / len, uy: dy / len, pw: clamp(len / (135 * st.k), 0, 1) }; };
    next();
    return {
        resize: layout, peek: () => ({ houses, stone, ok, blocks, state }),
        onFever(n) { feverT = 0; rain.length = 0; const hs = houses[ok]; payout(st, n, i => [hs.x + Math.cos(i * 2.4) * hs.r * .7 * (1 - i / n), hs.y + Math.sin(i * 2.4) * hs.r * .7 * (1 - i / n)], (i, x, y) => { rain.push({ x, y, t: 0 }); if (rain.length > 14) rain.shift(); st.beam([x + R(-60, 60) * st.k, -20, x, y], i % 2 ? GLD : '125,211,252', 220, 6); st.emit(x, y, 10, ['186,230,253', WHITE, GLD], { sp: [80, 420], life: [.3, .6], size: [3, 9] }); }, next); },
        down(x, y) { lastX = x; lastY = y; if (state === 'aim' && !st.fever.on) aim = { x0: x, y0: y, x, y }; },
        move(x, y) { if (aim) { aim.x = x; aim.y = y; } else if (state === 'slide') { const d = Math.hypot(x - lastX, y - lastY); sweep = Math.min(.35, sweep + d / (260 * st.k)); } lastX = x; lastY = y; },
        up() { const d = dirOf(); aim = null; if (!d || d.pw < .08 || state !== 'aim') return; const sp = (210 + 640 * d.pw) * st.k; stone.vx = d.ux * sp; stone.vy = d.uy * sp; state = 'slide'; st.sfx('swing'); buzz(15); st.kick(-d.ux, -d.uy, 6 * d.pw, .1); },
        cancel() { aim = null; },
        step(dt) {
            const k = st.k; feverT += dt; for (const hs of houses) hs.pulse *= Math.exp(-2 * dt); for (const b of blocks) b.hit *= Math.exp(-6 * dt); for (const r of rain) r.t += dt;
            if (state !== 'slide') return; sweep = Math.max(0, sweep - dt);
            const sp = Math.hypot(stone.vx, stone.vy), on = sweep > 0, dec = (on ? 95 : 300) * k * dt;
            if (sp <= dec) { stone.vx = stone.vy = 0; settle(); return; }
            stone.vx -= stone.vx / sp * dec; stone.vy -= stone.vy / sp * dec; stone.x += stone.vx * dt; stone.y += stone.vy * dt; stone.rot += sp * dt * .004;
            if (on) { const ux = stone.vx / sp, uy = stone.vy / sp; if (Math.random() < .8) st.emit(stone.x + ux * stone.r * 1.5, stone.y + uy * stone.r * 1.5, 2, ['186,230,253', WHITE], { sp: [40, 200], life: [.2, .45], size: [2, 3.5], kind: 1, spread: stone.r }); if (Math.random() < .08) buzz(6); }
            else if (Math.random() < .35) st.emit(stone.x, stone.y, 1, ['186,230,253'], { sp: [5, 30], life: [.3, .6], size: [3, 7] });
            const wall = (nx: number, ny: number) => { st.kick(nx, ny, 5, .15); st.emit(stone.x - nx * stone.r, stone.y - ny * stone.r, 8, [WHITE, '186,230,253'], { sp: [60, 300], life: [.2, .4], size: [2, 4], kind: 1 }); st.sfx('click'); };
            if (stone.x < L + stone.r) { stone.x = L + stone.r; stone.vx = Math.abs(stone.vx) * .6; wall(1, 0); } else if (stone.x > Rr - stone.r) { stone.x = Rr - stone.r; stone.vx = -Math.abs(stone.vx) * .6; wall(-1, 0); }
            if (stone.y < T + stone.r) { stone.y = T + stone.r; stone.vy = Math.abs(stone.vy) * .6; wall(0, 1); } else if (stone.y > Bm - stone.r) { stone.y = Bm - stone.r; stone.vy = -Math.abs(stone.vy) * .6; wall(0, -1); }
            for (const b of blocks) { const dx = stone.x - b.x, dy = stone.y - b.y, dd = Math.hypot(dx, dy), m = stone.r + b.r; if (dd < m && dd > 0) { const nx = dx / dd, ny = dy / dd, vn = stone.vx * nx + stone.vy * ny; stone.x = b.x + nx * m; stone.y = b.y + ny * m; if (vn < 0) { stone.vx -= 1.75 * vn * nx; stone.vy -= 1.75 * vn * ny; b.hit = 1; st.stop(45); st.kick(nx, ny, 7, .25); st.ring(b.x, b.y, '186,230,253', 100, 300, 5); st.emit(b.x, b.y, 10, ['186,230,253', WHITE], { sp: [80, 380], life: [.3, .6], size: [3, 6], kind: 3, g: 500 }); st.sfx('hit'); buzz(15); } } }
        },
        draw() {
            const cx = st.cx, { w, h, k } = st; st.cover('/quest/bg800.webp', .6);
            const im = st.img('/duel/flick/sheet.webp'); if (im) { cx.save(); cx.shadowColor = 'rgba(0,0,0,.7)'; cx.shadowBlur = 24 * k; cx.drawImage(im, 0, 0, w, h); cx.restore(); } else { cx.fillStyle = '#bfe3f7'; cx.fillRect(0, 0, w, h); }
            for (const hs of houses) {
                const i = houses.indexOf(hs), s = 1 + hs.pulse * .18; cx.save(); cx.translate(hs.x, hs.y); cx.scale(s, s);
                cx.globalAlpha = .5; cx.fillStyle = `rgb(${hs.c})`; cx.beginPath(); cx.arc(0, 0, hs.r, 0, 7); cx.fill(); cx.globalAlpha = .75; cx.fillStyle = '#F8FAFC'; cx.beginPath(); cx.arc(0, 0, hs.r * .68, 0, 7); cx.fill(); cx.globalAlpha = .6; cx.fillStyle = `rgb(${hs.c})`; cx.beginPath(); cx.arc(0, 0, hs.r * .34, 0, 7); cx.fill();
                cx.globalAlpha = 1; cx.lineWidth = 2.5 * k; cx.strokeStyle = 'rgba(255,255,255,.95)'; cx.beginPath(); cx.arc(0, 0, hs.r, 0, 7); cx.stroke(); cx.lineWidth = 1 * k; cx.strokeStyle = 'rgba(30,58,138,.5)'; cx.beginPath(); cx.arc(0, 0, hs.r + 3 * k, 0, 7); cx.stroke(); cx.restore();
                st.sprite('/duel/flick/circle.webp', hs.x, hs.y, hs.r * 2.5, { rot: st.clock * .0006 * (i % 2 ? 1 : -1), add: true, al: .35 + hs.pulse * .6 });
            }
            if (st.fever.on) st.sprite('/duel/flick/circle.webp', w / 2, h * .42, w * 1.1, { rot: feverT * 1.2, add: true, al: .8 });
            for (const b of blocks) { cx.globalAlpha = .3; cx.fillStyle = '#0c4a6e'; cx.beginPath(); cx.ellipse(b.x + 3 * k, b.y + 6 * k, b.r, b.r * .8, 0, 0, 7); cx.fill(); cx.globalAlpha = 1; st.sprite('/duel/flick/ice.webp', b.x, b.y, b.r * 2.5 * (1 + b.hit * .2)); }
            const d = dirOf();
            if (d) { cx.lineCap = 'round'; cx.setLineDash([3, 11 * k]); cx.lineWidth = 4.5 * k; cx.strokeStyle = 'rgba(30,58,138,.85)'; const ln = (90 + 230 * d.pw) * k; cx.beginPath(); cx.moveTo(stone.x, stone.y); cx.lineTo(stone.x + d.ux * ln, stone.y + d.uy * ln); cx.stroke(); cx.setLineDash([]); gauge(st, stone.x, stone.y, d.pw, stone.r + 13 * k); }
            for (const r of rain) if (r.t < 1.6) { cx.globalAlpha = clamp(1.6 - r.t, 0, 1); st.sprite('/duel/flick/gem.webp', r.x, r.y, 30 * k * Math.min(1, .4 + r.t * 4)); cx.globalAlpha = 1; }
            cx.globalAlpha = .32; cx.fillStyle = '#0c4a6e'; cx.beginPath(); cx.ellipse(stone.x + 3 * k, stone.y + 6 * k, stone.r * 1.05, stone.r * .9, 0, 0, 7); cx.fill(); cx.globalAlpha = 1;
            if (st.lamp > 0 && !st.fever.on) { cx.globalCompositeOperation = 'lighter'; st.dot(stone.x, stone.y, stone.r * (2.6 + Math.sin(st.clock * .01) * .3), st.lampColor(), .8); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; }
            st.ball(p.team[0].img, stone.x, stone.y, stone.r, p.team[0].color, { ring: true, rot: stone.rot });
            for (const hs of houses) st.plate(hs.label, clamp(hs.x, 62 * k, w - 62 * k), hs.y - hs.r - 17 * k, 150 * k);
            if (state === 'slide') { const on = sweep > 0; st.label(on ? tx('みがいてる!', 'Sweeping!') : tx('こすると のびる', 'Sweep to slide farther'), w / 2, h - 26 * k, (on ? 17 : 14) * k, on ? '#0EA5E9' : '#1E3A8A', '#fff', 'center', true, .3); }
        },
    };
}
