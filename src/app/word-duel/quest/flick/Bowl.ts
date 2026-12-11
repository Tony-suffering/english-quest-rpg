/**
 * 案2 ボウリング: 意味が書かれた3つの山のうち、正しい山だけを倒す。
 * 上へなぞって投げ、転がっているあいだは指を置いた側へ曲がる。ちがう山に先に当たる・溝に落ちる = 灯が消える。6本ぜんぶで確変に入りやすい。
 */
import { Stage, type Game, type GameProps, deal, R, clamp, GLD, WHITE, buzz, payout, gauge } from './kit';
import { tx } from '../MonKit';

type Pin = { x: number; y: number; vx: number; vy: number; c: number; down: boolean; ang: number; dir: number; gone: number };

export function bowl(st: Stage, p: GameProps): Game {
    let pins: Pin[] = [], labels: string[] = [], ok = 0, qi = 0, state: 'aim' | 'roll' | 'wait' = 'aim', first = -1, hitT = -1, rollT = 0, gutter = false, feverT = 0;
    let aim: null | { x0: number; y0: number; x: number; y: number } = null, steer: null | number = null;
    const ball = { x: 0, y: 0, vx: 0, vy: 0, r: 19, rot: 0 }, trail: number[] = [], guard = { on: false, x: 0, y: 0, r: 20, ph: 0 }, show: Pin[] = [];
    let L = 0, Rr = 0, pr = 9;
    const cxOf = (c: number) => L + (Rr - L) * (.19 + c * .31);
    const layout = () => { L = st.w * .082; Rr = st.w - L; pr = 9 * st.k; ball.r = 19 * st.k; guard.r = 21 * st.k; };
    const next = () => {
        layout(); const { w, h, k } = st, d = deal(p.qs[qi++ % p.qs.length]); st.word = d.word; st.prompt = tx('正しい意味の山だけを 倒す', 'Knock down only the pins with the right meaning'); st.rollLamp(); labels = d.labels; ok = d.ok; pins = [];
        for (let c = 0; c < 3; c++) for (let row = 0; row < 3; row++) for (let i = 0; i <= 2 - row; i++) pins.push({ x: cxOf(c) + (i - (2 - row) / 2) * 28 * k, y: 98 * k + row * 23 * k, vx: 0, vy: 0, c, down: false, ang: 0, dir: 1, gone: 0 });
        ball.x = w / 2; ball.y = h - 74 * k; ball.vx = ball.vy = 0; trail.length = 0; first = -1; hitT = -1; gutter = false; state = 'aim'; steer = null;
        guard.on = qi >= 3; guard.y = h * .5; guard.ph = R(0, 6);
    };
    const settle = () => {
        if (state !== 'roll') return; state = 'wait'; const n = pins.filter(q => q.c === ok && q.down).length, X = cxOf(first < 0 ? 1 : first), Y = 110 * st.k;
        if (first < 0) st.fail(ball.x, clamp(ball.y, 40, st.h - 40), gutter ? tx('ガター', 'Gutter') : tx('からぶり', 'Miss'));
        else if (first !== ok) st.fail(X, Y, tx('ちがう山', 'Wrong pins'));
        else st.success(X, Y, 120 + n * 70, n >= 6 ? tx('ストライク!', 'Strike!') : tx(`${n}本`, `${n} ${n === 1 ? 'pin' : 'pins'}`), n >= 6);
        st.later(1500, () => { if (!st.fever.on && !st.over) next(); });
    };
    const dirOf = () => { if (!aim) return null; const dx = aim.x - aim.x0, dy = aim.y - aim.y0, len = Math.hypot(dx, dy); if (len < 14 * st.k || dy > -6 * st.k) return null; return { ux: dx / len, uy: dy / len, pw: clamp(len / (150 * st.k), .15, 1) }; };
    next();
    return {
        resize: layout, peek: () => ({ pins, ball, ok, cx: [0, 1, 2].map(cxOf), guard, state }),
        onFever(n) { feverT = 0; show.length = 0; payout(st, n, i => [L + (Rr - L) * (.15 + .7 * Math.abs(((i * .37) % 2) - 1)), st.h * (.84 - .66 * (i / n))], (i, x, y) => { show.push({ x, y, vx: R(-200, 200) * st.k, vy: -R(200, 500) * st.k, c: 0, down: true, ang: 0, dir: i % 2 ? 1 : -1, gone: 0 }); st.beam([x, st.h, x, y], i % 2 ? GLD : '96,165,250', 220, 6); st.emit(x, y, 8, [GLD, WHITE], { sp: [80, 380], life: [.3, .6], size: [3, 9] }); }, next); },
        down(x, y) { if (st.fever.on) return; if (state === 'aim') aim = { x0: x, y0: y, x, y }; else if (state === 'roll') steer = x; },
        move(x, y) { if (aim) { aim.x = x; aim.y = y; } else if (steer !== null) steer = x; },
        up() {
            steer = null; const d = dirOf(); aim = null; if (!d || state !== 'aim') return;
            const sp = (430 + 620 * d.pw) * st.k; ball.vx = d.ux * sp; ball.vy = d.uy * sp; state = 'roll'; rollT = 0; st.sfx('swing'); buzz(15); st.kick(0, 1, 6, .1);
        },
        cancel() { aim = null; steer = null; },
        step(dt) {
            const k = st.k, { w, h } = st; feverT += dt; guard.ph += dt; guard.x = w / 2 + Math.sin(guard.ph * 1.5) * (Rr - L) * .32;
            for (const q of show) { q.gone += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 900 * k * dt; q.ang += q.dir * 9 * dt; }
            for (const q of pins) if (q.down) { q.ang += (q.dir * 1.45 - q.ang) * Math.min(1, dt * 14); q.gone += dt; }
            if (state === 'aim') return;
            rollT += dt; const N = 3, s = dt / N;
            for (let n = 0; n < N; n++) {
                if (state === 'roll') {
                    if (steer !== null && !gutter) ball.vx += clamp((steer - ball.x) / (70 * k), -1, 1) * 1150 * k * s;
                    ball.x += ball.vx * s; ball.y += ball.vy * s; ball.rot += Math.hypot(ball.vx, ball.vy) * s / ball.r;
                    if (!gutter && (ball.x < L + ball.r * .4 || ball.x > Rr - ball.r * .4)) { gutter = true; ball.vx = 0; ball.x = ball.x < w / 2 ? L - ball.r * .1 : Rr + ball.r * .1; st.sfx('die'); st.kick(ball.x < w / 2 ? -1 : 1, 0, 8, .2); st.emit(ball.x, ball.y, 10, ['148,163,184'], { sp: [40, 200], life: [.2, .5], size: [4, 10] }); }
                    if (guard.on && !gutter) { const dx = ball.x - guard.x, dy = ball.y - guard.y, d = Math.hypot(dx, dy), m = ball.r + guard.r; if (d < m && d > 0) { const nx = dx / d, ny = dy / d, vn = ball.vx * nx + ball.vy * ny; ball.x = guard.x + nx * m; ball.y = guard.y + ny * m; if (vn < 0) { ball.vx -= 2 * vn * nx; ball.vy -= 2 * vn * ny; ball.vy = Math.min(ball.vy, -120 * k); st.stop(50); st.kick(nx, ny, 8, .3); st.ring(guard.x, guard.y, '167,139,250', 110, 320, 6); st.emit(ball.x, ball.y, 14, ['167,139,250', WHITE], { sp: [80, 420], life: [.2, .5], size: [2, 4], kind: 1 }); st.sfx('ward'); buzz(20); } } }
                    if (!gutter) for (const q of pins) {
                        const dx = q.x - ball.x, dy = q.y - ball.y, d = Math.hypot(dx, dy), m = ball.r + pr; if (d >= m || d === 0) continue;
                        const nx = dx / d, ny = dy / d, sp = Math.hypot(ball.vx, ball.vy), vn = ball.vx * nx + ball.vy * ny; if (vn <= 0) continue;
                        q.x = ball.x + nx * m; q.vx += nx * vn * 1.0 + R(-40, 40) * k; q.vy += ny * vn * 1.0; ball.vx -= nx * vn * .3; ball.vy -= ny * vn * .3;
                        if (!q.down) { q.down = true; q.dir = nx >= 0 ? 1 : -1; if (first < 0) { first = q.c; hitT = rollT; st.stop(q.c === ok ? 110 : 60); st.kick(0, -1, 14, .5); st.white = Math.max(st.white, .2); st.ring(q.x, q.y, q.c === ok ? GLD : '248,113,113', 200, 420, 8); } st.emit(q.x, q.y, 9, [WHITE, GLD], { sp: [120, 560], life: [.2, .5], size: [2, 4], kind: 1 }); st.sfx(sp > 700 * k ? 'strike' : 'hit'); buzz(12); }
                    }
                }
                for (let i = 0; i < pins.length; i++) {
                    const a = pins[i]; if (a.vx === 0 && a.vy === 0) continue; a.x += a.vx * s; a.y += a.vy * s;
                    for (let j = 0; j < pins.length; j++) { if (i === j) continue; const b = pins[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = pr * 2.1; if (d >= m || d === 0) continue; const nx = dx / d, ny = dy / d, rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (rel <= 0) continue; b.x = a.x + nx * m; a.vx -= nx * rel * .75; a.vy -= ny * rel * .75; b.vx += nx * rel * .8; b.vy += ny * rel * .8; if (!b.down && rel > 130 * k) { b.down = true; b.dir = nx >= 0 ? 1 : -1; st.emit(b.x, b.y, 5, [WHITE], { sp: [80, 380], life: [.2, .4], size: [2, 3.5], kind: 1 }); st.sfx('click'); st.kick(nx, ny, 3, .06); } }
                    const fr = Math.exp(-3.4 * s); a.vx *= fr; a.vy *= fr; if (Math.hypot(a.vx, a.vy) < 12 * k) a.vx = a.vy = 0;
                    if (a.x < L + pr) { a.x = L + pr; a.vx = Math.abs(a.vx) * .5; } if (a.x > Rr - pr) { a.x = Rr - pr; a.vx = -Math.abs(a.vx) * .5; }
                }
            }
            if (state === 'roll') { trail.push(ball.x, ball.y); if (trail.length > 36) trail.splice(0, 2); if ((hitT >= 0 && rollT - hitT > 1.25) || ball.y < -50 * k || ball.y > h + 60 * k || rollT > 6) settle(); }
        },
        draw() {
            const cx = st.cx, { w, h, k } = st; st.cover('/duel/flick/hall.webp', .35);
            const ln = st.img('/duel/flick/lane.webp'); if (ln) { cx.save(); cx.shadowColor = 'rgba(0,0,0,.8)'; cx.shadowBlur = 26 * k; cx.drawImage(ln, 0, 0, w, h); cx.restore(); } else { cx.fillStyle = '#c99a4a'; cx.fillRect(0, 0, w, h); }
            const sh = cx.createLinearGradient(0, 0, 0, h * .3); sh.addColorStop(0, 'rgba(10,8,30,.75)'); sh.addColorStop(1, 'rgba(10,8,30,0)'); cx.fillStyle = sh; cx.fillRect(0, 0, w, h * .3);
            if (st.fever.on) st.sprite('/duel/flick/circle.webp', w / 2, h * .45, w * 1.1, { rot: feverT * 1.2, add: true, al: .8 });
            for (let c = 0; c < 3; c++) { cx.globalCompositeOperation = 'lighter'; st.dot(cxOf(c), 118 * k, 62 * k, c === 0 ? '248,113,113' : c === 1 ? '96,165,250' : '192,132,252', .28); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; }
            const d = dirOf();
            if (d) { cx.lineCap = 'round'; cx.setLineDash([3, 12 * k]); cx.lineWidth = 5 * k; cx.strokeStyle = 'rgba(255,255,255,.9)'; cx.beginPath(); cx.moveTo(ball.x, ball.y); cx.lineTo(ball.x + d.ux * h, ball.y + d.uy * h); cx.stroke(); cx.setLineDash([]); gauge(st, ball.x, ball.y, d.pw, ball.r + 13 * k); }
            if (guard.on) { cx.globalAlpha = .4; cx.fillStyle = '#000'; cx.beginPath(); cx.ellipse(guard.x + 4 * k, guard.y + 8 * k, guard.r, guard.r * .8, 0, 0, 7); cx.fill(); cx.globalAlpha = 1; st.sprite('/duel/flick/shield.webp', guard.x, guard.y, guard.r * 2.7, { rot: st.t * 1.5 }); }
            const pim = st.img('/duel/flick/pin.webp'), S = 58 * k;
            const one = (q: Pin, al = 1) => { cx.globalAlpha = .35 * al; cx.fillStyle = '#000'; cx.beginPath(); cx.ellipse(q.x + 2 * k, q.y + 2 * k, pr * 1.1, pr * .55, 0, 0, 7); cx.fill(); cx.globalAlpha = al; if (pim) { cx.save(); cx.translate(q.x, q.y); cx.rotate(q.ang); cx.drawImage(pim, -S / 2, -S * .93, S, S); cx.restore(); } else { cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(q.x, q.y - pr, pr, 0, 7); cx.fill(); } cx.globalAlpha = 1; };
            for (const q of [...pins].sort((a, b) => a.y - b.y)) one(q, q.down ? clamp(1.5 - q.gone * .9, .35, 1) : 1);
            for (const q of show) if (q.gone < 1.2) one(q, clamp(1.2 - q.gone, 0, 1));
            if (state !== 'aim' && trail.length > 4) { cx.globalCompositeOperation = 'lighter'; for (let i = 0; i < trail.length; i += 2) st.dot(trail[i], trail[i + 1], ball.r * (.5 + i / trail.length), st.lamp > 0 ? st.lampColor() : GLD, .1 + .35 * i / trail.length); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; }
            if (ball.y > -40 * k) {
                cx.globalAlpha = .4; cx.fillStyle = '#000'; cx.beginPath(); cx.ellipse(ball.x + 4 * k, ball.y + 7 * k, ball.r, ball.r * .85, 0, 0, 7); cx.fill(); cx.globalAlpha = 1;
                if (st.lamp > 0 && !st.fever.on) { cx.globalCompositeOperation = 'lighter'; st.dot(ball.x, ball.y, ball.r * (2.7 + Math.sin(st.clock * .01) * .3), st.lampColor(), .8); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; }
                st.ball(p.team[0].img, ball.x, ball.y, ball.r, p.team[0].color, { rot: ball.rot, ring: state === 'aim' });
            }
            for (let c = 0; c < 3; c++) st.plate(labels[c], clamp(cxOf(c), 58 * k, w - 58 * k), 34 * k, (Rr - L) * .31, 0);
            if (state === 'roll' && !gutter && rollT < 1.2 && qi <= 2) st.label(tx('指を置いた側へ 曲がる', 'It curves toward your finger'), w / 2, h - 26 * k, 13 * k, '#fff', 'rgba(0,0,0,.8)', 'center', true, .25);
        },
    };
}
