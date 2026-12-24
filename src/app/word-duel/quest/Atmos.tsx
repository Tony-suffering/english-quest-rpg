'use client';
/**
 * 野原の「空気」。地図の絵の上、札やボタンの下に重ねる(さわれない層)。2026-12-25 本人「この野原とかもほんとしょぼいから 全部なにかすごいことに」。
 * 絵も 歩く仕組みも変えない。足すのは 光と影と、手前と奥:
 *   時刻の色(その人の時計で 朝・昼・夕・夜)/ 木もれ日の筋 / 流れる雲の影 / 風に乗る花粉と葉、夜は蛍 /
 *   画面の手前を よぎる ぼけた枝葉(歩くと 地面より速く動く)/ ふちの暗がり
 * 重くしない: 動かすのは transform と opacity だけ、粒は canvas 1枚に 多くて 34。「動きを減らす」設定の端末では 色と暗がりだけ。
 */
import { useEffect, useMemo, useRef } from 'react';

type Part = 'dawn' | 'day' | 'dusk' | 'night';
const partOf = (h: number): Part => (h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 16 ? 'day' : h >= 16 && h < 19 ? 'dusk' : 'night');
/** 時刻ごとの色。grade = 絵に掛ける色(soft-light)、sky = 上から差す色(screen)、shade = 全体の暗さ(multiply)、ray = 光の筋の色 */
const LOOK: Record<Part, { grade: string; sky: string; shade: string; ray: string; rays: number; cloud: number; edge: number }> = {
    dawn: { grade: 'linear-gradient(180deg, rgba(255,214,170,.26), rgba(255,176,190,.12) 60%, rgba(120,150,220,.14))', sky: 'radial-gradient(120% 70% at 78% -10%, rgba(255,226,170,.2), transparent 62%)', shade: 'rgba(255,246,238,1)', ray: '255,232,180', rays: .5, cloud: .5, edge: .3 },
    day: { grade: 'linear-gradient(180deg, rgba(255,248,214,.16), rgba(255,255,255,0) 55%, rgba(40,110,90,.12))', sky: 'radial-gradient(120% 70% at 24% -12%, rgba(255,250,220,.14), transparent 60%)', shade: 'rgba(255,255,255,1)', ray: '255,248,214', rays: .4, cloud: .45, edge: .26 },
    dusk: { grade: 'linear-gradient(180deg, rgba(255,150,90,.3), rgba(255,120,120,.14) 55%, rgba(80,60,150,.24))', sky: 'radial-gradient(130% 75% at 12% -8%, rgba(255,170,90,.2), transparent 62%)', shade: 'rgba(255,232,214,1)', ray: '255,190,120', rays: .5, cloud: .4, edge: .34 },
    night: { grade: 'linear-gradient(180deg, rgba(60,90,200,.5), rgba(40,60,150,.42) 55%, rgba(20,30,90,.55))', sky: 'radial-gradient(110% 60% at 70% -14%, rgba(170,200,255,.3), transparent 60%)', shade: 'rgba(120,138,200,1)', ray: '180,205,255', rays: .45, cloud: .6, edge: .62 },
};

