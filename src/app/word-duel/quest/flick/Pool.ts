/**
 * 案1 玉突き: 相棒の玉を突いて、正しい意味の玉だけを渦の穴に落とす。
 * ちがう玉を落とす・自分の玉が落ちる = 灯が消える。2回突いて入らなくても消える。1回で決めると確変に入りやすい。
 */
import { Stage, type Game, type GameProps, deal, R, clamp, GLD, WHITE, buzz, payout, gauge, shuffle, rgbOf } from './kit';

type B = { x: number; y: number; vx: number; vy: number; r: number; cue: boolean; label: string; ok: boolean; color: string; sink: number; px: number; py: number; rot: number };
const COLORS = ['#EF4444', '#3B82F6', '#A855F7'];

export function pool(st: Stage, p: GameProps): Game {
    let balls: B[] = [], pockets: { x: number; y: number }[] = [], qi = 0, shots = 0, live = false, wait = false, shotT = 0, feverT = 0;
    let aim: null | { x0: number; y0: number; x: number; y: number } = null; const sunk: B[] = [];
    let L = 0, T = 0, Rr = 0, Bm = 0, br = 15, pr = 22;
    const cue = () => balls[0];
    const layout = () => { const { w, h, k } = st; L = w * .088; Rr = w - L; T = h * .056; Bm = h - T; br = 15 * k; pr = 23 * k; pockets = [[L, T], [Rr, T], [L, h / 2], [Rr, h / 2], [L, Bm], [Rr, Bm]].map(([x, y]) => ({ x: x + (x < w / 2 ? 5 : -5) * k, y: y + (y < h * .3 ? 5 : y > h * .7 ? -5 : 0) * k })); };
    const next = () => {
        layout(); const { w, k } = st, d = deal(p.qs[qi++ % p.qs.length]); st.word = d.word; st.prompt = '正しい意味の玉だけを 穴に落とす'; st.rollLamp(); shots = 0; sunk.length = 0;
        const c: B = { x: w / 2 + R(-40, 40) * k, y: Bm - 78 * k, vx: 0, vy: 0, r: br * 1.08, cue: true, label: '', ok: false, color: p.team[0].color, sink: -1, px: 0, py: 0, rot: 0 };
        balls = [c]; const hard = Math.min(1, qi / 8), pk = shuffle([0, 1, 2, 3]).slice(0, 3);
        d.labels.forEach((label, i) => {
            const P = pockets[pk[i]]; let x = 0, y = 0;
            for (let n = 0; n < 40; n++) { const a = Math.atan2(c.y - P.y, c.x - P.x) + R(-.3, .3) * (1 + hard), dist = R(74, 120 + 70 * hard) * k; x = clamp(P.x + Math.cos(a) * dist, L + br * 2, Rr - br * 2); y = clamp(P.y + Math.sin(a) * dist, T + br * 2, Bm - 150 * k); if (balls.every(b => Math.hypot(b.x - x, b.y - y) > br * 4.2)) break; }
            balls.push({ x, y, vx: 0, vy: 0, r: br, cue: false, label, ok: i === d.ok, color: COLORS[i], sink: -1, px: 0, py: 0, rot: R(0, 6) });
        });
        live = false; wait = false;
    };
    const drop = (b: B, P: { x: number; y: number }) => {
        b.sink = 0; b.px = P.x; b.py = P.y; b.vx = b.vy = 0; sunk.push(b); st.stop(60); st.kick(0, 1, 6, .25); st.ring(P.x, P.y, rgbOf(b.color), 120, 380, 6); st.emit(P.x, P.y, 22, [rgbOf(b.color), WHITE, '167,139,250'], { sp: [80, 420], life: [.3, .7], size: [3, 9] }); st.sfx('ward'); buzz(25);
    };
    const settle = () => {
        live = false; const c = cue(), right = sunk.find(b => b.ok), wrong = sunk.find(b => !b.ok && !b.cue), scratch = sunk.includes(c), X = (right || wrong || c).px || c.x, Y = (right || wrong || c).py || c.y;
        if (wrong) st.fail(X, Y, 'ちがう玉');
        else if (scratch) st.fail(X, Y, '自分が落ちた');
        else if (right) st.success(X, Y, shots === 0 ? 500 : 300, shots === 0 ? '一発!' : 'ポケット!', shots === 0);
        else if (++shots >= 2) st.fail(c.x, c.y, '入らず');
        else { st.text(st.w / 2, st.h * .5, 'もう1回 突ける', 17, '#FFF6C8', '#1c1917', .5, true); return; }
        wait = true; st.later(1500, () => { if (!st.fever.on && !st.over) next(); });
    };
    const guide = () => {
        if (!aim) return null; const c = cue(), dx = aim.x0 - aim.x, dy = aim.y0 - aim.y, len = Math.hypot(dx, dy), pw = clamp(len / (130 * st.k), 0, 1); if (len < 10 * st.k) return null;
        const ux = dx / len, uy = dy / len; let best = 1e9, hit: B | null = null;
        for (const b of balls) { if (b.cue || b.sink >= 0) continue; const ox = b.x - c.x, oy = b.y - c.y, t = ox * ux + oy * uy; if (t <= 0) continue; const d2 = ox * ox + oy * oy - t * t, rr = (b.r + c.r) ** 2; if (d2 > rr) continue; const tt = t - Math.sqrt(rr - d2); if (tt < best) { best = tt; hit = b; } }
        let wall = 1e9; if (ux > 0) wall = Math.min(wall, (Rr - c.r - c.x) / ux); if (ux < 0) wall = Math.min(wall, (L + c.r - c.x) / ux); if (uy > 0) wall = Math.min(wall, (Bm - c.r - c.y) / uy); if (uy < 0) wall = Math.min(wall, (T + c.r - c.y) / uy);
        if (hit && best < wall) return { ux, uy, pw, gx: c.x + ux * best, gy: c.y + uy * best, hit }; return { ux, uy, pw, gx: c.x + ux * wall, gy: c.y + uy * wall, hit: null };
    };
    next();
    return {
        resize: layout, peek: () => ({ balls, pockets, pr }),
        onFever(n) { feverT = 0; payout(st, n, i => { const P = pockets[(i * 5 + 1) % 6]; return [P.x, P.y]; }, (i, x, y) => { st.beam([st.w / 2, st.h / 2, x, y], i % 2 ? GLD : '167,139,250', 260, 5, true); st.emit(x, y, 10, [GLD, WHITE], { sp: [80, 380], life: [.3, .6], size: [4, 11] }); }, next); },
        down(x, y) { if (!live && !wait && !st.fever.on) aim = { x0: x, y0: y, x, y }; },
        move(x, y) { if (aim) { aim.x = x; aim.y = y; } },
        up() { const g = guide(); aim = null; if (!g || g.pw < .08) return; const c = cue(), sp = (320 + 1250 * g.pw) * st.k; c.vx = g.ux * sp; c.vy = g.uy * sp; live = true; shotT = 0; sunk.length = 0; st.sfx('swing'); buzz(15); st.kick(-g.ux, -g.uy, 7 * g.pw, .1); st.emit(c.x, c.y, 10, [WHITE, GLD], { sp: [60, 240], life: [.2, .4], size: [3, 7] }); },
        cancel() { aim = null; },
        step(dt) {
            feverT += dt; for (const b of balls) if (b.sink >= 0) b.sink += dt;
            if (!live) return; shotT += dt; const N = 4, h = dt / N, k = st.k;
            for (let s = 0; s < N; s++) {
                for (const b of balls) {
                    if (b.sink >= 0) continue; b.x += b.vx * h; b.y += b.vy * h; b.rot += (b.vx * h) / b.r;
                    for (const P of pockets) { const d = Math.hypot(b.x - P.x, b.y - P.y); if (d < pr) { drop(b, P); break; } if (d < pr * 1.9) { b.vx += (P.x - b.x) / d * 260 * k * h; b.vy += (P.y - b.y) / d * 260 * k * h; } }
                    if (b.sink >= 0) continue;
                    const hitW = (nx: number, ny: number) => { const sp = Math.hypot(b.vx, b.vy); if (sp > 220 * k) { st.emit(b.x - nx * b.r, b.y - ny * b.r, 5, [WHITE], { sp: [40, 200], life: [.15, .35], size: [2, 5] }); st.kick(nx, ny, 2, .04); st.sfx('click'); } };
                    if (b.x < L + b.r) { b.x = L + b.r; b.vx = Math.abs(b.vx) * .82; hitW(1, 0); } else if (b.x > Rr - b.r) { b.x = Rr - b.r; b.vx = -Math.abs(b.vx) * .82; hitW(-1, 0); }
                    if (b.y < T + b.r) { b.y = T + b.r; b.vy = Math.abs(b.vy) * .82; hitW(0, 1); } else if (b.y > Bm - b.r) { b.y = Bm - b.r; b.vy = -Math.abs(b.vy) * .82; hitW(0, -1); }
                }
                for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
                    const a = balls[i], b = balls[j]; if (a.sink >= 0 || b.sink >= 0) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = a.r + b.r; if (d >= m || d === 0) continue;
                    const nx = dx / d, ny = dy / d, ov = (m - d) / 2; a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
                    const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (rel <= 0) continue; const imp = rel * .97; a.vx -= nx * imp; a.vy -= ny * imp; b.vx += nx * imp; b.vy += ny * imp;
                    const cxm = (a.x + b.x) / 2, cym = (a.y + b.y) / 2, pw = clamp(rel / (900 * k), 0, 1);
                    st.stop(20 + 50 * pw); st.kick(nx, ny, 5 * pw, .08 + .2 * pw); st.ring(cxm, cym, WHITE, 50 + 60 * pw, 240, 4); st.emit(cxm, cym, 6 + Math.round(12 * pw), [WHITE, GLD], { sp: [80, 480], life: [.15, .45], size: [2, 4], kind: 1 }); st.sfx('hit'); buzz(10);
                }
                const fr = Math.exp(-.95 * h); for (const b of balls) { b.vx *= fr; b.vy *= fr; if (Math.hypot(b.vx, b.vy) < 14 * k) b.vx = b.vy = 0; }
            }
            if (shotT > .3 && (balls.every(b => b.sink >= 0 || (b.vx === 0 && b.vy === 0)) || shotT > 9)) settle();
        },
        draw() {
            const cx = st.cx, { w, h, k } = st; st.cover(p.bg, .55);
            const tb = st.img('/duel/flick/table.webp'); if (tb) { cx.save(); cx.shadowColor = 'rgba(0,0,0,.7)'; cx.shadowBlur = 24 * k; cx.drawImage(tb, 0, 0, w, h); cx.restore(); } else { cx.fillStyle = '#0d3b24'; cx.fillRect(0, 0, w, h); }
            if (st.fever.on) st.sprite('/duel/flick/circle.webp', w / 2, h / 2, w * 1.05, { rot: feverT * 1.2, add: true, al: .85 });
            for (const P of pockets) { cx.globalCompositeOperation = 'lighter'; st.dot(P.x, P.y, pr * 2.3, '139,92,246', .5); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; st.sprite('/duel/flick/portal.webp', P.x, P.y, pr * 2.9, { rot: -st.clock * .0022 }); }
            const g = guide();
            if (g) {
                const c = cue(); cx.lineCap = 'round'; cx.setLineDash([2, 9 * k]); cx.lineWidth = 3.5 * k; cx.strokeStyle = 'rgba(255,255,255,.9)'; cx.beginPath(); cx.moveTo(c.x, c.y); cx.lineTo(g.gx, g.gy); cx.stroke(); cx.setLineDash([]);
                cx.lineWidth = 2 * k; cx.strokeStyle = 'rgba(255,255,255,.85)'; cx.beginPath(); cx.arc(g.gx, g.gy, c.r, 0, 7); cx.stroke();
                if (g.hit) { const nx = g.hit.x - g.gx, ny = g.hit.y - g.gy, d = Math.hypot(nx, ny) || 1, ln = (70 + 150 * g.pw) * k; cx.lineWidth = 4 * k; cx.strokeStyle = g.hit.color; cx.beginPath(); cx.moveTo(g.hit.x, g.hit.y); cx.lineTo(g.hit.x + nx / d * ln, g.hit.y + ny / d * ln); cx.stroke(); cx.strokeStyle = 'rgba(255,255,255,.8)'; cx.lineWidth = 1.5 * k; cx.stroke(); }
                gauge(st, c.x, c.y, g.pw, c.r + 13 * k);
            }
            for (const b of balls) {
                const q = b.sink >= 0 ? clamp(b.sink / .32, 0, 1) : 0; if (q >= 1) continue; const x = b.sink >= 0 ? b.x + (b.px - b.x) * q : b.x, y = b.sink >= 0 ? b.y + (b.py - b.y) * q : b.y, r = b.r * (1 - q * .85);
                cx.globalAlpha = .4; cx.fillStyle = '#000'; cx.beginPath(); cx.ellipse(x + 3 * k, y + 5 * k, r, r * .9, 0, 0, 7); cx.fill(); cx.globalAlpha = 1;
                if (b.cue) { if (st.lamp > 0 && !st.fever.on) { cx.globalCompositeOperation = 'lighter'; st.dot(x, y, r * (2.6 + Math.sin(st.clock * .01) * .3), st.lampColor(), .8); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; } st.ball(p.team[0].img, x, y, r, b.color, { ring: true }); }
                else st.ball('', x, y, r, b.color, { glass: true });
            }
            for (const b of balls) if (!b.cue && b.sink < 0) st.plate(b.label, clamp(b.x, L + 50 * k, Rr - 50 * k), b.y + b.r + 19 * k, 150 * k);
        },
    };
}
