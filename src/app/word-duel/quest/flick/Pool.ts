/**
 * 案1 玉突き(WORD DUEL の絵とキャラで)。
 * 場は土地の絵と金の結界。玉は野生のモンスター(それぞれ意味を1つ持つ)、突くのは相棒、穴は渡り門。
 * 台は片づけない: 上に出た英単語の意味を持つ子を渡り門へ送ると、相棒が止まった場所から次の単語を狙う(止める位置まで考える)。送った分は門から新しい子が出てくる。
 * 続けて決めるほど倍率が上がる。1回入らないと倍率が切れ、同じ単語で2回入らないと灯が消える。ちがう子を先に送る・相棒だけ落ちる = すぐ灯が消える(正しい子のあとの巻き添えは数えない)。
 */
import { Stage, type Game, type GameProps, type Q, type Unit, R, clamp, GLD, WHITE, buzz, payout, gauge, rgbOf } from './kit';
import { tx } from '../MonKit';

type B = { x: number; y: number; vx: number; vy: number; r: number; cue: boolean; q: Q | null; u: Unit; sink: number; px: number; py: number; pop: number };
const ON_TABLE = 5;

export function pool(st: Stage, p: GameProps): Game {
    let balls: B[] = [], pockets: { x: number; y: number }[] = [], qi = 0, mi = 0, shots = 0, live = false, wait = false, shotT = 0, feverT = 0, target: B | null = null, mult = 1, multPunch = 0;
    let aim: null | { x0: number; y0: number; x: number; y: number } = null; const sunk: B[] = [];
    let L = 0, T = 0, Rr = 0, Bm = 0, br = 19, pr = 25;
    const wild = p.mons?.length ? p.mons : [p.foe, ...p.team];
    const cue = () => balls[0];
    const layout = () => { const { w, h, k } = st; L = 12 * k; Rr = w - L; T = 12 * k; Bm = h - 12 * k; br = 19 * k; pr = 25 * k; const i = 24 * k; pockets = [[L + i, T + i], [Rr - i, T + i], [L + i * .6, h / 2], [Rr - i * .6, h / 2], [L + i, Bm - i], [Rr - i, Bm - i]].map(([x, y]) => ({ x, y })); };
    const free = (x: number, y: number, gap: number) => balls.every(b => b.sink >= 0 || Math.hypot(b.x - x, b.y - y) > gap) && pockets.every(P => Math.hypot(P.x - x, P.y - y) > pr * 2.7);
    const spot = (): [number, number] => { let x = st.w / 2, y = st.h * .4; for (let n = 0; n < 80; n++) { x = R(L + br * 2.2, Rr - br * 2.2); y = R(T + br * 2.6, Bm - br * 4); if (free(x, y, br * (n < 50 ? 4.4 : 3))) break; } return [x, y]; };
    const nextQ = (): Q => { for (let n = 0; n < p.qs.length; n++) { const q = p.qs[qi++ % p.qs.length]; if (!balls.some(b => b.sink < 0 && b.q && (b.q.ja === q.ja || b.q.id === q.id))) return q; } return p.qs[qi++ % p.qs.length]; };
    const spawn = (from?: { x: number; y: number }) => { const [x, y] = spot(), b: B = { x, y, vx: 0, vy: 0, r: br, cue: false, q: nextQ(), u: wild[mi++ % wild.length], sink: -1, px: 0, py: 0, pop: 1 }; balls.push(b); if (from) { st.beam([from.x, from.y, x, y], '167,139,250', 320, 4, true); st.ring(x, y, '167,139,250', 90, 320, 5); } return b; };
    const pick = () => { const c = balls.filter(b => !b.cue && b.sink < 0 && b !== target); target = c.length ? c[Math.floor(Math.random() * c.length)] : null; st.word = target?.q?.word || ''; st.prompt = tx('この意味を持つ子を 渡り門へ送る', 'Send the one with this meaning through the gate'); st.rollLamp(); shots = 0; wait = false; };
    const begin = () => { layout(); balls = [{ x: st.w / 2, y: Bm - 64 * st.k, vx: 0, vy: 0, r: br * 1.12, cue: true, q: null, u: p.team[0], sink: -1, px: 0, py: 0, pop: 1 }]; for (let i = 0; i < ON_TABLE; i++) spawn(); target = null; pick(); };
    const drop = (b: B, P: { x: number; y: number }) => {
        b.sink = 0; b.px = P.x; b.py = P.y; b.vx = b.vy = 0; sunk.push(b); st.stop(70); st.kick(0, 1, 7, .3); const c = rgbOf(b.u.color);
        st.ring(P.x, P.y, c, 130, 380, 7); st.ring(P.x, P.y, '167,139,250', 190, 480, 4); st.emit(P.x, P.y, 26, [c, WHITE, '167,139,250'], { sp: [80, 460], life: [.3, .7], size: [3, 9] }); st.sfx('ward'); buzz(25);
    };
    const settle = () => {
        live = false; const c = cue(), right = target && sunk.includes(target) ? target : null, firstObj = sunk.find(b => !b.cue), wrong = firstObj && firstObj !== target ? firstObj : undefined, scratch = sunk.includes(c), at = right || wrong || c, X = at.sink >= 0 ? at.px : at.x, Y = at.sink >= 0 ? at.py : at.y;
        const refill = () => { for (const b of sunk) { if (b.cue) { b.sink = -1; b.x = st.w / 2; b.y = Bm - 64 * st.k; b.pop = 1; } else st.later(500, () => { if (!st.over) spawn({ x: b.px, y: b.py }); }); } balls = balls.filter(b => b.cue || b.sink < 0); sunk.length = 0; };
        if (wrong || (scratch && !right)) { mult = 1; st.fail(X, Y, wrong ? tx('ちがう子を 送った', 'Sent the wrong one') : tx('相棒が 落ちた', 'Your buddy fell in')); }
        else if (right && scratch) { st.success(right.px, right.py, 200, tx('送った!', 'Sent!')); mult = 1; st.later(300, () => st.text(st.w / 2, st.h * .46, tx('相棒も落ちた 倍率が きれた', 'Your buddy fell in too · multiplier lost'), 15, '#FCA5A5', '#1c1917', .5, true)); }
        else if (right) { const first = shots === 0; st.success(X, Y, Math.round((first ? 400 : 250) * mult), first ? (mult >= 2 ? tx(`一発! ×${mult}`, `One shot! ×${mult}`) : tx('一発!', 'One shot!')) : tx('送った!', 'Sent!'), first); mult = Math.min(9, mult + 1); multPunch = 1; }
        else if (++shots >= 2) { mult = 1; st.fail(c.x, c.y, tx('入らず', 'No good')); }
        else { if (mult > 1) st.text(st.w / 2, st.h * .46, tx('倍率が きれた', 'Multiplier lost'), 16, '#FCA5A5', '#1c1917', .5, true); mult = 1; st.streak = 0; st.text(st.w / 2, st.h * .52, tx('もう1回 突ける', 'One more shot'), 17, '#FFF6C8', '#1c1917', .5, true); return; }
        refill(); wait = true; st.later(1250, () => { if (!st.fever.on && !st.over) pick(); });
    };
    const guide = () => {
        if (!aim) return null; const c = cue(), dx = aim.x0 - aim.x, dy = aim.y0 - aim.y, len = Math.hypot(dx, dy), pw = clamp(len / (130 * st.k), 0, 1); if (len < 10 * st.k) return null;
        const ux = dx / len, uy = dy / len; let best = 1e9, hit: B | null = null;
        for (const b of balls) { if (b.cue || b.sink >= 0) continue; const ox = b.x - c.x, oy = b.y - c.y, t = ox * ux + oy * uy; if (t <= 0) continue; const d2 = ox * ox + oy * oy - t * t, rr = (b.r + c.r) ** 2; if (d2 > rr) continue; const tt = t - Math.sqrt(rr - d2); if (tt < best) { best = tt; hit = b; } }
        let wall = 1e9; if (ux > 0) wall = Math.min(wall, (Rr - c.r - c.x) / ux); if (ux < 0) wall = Math.min(wall, (L + c.r - c.x) / ux); if (uy > 0) wall = Math.min(wall, (Bm - c.r - c.y) / uy); if (uy < 0) wall = Math.min(wall, (T + c.r - c.y) / uy);
        if (hit && best < wall) return { ux, uy, pw, gx: c.x + ux * best, gy: c.y + uy * best, hit }; return { ux, uy, pw, gx: c.x + ux * wall, gy: c.y + uy * wall, hit: null };
    };
    begin();
    return {
        resize: layout, peek: () => ({ balls, pockets, pr, target, mult }),
        onFever(n) { feverT = 0; payout(st, n, i => { const P = pockets[(i * 5 + 1) % 6]; return [P.x, P.y]; }, (i, x, y) => { st.beam([st.w / 2, st.h / 2, x, y], i % 2 ? GLD : '167,139,250', 260, 5, true); st.emit(x, y, 10, [GLD, WHITE], { sp: [80, 380], life: [.3, .6], size: [4, 11] }); }, pick); },
        down(x, y) { if (!live && !wait && !st.fever.on) aim = { x0: x, y0: y, x, y }; },
        move(x, y) { if (aim) { aim.x = x; aim.y = y; } },
        up() { const g = guide(); aim = null; if (!g || g.pw < .08) return; const c = cue(), sp = (320 + 1250 * g.pw) * st.k; c.vx = g.ux * sp; c.vy = g.uy * sp; live = true; shotT = 0; sunk.length = 0; st.sfx('swing'); buzz(15); st.kick(-g.ux, -g.uy, 7 * g.pw, .1); st.emit(c.x, c.y, 12, [WHITE, rgbOf(c.u.color), GLD], { sp: [60, 300], life: [.2, .45], size: [3, 7] }); },
        cancel() { aim = null; },
        step(dt) {
            feverT += dt; multPunch *= Math.exp(-6 * dt); for (const b of balls) { if (b.sink >= 0) b.sink += dt; b.pop *= Math.exp(-5 * dt); }
            if (!live) return; shotT += dt; const N = 4, h = dt / N, k = st.k;
            for (let s = 0; s < N; s++) {
                for (const b of balls) {
                    if (b.sink >= 0) continue; b.x += b.vx * h; b.y += b.vy * h;
                    for (const P of pockets) { const d = Math.hypot(b.x - P.x, b.y - P.y); if (d < pr * (b.cue ? .72 : 1)) { drop(b, P); break; } if (!b.cue && d < pr * 1.6) { b.vx += (P.x - b.x) / d * 260 * k * h; b.vy += (P.y - b.y) / d * 260 * k * h; } }
                    if (b.sink >= 0) continue;
                    const hitW = (nx: number, ny: number) => { const sp = Math.hypot(b.vx, b.vy); if (sp > 220 * k) { st.emit(b.x - nx * b.r, b.y - ny * b.r, 6, [WHITE, GLD], { sp: [40, 240], life: [.15, .35], size: [2, 4], kind: 1 }); st.kick(nx, ny, 2, .04); st.sfx('click'); } };
                    if (b.x < L + b.r) { b.x = L + b.r; b.vx = Math.abs(b.vx) * .82; hitW(1, 0); } else if (b.x > Rr - b.r) { b.x = Rr - b.r; b.vx = -Math.abs(b.vx) * .82; hitW(-1, 0); }
                    if (b.y < T + b.r) { b.y = T + b.r; b.vy = Math.abs(b.vy) * .82; hitW(0, 1); } else if (b.y > Bm - b.r) { b.y = Bm - b.r; b.vy = -Math.abs(b.vy) * .82; hitW(0, -1); }
                }
                for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
                    const a = balls[i], b = balls[j]; if (a.sink >= 0 || b.sink >= 0) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = a.r + b.r; if (d >= m || d === 0) continue;
                    const nx = dx / d, ny = dy / d, ov = (m - d) / 2; a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
                    const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (rel <= 0) continue; const imp = rel * .97; a.vx -= nx * imp; a.vy -= ny * imp; b.vx += nx * imp; b.vy += ny * imp;
                    const cxm = (a.x + b.x) / 2, cym = (a.y + b.y) / 2, pw = clamp(rel / (900 * k), 0, 1); a.pop = b.pop = Math.max(.5, pw);
                    st.stop(20 + 50 * pw); st.kick(nx, ny, 5 * pw, .08 + .2 * pw); st.ring(cxm, cym, WHITE, 50 + 60 * pw, 240, 4); st.emit(cxm, cym, 6 + Math.round(14 * pw), [WHITE, GLD, rgbOf(b.u.color)], { sp: [80, 520], life: [.15, .45], size: [2, 4], kind: 1 }); st.sfx('hit'); buzz(10);
                }
                const fr = Math.exp(-.95 * h); for (const b of balls) { b.vx *= fr; b.vy *= fr; if (Math.hypot(b.vx, b.vy) < 14 * k) b.vx = b.vy = 0; }
            }
            if (shotT > .3 && (balls.every(b => b.sink >= 0 || (b.vx === 0 && b.vy === 0)) || shotT > 9)) settle();
        },
        draw() {
            const cx = st.cx, { w, h, k } = st; st.cover(p.bg, .3);
            // 場: 暗い床に陣、金の結界(はじく場面と同じ見た目)
            st.rrect(3, 3, w - 6, h - 6, 22 * k); cx.fillStyle = 'rgba(8,10,26,.5)'; cx.fill();
            cx.save(); st.rrect(3, 3, w - 6, h - 6, 22 * k); cx.clip(); st.sprite('/duel/flick/circle.webp', w / 2, h / 2, w * 1.02, { rot: st.clock * .00006, add: true, al: st.fever.on ? .9 : .2 }); if (st.fever.on) st.sprite('/duel/flick/circle.webp', w / 2, h / 2, w * 1.5, { rot: -feverT * 1.2, add: true, al: .5 }); cx.restore();
            cx.save(); cx.shadowColor = '#F6C85F'; cx.shadowBlur = 16 * k; st.rrect(3, 3, w - 6, h - 6, 22 * k); cx.strokeStyle = 'rgba(246,200,95,.95)'; cx.lineWidth = 2.5 * k; cx.stroke(); cx.restore();
            st.rrect(7, 7, w - 14, h - 14, 18 * k); cx.strokeStyle = 'rgba(255,255,255,.22)'; cx.lineWidth = 1; cx.stroke();
            for (const P of pockets) { cx.globalCompositeOperation = 'lighter'; st.dot(P.x, P.y, pr * 2.4, '139,92,246', .6); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; st.sprite('/duel/flick/portal.webp', P.x, P.y, pr * 3, { rot: -st.clock * .0022 }); }
            const g = guide();
            if (g) {
                const c = cue(); cx.globalCompositeOperation = 'lighter'; const dx = g.gx - c.x, dy = g.gy - c.y, dl = Math.hypot(dx, dy) || 1, n = Math.floor(dl / (13 * k));
                for (let i = 1; i <= n; i++) st.dot(c.x + dx * i / n, c.y + dy * i / n, 5.5 * k, GLD, .55 + .45 * Math.sin(st.clock * .02 - i * .6) ** 2);
                cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; cx.lineWidth = 2.5 * k; cx.setLineDash([6 * k, 6 * k]); cx.strokeStyle = '#fff'; cx.beginPath(); cx.arc(g.gx, g.gy, c.r, 0, 7); cx.stroke(); cx.setLineDash([]);
                if (g.hit) { const nx = g.hit.x - g.gx, ny = g.hit.y - g.gy, d = Math.hypot(nx, ny) || 1, ln = (80 + 170 * g.pw) * k, col = rgbOf(g.hit.u.color); cx.globalCompositeOperation = 'lighter'; for (let i = 1; i <= 10; i++) st.dot(g.hit.x + nx / d * ln * i / 10, g.hit.y + ny / d * ln * i / 10, (7 - i * .4) * k, col, 1 - i * .07); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; }
                gauge(st, c.x, c.y, g.pw, c.r + 14 * k);
            }
            for (const b of balls) {
                const q = b.sink >= 0 ? clamp(b.sink / .32, 0, 1) : 0; if (q >= 1) continue; const x = b.sink >= 0 ? b.x + (b.px - b.x) * q : b.x, y = b.sink >= 0 ? b.y + (b.py - b.y) * q : b.y, r = b.r * (1 - q * .85) * (1 + b.pop * .22);
                cx.globalAlpha = .45; cx.fillStyle = '#000'; cx.beginPath(); cx.ellipse(x, y + r * .98, r * .9, r * .28, 0, 0, 7); cx.fill(); cx.globalAlpha = 1;
                if (b.cue && !live) { cx.globalCompositeOperation = 'lighter'; st.dot(x, y, r * (2.5 + st.lamp * .3 + Math.sin(st.clock * .008) * .3), st.lamp > 0 ? st.lampColor() : GLD, .75); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; }
                st.ball(b.u.img, x, y, r, b.u.color, { ring: true });
            }
            for (const b of balls) if (!b.cue && b.sink < 0 && b.q) st.plate(b.q.ja, clamp(b.x, 58 * k, w - 58 * k), b.y + b.r * 1.36 + 13 * k, 132 * k, 0, .9);
            if (mult >= 2 && !st.fever.on) { const s = (22 + Math.min(14, mult * 2)) * k * (1 + multPunch * .5); st.label(`×${mult}`, 16 * k, h * .34, s, mult >= 5 ? '#FDE047' : '#fff', mult >= 5 ? '#B91C1C' : '#7C2D12', 'left'); st.label(tx('倍率', 'MULTI'), 16 * k, h * .34 + s * .72, 11 * k, '#F6C85F', '#1c1917', 'left', true); }
        },
    };
}
