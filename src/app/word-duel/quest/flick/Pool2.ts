/**
 * 案1 玉突き(2版め。1版めは Pool.ts に残してある。試し場で切りかえる)。
 * 2026-12-10 本人「ビジュアルが最悪」「ブラックホールが回転してるとありえない」「なにすればいいのかわからない」「見た目がしょぼい」。
 * - 台は絵(紺の石に金の陣、金細工のふち)。穴は回らない金の光の井戸。玉は金の枠のモンスターで、足もとに属性の色の光
 * - やり方を画面に出す: 上の札に「〜の意味の子を 金の穴へ」、相棒に名札と指の手本、まん中に3行の案内(1回決めるまで)
 * 決まりは1版めと同じ: 台は片づけない / 続けて決めると倍率 / ちがう子を先に落とす・相棒だけ落ちる = 灯が消える。
 */
import { Stage, type Game, type GameProps, type Q, type Unit, R, clamp, GLD, WHITE, buzz, payout, gauge, rgbOf } from './kit';
import { tx } from '../MonKit';

type B = { x: number; y: number; vx: number; vy: number; r: number; cue: boolean; q: Q | null; u: Unit; sink: number; px: number; py: number; pop: number };
const ON_TABLE = 5;

export function pool2(st: Stage, p: GameProps): Game {
    let balls: B[] = [], pockets: { x: number; y: number }[] = [], qi = 0, mi = 0, shots = 0, live = false, wait = false, shotT = 0, feverT = 0, target: B | null = null, mult = 1, multPunch = 0;
    let aim: null | { x0: number; y0: number; x: number; y: number } = null; const sunk: B[] = [];
    let L = 0, T = 0, Rr = 0, Bm = 0, br = 21, pr = 24, done = 0, tried = false; const flash = [0, 0, 0, 0, 0, 0];
    const wild = p.mons?.length ? p.mons : [p.foe, ...p.team];
    const cue = () => balls[0];
    const layout = () => { const { w, h, k } = st; L = w * .082; Rr = w - L; T = h * .054; Bm = h - T; br = 21 * k; pr = 24 * k; const i = 9 * k; pockets = [[L + i, T + i], [Rr - i, T + i], [L, h / 2], [Rr, h / 2], [L + i, Bm - i], [Rr - i, Bm - i]].map(([x, y]) => ({ x, y })); };
    const free = (x: number, y: number, gap: number) => balls.every(b => b.sink >= 0 || Math.hypot(b.x - x, b.y - y) > gap) && pockets.every(P => Math.hypot(P.x - x, P.y - y) > pr * 2.7);
    const spot = (): [number, number] => { let x = st.w / 2, y = st.h * .4; for (let n = 0; n < 80; n++) { x = R(L + br * 2.2, Rr - br * 2.2); y = R(T + br * 2.6, done === 0 ? Bm - 262 * st.k : Bm - br * 4); if (free(x, y, br * (n < 50 ? 4.4 : 3))) break; } return [x, y]; };
    const nextQ = (): Q => { for (let n = 0; n < p.qs.length; n++) { const q = p.qs[qi++ % p.qs.length]; if (!balls.some(b => b.sink < 0 && b.q && (b.q.ja === q.ja || b.q.id === q.id))) return q; } return p.qs[qi++ % p.qs.length]; };
    const spawn = (from?: { x: number; y: number }) => { const [x, y] = spot(), b: B = { x, y, vx: 0, vy: 0, r: br, cue: false, q: nextQ(), u: wild[mi++ % wild.length], sink: -1, px: 0, py: 0, pop: 1 }; balls.push(b); if (from) { st.beam([from.x, from.y, x, y], GLD, 320, 4); st.ring(x, y, GLD, 90, 320, 5); st.emit(x, y, 12, [GLD, WHITE], { sp: [60, 300], life: [.3, .6], size: [3, 8] }); } return b; };
    const pick = () => { const c = balls.filter(b => !b.cue && b.sink < 0 && b !== target); target = c.length ? c[Math.floor(Math.random() * c.length)] : null; st.word = target?.q?.word || ''; st.prompt = tx('この意味の子を 金の穴へ落とす', 'Sink the one with this meaning in the gold pocket'); st.rollLamp(); shots = 0; wait = false; };
    const begin = () => { layout(); balls = [{ x: st.w / 2, y: Bm - 70 * st.k, vx: 0, vy: 0, r: br * 1.14, cue: true, q: null, u: p.team[0], sink: -1, px: 0, py: 0, pop: 1 }]; for (let i = 0; i < ON_TABLE; i++) spawn(); target = null; pick(); };
    const drop = (b: B, P: { x: number; y: number }) => {
        b.sink = 0; b.px = P.x; b.py = P.y; b.vx = b.vy = 0; sunk.push(b); flash[pockets.indexOf(P)] = 1; st.white = Math.max(st.white, .12); st.stop(70); st.kick(0, 1, 7, .3); const c = rgbOf(b.u.color);
        st.ring(P.x, P.y, c, 130, 380, 7); st.ring(P.x, P.y, GLD, 190, 480, 5); st.emit(P.x, P.y, 14, [GLD, WHITE], { ang: [-2.2, -.9], sp: [200, 700], life: [.4, .9], size: [2, 5], kind: 1, g: 600 }); st.emit(P.x, P.y, 26, [c, WHITE, GLD], { sp: [80, 460], life: [.3, .7], size: [3, 9] }); st.sfx('ward'); buzz(25);
    };
    const settle = () => {
        live = false; const c = cue(), right = target && sunk.includes(target) ? target : null, firstObj = sunk.find(b => !b.cue), wrong = firstObj && firstObj !== target ? firstObj : undefined, scratch = sunk.includes(c), at = right || wrong || c, X = at.sink >= 0 ? at.px : at.x, Y = at.sink >= 0 ? at.py : at.y;
        const refill = () => { for (const b of sunk) { if (b.cue) { b.sink = -1; b.x = st.w / 2; b.y = Bm - 64 * st.k; b.pop = 1; } else st.later(500, () => { if (!st.over) spawn({ x: b.px, y: b.py }); }); } balls = balls.filter(b => b.cue || b.sink < 0); sunk.length = 0; };
        if (wrong || (scratch && !right)) { mult = 1; st.fail(X, Y, wrong ? tx('ちがう子を 落とした', 'Sank the wrong one') : tx('相棒が 落ちた', 'Your buddy fell in')); }
        else if (right && scratch) { st.success(right.px, right.py, 200, tx('入った!', 'In!')); done++; mult = 1; st.later(300, () => st.text(st.w / 2, st.h * .46, tx('相棒も落ちた 倍率が きれた', 'Your buddy fell in too · multiplier lost'), 15, '#FCA5A5', '#1c1917', .5, true)); }
        else if (right) { const first = shots === 0; st.success(X, Y, Math.round((first ? 400 : 250) * mult), first ? (mult >= 2 ? tx(`一発! ×${mult}`, `One shot! ×${mult}`) : tx('一発!', 'One shot!')) : tx('入った!', 'In!'), first); done++; mult = Math.min(9, mult + 1); multPunch = 1; }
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
        onFever(n) { feverT = 0; payout(st, n, i => { const P = pockets[(i * 5 + 1) % 6]; return [P.x, P.y]; }, (i, x, y) => { flash[(i * 5 + 1) % 6] = 1; st.beam([st.w / 2, st.h / 2, x, y], i % 2 ? GLD : WHITE, 260, 5, true); st.emit(x, y, 10, [GLD, WHITE], { sp: [80, 380], life: [.3, .6], size: [4, 11] }); }, pick); },
        down(x, y) { if (!live && !wait && !st.fever.on) aim = { x0: x, y0: y, x, y }; },
        move(x, y) { if (aim) { aim.x = x; aim.y = y; } },
        up() { const g = guide(); aim = null; if (!g || g.pw < .08) return; const c = cue(), sp = (320 + 1250 * g.pw) * st.k; c.vx = g.ux * sp; c.vy = g.uy * sp; live = true; tried = true; shotT = 0; sunk.length = 0; st.sfx('swing'); buzz(15); st.kick(-g.ux, -g.uy, 7 * g.pw, .1); st.emit(c.x, c.y, 12, [WHITE, rgbOf(c.u.color), GLD], { sp: [60, 300], life: [.2, .45], size: [3, 7] }); },
        cancel() { aim = null; },
        step(dt) {
            feverT += dt; multPunch *= Math.exp(-6 * dt); for (let i = 0; i < 6; i++) flash[i] *= Math.exp(-4 * dt); if (Math.random() < .12) st.emit(R(L, Rr), R(T, Bm), 1, [GLD, WHITE], { ang: [-1.9, -1.2], sp: [8, 30], life: [1.2, 2.4], size: [1.5, 4], drag: .2 }); for (const b of balls) { if (b.sink >= 0) b.sink += dt; b.pop *= Math.exp(-5 * dt); }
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
            const cx = st.cx, { w, h, k } = st, idle = !live && !wait && !st.fever.on; st.cover(p.bg, .6);
            const bd = st.img('/duel/flick/board.webp');
            if (bd) { cx.save(); cx.shadowColor = 'rgba(0,0,0,.85)'; cx.shadowBlur = 30 * k; cx.drawImage(bd, 0, 0, w, h); cx.restore(); } else { cx.fillStyle = '#0f1b3d'; cx.fillRect(0, 0, w, h); }
            // 台の上の光(まん中が明るく、ふちが暗い)
            const lg = cx.createRadialGradient(w / 2, h * .46, 20, w / 2, h * .5, h * .62); lg.addColorStop(0, 'rgba(120,150,255,.16)'); lg.addColorStop(.6, 'rgba(0,0,0,0)'); lg.addColorStop(1, 'rgba(0,0,10,.34)'); cx.fillStyle = lg; cx.fillRect(L, T, Rr - L, Bm - T);
            if (st.fever.on) { cx.save(); cx.beginPath(); cx.rect(L, T, Rr - L, Bm - T); cx.clip(); st.sprite('/duel/flick/circle.webp', w / 2, h / 2, w * 1.25, { rot: feverT * 1.2, add: true, al: .85 }); cx.restore(); }
            // 穴: 金の光の井戸(回らない。ゆっくり明滅、入った瞬間に光る)
            pockets.forEach((P, i) => {
                const f = flash[i], pu = .5 + .5 * Math.sin(st.clock * .003 + i * 1.3);
                cx.globalCompositeOperation = 'lighter'; st.dot(P.x, P.y, pr * (2.3 + pu * .35 + f * 1.6), GLD, .45 + pu * .15 + f * .5); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
                st.sprite('/duel/flick/pocket.webp', P.x, P.y, pr * 2.75 * (1 + f * .18));
                if (f > .05) st.sprite('/duel/flick/pocket.webp', P.x, P.y, pr * 2.75 * (1 + f * .18), { add: true, al: f });
            });
            const g = guide();
            if (g) {
                const c = cue(); cx.globalCompositeOperation = 'lighter'; const dx = g.gx - c.x, dy = g.gy - c.y, dl = Math.hypot(dx, dy) || 1, n = Math.floor(dl / (13 * k));
                for (let i = 1; i <= n; i++) st.dot(c.x + dx * i / n, c.y + dy * i / n, 6 * k, WHITE, .5 + .5 * Math.sin(st.clock * .02 - i * .6) ** 2);
                cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; cx.lineWidth = 2.5 * k; cx.setLineDash([6 * k, 6 * k]); cx.strokeStyle = '#fff'; cx.beginPath(); cx.arc(g.gx, g.gy, c.r, 0, 7); cx.stroke(); cx.setLineDash([]);
                if (g.hit) {
                    // 当てた子が進む向き(太い金の矢)
                    const nx = g.hit.x - g.gx, ny = g.hit.y - g.gy, d = Math.hypot(nx, ny) || 1, ux = nx / d, uy = ny / d, ln = (90 + 190 * g.pw) * k, x0 = g.hit.x + ux * g.hit.r, y0 = g.hit.y + uy * g.hit.r, x1 = x0 + ux * ln, y1 = y0 + uy * ln, wd = 5 * k, hd = 13 * k, xs = x1 - ux * 20 * k, ys = y1 - uy * 20 * k, px = -uy, py = ux;
                    cx.beginPath(); cx.moveTo(x0 + px * wd * .5, y0 + py * wd * .5); cx.lineTo(xs + px * wd, ys + py * wd); cx.lineTo(xs + px * hd, ys + py * hd); cx.lineTo(x1, y1); cx.lineTo(xs - px * hd, ys - py * hd); cx.lineTo(xs - px * wd, ys - py * wd); cx.lineTo(x0 - px * wd * .5, y0 - py * wd * .5); cx.closePath();
                    cx.save(); cx.shadowColor = '#F6C85F'; cx.shadowBlur = 16 * k; const ag = cx.createLinearGradient(x0, y0, x1, y1); ag.addColorStop(0, 'rgba(253,230,138,.3)'); ag.addColorStop(1, '#F6C85F'); cx.fillStyle = ag; cx.fill(); cx.restore(); cx.strokeStyle = 'rgba(255,255,255,.95)'; cx.lineWidth = 2 * k; cx.lineJoin = 'round'; cx.stroke();
                }
                gauge(st, c.x, c.y, g.pw, c.r + 15 * k);
            }
            for (const b of balls) {
                const q = b.sink >= 0 ? clamp(b.sink / .32, 0, 1) : 0; if (q >= 1) continue; const x = b.sink >= 0 ? b.x + (b.px - b.x) * q : b.x, y = b.sink >= 0 ? b.y + (b.py - b.y) * q : b.y, r = b.r * (1 - q * .85) * (1 + b.pop * .22), col = rgbOf(b.u.color);
                cx.globalCompositeOperation = 'lighter'; st.dot(x, y + r * .2, r * 2.5, col, .5); cx.globalCompositeOperation = 'source-over';
                cx.globalAlpha = .55; cx.fillStyle = '#000'; cx.beginPath(); cx.ellipse(x + 2 * k, y + r * 1.02, r * .95, r * .3, 0, 0, 7); cx.fill(); cx.globalAlpha = 1;
                if (b.cue && idle) { const t = (st.clock * .0012) % 1; cx.globalCompositeOperation = 'lighter'; st.dot(x, y, r * (2.9 + st.lamp * .3), st.lamp > 0 ? st.lampColor() : WHITE, .8); cx.strokeStyle = `rgba(255,255,255,${.9 - t * .9})`; cx.lineWidth = 3 * k; cx.beginPath(); cx.arc(x, y, r * 1.3 + t * 24 * k, 0, 7); cx.stroke(); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; }
                st.ball(b.u.img, x, y, r, b.u.color, { ring: true });
            }
            for (const b of balls) if (!b.cue && b.sink < 0 && b.q) st.plate(b.q.ja, clamp(b.x, L + 56 * k, Rr - 56 * k), b.y + b.r * 1.36 + 14 * k, 138 * k, 0, .95);
            const c0 = cue();
            if (idle && !aim && c0.sink < 0) {
                // 相棒の名札と、指の手本(1回決めるまで)
                st.plate(tx('相棒', 'Buddy'), c0.x, c0.y - c0.r * 1.36 - 15 * k, 80 * k, 1, .85);
                if (done === 0) { const q = (st.clock * .0007) % 1, e = q < .6 ? q / .6 : 1, hx = c0.x + 14 * k, hy0 = c0.y + c0.r + 12 * k, hy = Math.min(Bm + 30 * k, hy0 + e * 46 * k), al = q < .6 ? 1 : 1 - (q - .6) / .4; cx.globalAlpha = al; cx.strokeStyle = '#fff'; cx.lineWidth = 2.5 * k; cx.setLineDash([4 * k, 5 * k]); cx.beginPath(); cx.moveTo(hx, hy0); cx.lineTo(hx, hy); cx.stroke(); cx.setLineDash([]); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(hx, hy, 12 * k, 0, 7); cx.fill(); cx.fillStyle = '#F6C85F'; cx.beginPath(); cx.arc(hx, hy, 8 * k, 0, 7); cx.fill(); cx.globalAlpha = 1; }
            }
            if (done === 0 && idle && !aim) {
                // まん中の案内(1回決めるまで)
                const by = Bm - 190 * k, bw = Math.min(w - 2 * L - 16 * k, 320 * k), bh = 104 * k, lines = tried ? [tx('金の矢が 穴を向くように 当てる', 'Hit it so the gold arrow points at the pocket'), tx('弱く引くと ゆっくり転がる', 'Pull gently for a slow roll')] : [tx(`上の単語「${st.word}」の意味をさがす`, `Find the meaning of "${st.word}" up top`), tx('その子に 相棒を引っぱって ぶつける', 'Pull back your buddy and hit that one'), tx('金の穴に 落とせば 成功', 'Sink it in the gold pocket to score')];
                cx.save(); cx.shadowColor = 'rgba(0,0,0,.6)'; cx.shadowBlur = 14 * k; st.rrect(w / 2 - bw / 2, by - bh / 2, bw, bh, 16 * k); cx.fillStyle = 'rgba(10,12,30,.86)'; cx.fill(); cx.restore(); cx.lineWidth = 1.5 * k; cx.strokeStyle = 'rgba(246,200,95,.85)'; cx.stroke();
                lines.forEach((ln, i) => { const y = by + (i - (lines.length - 1) / 2) * 29 * k; if (!tried) { cx.fillStyle = '#F6C85F'; cx.beginPath(); cx.arc(w / 2 - bw / 2 + 24 * k, y, 10 * k, 0, 7); cx.fill(); st.label(`${i + 1}`, w / 2 - bw / 2 + 24 * k, y + 1, 12 * k, '#1c1917', 'rgba(255,255,255,0)', 'center', false, .01); } st.fitLabel(ln, w / 2 + (tried ? 0 : 14 * k), y, bw - (tried ? 30 : 70) * k, 14.5 * k, '#FFF6C8', 'rgba(0,0,0,.85)'); });
            }
            if (mult >= 2 && !st.fever.on) { const s = (22 + Math.min(14, mult * 2)) * k * (1 + multPunch * .5); st.label(`×${mult}`, L + 10 * k, h * .34, s, mult >= 5 ? '#FDE047' : '#fff', mult >= 5 ? '#B91C1C' : '#7C2D12', 'left'); st.label(tx('倍率', 'MULTI'), L + 10 * k, h * .34 + s * .72, 11 * k, '#F6C85F', '#1c1917', 'left', true); }
        },
    };
}
