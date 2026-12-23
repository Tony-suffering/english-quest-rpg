'use client';

import { useEffect, useRef } from 'react';

/**
 * 最初の画面の紙(2026-12-23 本人「降ってくる白いエフェクトがテキトーすぎる。しょぼい」)。
 * 四角が まっすぐ落ちるのをやめた。言葉の書かれた紙が、渦を巻いて 空の一点へ吸い上げられていく。
 * 奥の紙は小さく薄く遅い。手前の紙は大きく、裏返るたびに 面の明るさが変わり、英語が読める。
 */
const WORDS = ['deliver', 'repair', 'resume', 'apologize', 'approve', 'attend', 'confirm', 'schedule', 'invoice', 'available', 'require', 'increase', 'purchase', 'policy', 'submit', 'revenue'];
type P = { x: number; y: number; z: number; r: number; vr: number; f: number; vf: number; a: number; w: string };

export default function Papers() {
    const ref = useRef<HTMLCanvasElement | null>(null);
    useEffect(() => {
        const c = ref.current, g = c?.getContext('2d'); if (!c || !g) return;
        let W = 0, H = 0, raf = 0, last = performance.now(), n = 0;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const size = () => { W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; };
        size(); window.addEventListener('resize', size);
        const make = (first: boolean): P => {
            const z = Math.random() ** 1.7, side = Math.random();
            return { x: side < .7 ? Math.random() * W : side < .85 ? -30 : W + 30, y: first ? Math.random() * H : side < .7 ? H + 40 : H * (.3 + Math.random() * .7), z, r: Math.random() * 6.3, vr: (Math.random() - .5) * 1.6, f: Math.random() * 6.3, vf: 1.2 + Math.random() * 2.6, a: 0, w: z > .62 && n++ % 2 === 0 ? WORDS[Math.floor(Math.random() * WORDS.length)] : '' };
        };
        const ps: P[] = Array.from({ length: Math.round(Math.min(64, 24 + W * H / 26000)) }, () => make(true)).sort((a, b) => a.z - b.z);
        const draw = (t: number) => {
            raf = requestAnimationFrame(draw); const dt = Math.min(.05, (t - last) / 1000); last = t;
            g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
            const tx = W * .5, ty = -H * .06;
            for (let i = 0; i < ps.length; i++) {
                const p = ps[i], dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1, near = Math.max(0, 1 - d / (H * .5));
                const sp = (26 + 74 * p.z) * (1 + near * 2.4), sw = (34 + 60 * p.z) * (.5 + near);
                // 一点へ引かれながら、そのまわりを回る
                p.x += (dx / d * sp + -dy / d * sw + Math.sin(t / 900 + i) * 12) * dt; p.y += (dy / d * sp + dx / d * sw * .55) * dt;
                p.r += p.vr * dt * (1 + near * 3); p.f += p.vf * dt; p.a = Math.min(1, p.a + dt * 1.4);
                if (d < 34 || p.y < -60) { ps[i] = make(false); ps[i].z = p.z; continue; }
                const s = (11 + 60 * p.z * p.z) * (1 - near * .72), flip = Math.cos(p.f), front = flip > 0, al = p.a * (.3 + .7 * p.z) * (1 - near * .35);
                g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, Math.max(.06, Math.abs(flip)));
                g.globalAlpha = al; if (p.z > .5) { g.shadowColor = 'rgba(255,236,170,.55)'; g.shadowBlur = 14 * p.z; }
                const gr = g.createLinearGradient(-s / 2, -s * .68, s / 2, s * .68);
                if (front) { gr.addColorStop(0, '#FFFEF8'); gr.addColorStop(1, '#E9E2D2'); } else { gr.addColorStop(0, '#B8B0C4'); gr.addColorStop(1, '#8F889E'); }
                g.fillStyle = gr; g.beginPath(); g.moveTo(-s / 2, -s * .68); g.lineTo(s / 2 - s * .16, -s * .68); g.lineTo(s / 2, -s * .52); g.lineTo(s / 2, s * .68); g.lineTo(-s / 2, s * .68); g.closePath(); g.fill(); g.shadowBlur = 0;
                if (front && s > 15) {
                    // 角の折れと、書かれた字
                    g.fillStyle = 'rgba(120,108,90,.28)'; g.beginPath(); g.moveTo(s / 2 - s * .16, -s * .68); g.lineTo(s / 2 - s * .16, -s * .52); g.lineTo(s / 2, -s * .52); g.closePath(); g.fill();
                    if (p.w && s > 30) { g.fillStyle = 'rgba(52,40,26,.86)'; g.font = `700 ${Math.min(s * .2, s * 1.5 / p.w.length)}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.w, 0, -s * .08); g.fillStyle = 'rgba(52,40,26,.2)'; g.fillRect(-s * .3, s * .14, s * .6, 1.2); g.fillRect(-s * .3, s * .28, s * .42, 1.2); }
                    else { g.fillStyle = 'rgba(60,50,40,.24)'; for (let k = 0; k < 4; k++) g.fillRect(-s * .32, -s * .36 + k * s * .2, s * (k === 3 ? .36 : .64), Math.max(1, s * .035)); }
                }
                g.restore();
            }
        };
        raf = requestAnimationFrame(draw);
        return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', size); };
    }, []);
    return <canvas ref={ref} aria-hidden data-rush-papers style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />;
}