export default function Atmos({ vw, vh, camX, camY, top = 0, bottom = 0, inside = false }: {
    vw: number; vh: number; camX: number; camY: number; /** 上と下の札の高さ(その内側に 光を置く) */ top?: number; bottom?: number; /** 洞窟や うろの中: 空の光と雲は出さない */ inside?: boolean;
}) {
    // 確かめる時は ?sky=dawn|day|dusk|night で 時刻を選べる
    const part = useMemo<Part>(() => { try { const q = new URLSearchParams(window.location.search).get('sky'); if (q && q in LOOK) return q as Part; } catch { /* 読めなければ 時計で */ } return partOf(new Date().getHours()); }, []);
    const L = LOOK[part];
    const cv = useRef<HTMLCanvasElement>(null), cam = useRef({ x: camX, y: camY }); cam.current = { x: camX, y: camY };
    const calm = useMemo(() => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, []);

    // 粒: 昼は花粉と葉、夜は蛍。歩くと 地面より少し速く流れて、手前に在るように見える
    useEffect(() => {
        const c = cv.current; if (!c || calm) return;
        const g = c.getContext('2d'); if (!g) return;
        const dpr = Math.min(2, window.devicePixelRatio || 1); c.width = Math.round(vw * dpr); c.height = Math.round(vh * dpr);
        const night = part === 'night', N = inside ? 14 : night ? 26 : 34;
        const rnd = (a: number, b: number) => a + Math.random() * (b - a);
        const ps = Array.from({ length: N }, (_, i) => ({ x: rnd(0, vw), y: rnd(0, vh), z: rnd(.5, 1.6), vx: rnd(-6, 14), vy: rnd(-5, 7), ph: rnd(0, 6.28), leaf: !night && !inside && i % 6 === 0, r: rnd(.9, 2.2) }));
        let raf = 0, last = performance.now(), px = cam.current.x, py = cam.current.y, on = true;
        const vis = () => { on = !document.hidden; if (on) { last = performance.now(); raf = requestAnimationFrame(tick); } };
        const tick = (now: number) => {
            if (!on) return;
            const dt = Math.min(.05, (now - last) / 1000); last = now;
            const dx = cam.current.x - px, dy = cam.current.y - py; px = cam.current.x; py = cam.current.y;
            g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, vw, vh);
            for (const p of ps) {
                p.ph += dt * (night ? 1.6 : 1.1);
                p.x += (p.vx + Math.sin(p.ph) * 9) * dt * p.z - dx * p.z * 1.15; p.y += (p.vy + Math.cos(p.ph * .8) * 7) * dt * p.z - dy * p.z * 1.15;
                if (p.x < -12) p.x += vw + 24; else if (p.x > vw + 12) p.x -= vw + 24; if (p.y < -12) p.y += vh + 24; else if (p.y > vh + 12) p.y -= vh + 24;
                if (night || inside) {
                    const a = .25 + .75 * Math.max(0, Math.sin(p.ph * 1.7)); const R = p.r * 5 * p.z;
                    const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, R); gr.addColorStop(0, `rgba(214,255,150,${.85 * a})`); gr.addColorStop(.25, `rgba(190,255,120,${.35 * a})`); gr.addColorStop(1, 'rgba(190,255,120,0)');
                    g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, R, 0, 6.3); g.fill();
                } else if (p.leaf) {
                    g.save(); g.translate(p.x, p.y); g.rotate(p.ph * 1.3); g.fillStyle = `rgba(${part === 'dusk' ? '255,196,120' : '196,232,140'},${.75 * Math.min(1, p.z)})`; g.beginPath(); g.ellipse(0, 0, 4.2 * p.z, 1.9 * p.z, 0, 0, 6.3); g.fill(); g.restore();
                } else {
                    const a = (.35 + .4 * Math.sin(p.ph * 2)) * Math.min(1, p.z); g.fillStyle = `rgba(${L.ray},${Math.max(.08, a)})`; g.beginPath(); g.arc(p.x, p.y, p.r * p.z, 0, 6.3); g.fill();
                }
            }
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick); document.addEventListener('visibilitychange', vis);
        return () => { on = false; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', vis); };
    }, [vw, vh, part, inside, calm, L.ray]);

    // 手前の枝葉と 雲の影は、カメラの動きに 倍率を掛けて ずらす(手前は速く、雲は ゆっくり)
    const fx = -(camX * .35) % (vw * 1.4), fy = -(camY * .35) % (vh * 1.4), sx = -(camX * .08), sy = -(camY * .08);
    const lay: React.CSSProperties = { position: 'absolute', inset: 0, pointerEvents: 'none' };
    return (
        <div data-atmos={part} aria-hidden style={{ ...lay, overflow: 'hidden' /* z-index を付けない: 付けると この層が 別の重なりになって、色の掛け合わせが 下の地図に届かない */ }}>
            <style>{CSS}</style>
            {/* 雲の影(外だけ) */}
            {!inside && !calm && <div style={{ ...lay, transform: `translate(${sx}px, ${sy}px)`, mixBlendMode: 'multiply', opacity: L.cloud }}>
                <i className="at-cloud" style={{ left: '-30%', top: '8%', width: '95%', height: '34%', animationDuration: '46s' }} />
                <i className="at-cloud" style={{ left: '20%', top: '52%', width: '120%', height: '40%', animationDuration: '63s', animationDelay: '-24s' }} />
            </div>}
            {/* 全体の明るさと色 */}
            <div style={{ ...lay, background: L.shade, mixBlendMode: 'multiply' }} />
            <div style={{ ...lay, background: L.grade, mixBlendMode: 'soft-light' }} />
            {/* 空から差す光と 木もれ日の筋 */}
            {!inside && <div style={{ ...lay, top, bottom, background: L.sky, mixBlendMode: 'screen' }} />}
            {!inside && !calm && <div style={{ ...lay, top: top - 40, mixBlendMode: 'screen', opacity: L.rays }}>
                {[[-8, 17, 9, 0], [22, 11, 13, -4], [47, 21, 11, -7], [74, 13, 15, -2]].map(([l, w, d, dl], i) => <i key={i} className="at-ray" style={{ left: `${l}%`, width: `${w}%`, background: `linear-gradient(180deg, rgba(${L.ray},.5), rgba(${L.ray},.16) 55%, rgba(${L.ray},0))`, animationDuration: `${d}s`, animationDelay: `${dl}s` }} />)}
            </div>}
            {/* 粒 */}
            {!calm && <canvas ref={cv} style={{ ...lay, width: vw, height: vh, mixBlendMode: part === 'night' || inside ? 'screen' : 'normal' }} />}
            {/* 手前を よぎる ぼけた枝葉 */}
            {!inside && part === 'night' && <div style={{ ...lay, transform: `translate(${fx}px, ${fy}px)`, transition: 'transform .26s linear' }}>
                {[[-22, -6, 58, 26, 14], [78, 30, 52, 24, -22], [-26, 74, 60, 28, 28], [84, 108, 56, 26, -12], [30, 128, 64, 24, 8]].map(([l, t, w, h, r], i) => <i key={i} className="at-leaf" style={{ left: `${l}%`, top: `${t}%`, width: `${w}%`, height: `${h}%`, transform: `rotate(${r}deg)`, animationDelay: `${-i * 1.7}s` }} />)}
            </div>}
            {/* ふちの暗がり */}
            <div style={{ ...lay, background: `radial-gradient(120% 90% at 50% 46%, transparent 52%, rgba(6,14,10,${L.edge}) 100%)` }} />
        </div>
    );
}

const CSS = `
.at-cloud { position: absolute; border-radius: 50%; background: radial-gradient(closest-side, rgba(60,80,90,.3), rgba(60,80,90,.14) 55%, transparent); filter: blur(26px); animation: at-drift linear infinite; will-change: transform; }
@keyframes at-drift { from { transform: translateX(-70%); } to { transform: translateX(150%); } }
.at-ray { position: absolute; top: -10%; height: 92%; transform-origin: 50% 0; transform: skewX(-21deg); filter: blur(7px); animation: at-ray ease-in-out infinite; will-change: opacity; }
@keyframes at-ray { 0%, 100% { opacity: .12; } 50% { opacity: .62; } }
.at-leaf { position: absolute; border-radius: 62% 38% 55% 45% / 50% 60% 40% 50%; background: radial-gradient(closest-side, rgba(10,34,18,.86), rgba(12,40,20,.6) 60%, transparent); filter: blur(9px); animation: at-sway 7s ease-in-out infinite; }
@keyframes at-sway { 0%, 100% { margin-left: 0; } 50% { margin-left: 2.2%; } }
`;
