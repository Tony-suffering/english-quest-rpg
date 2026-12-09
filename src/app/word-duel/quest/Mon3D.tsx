'use client';

import { useEffect, useRef } from 'react';

/**
 * 戦いの山場の3D(2026-12-09 本人「バトルの核とかどこかで3D演出とかできるよね？せっかくこないだ作ったじゃん？アカウント」)
 * 大技・言葉の技を撃つ瞬間だけ、その子の本物の3Dモデル(Meshy で作った GLB)が画面の前へ回り込んで飛び出す。
 * モンスターは人型でないので骨は無い。動きはここで付ける: 奥から回転して迫る → 溜め → 前へ踏み込む → 光って消える。
 * three.js は撃つ時にだけ読み込む(最初の表示を重くしない)。読めなければ何も出さずに onDone(戦いは止めない)。
 */
// 最初の相棒3系統(進化後も)。足したら scripts/duel-mon-3d.mjs で作ってここへ
export const MON3D = new Set(['m001', 'm002', 'm003', 'm004', 'm005', 'm006', 'm007', 'm008', 'm009']);
export const mon3dSrc = (id: string) => (MON3D.has(id) ? `/duel/3d/mon/${id}.glb` : null);

const T = 1650;   // 見せる長さ(ms)

/** three.js と模型は戦いが始まった時に先読みする(撃った瞬間に 2〜3MB を読むと間に合わない) */
type Loaded = { THREE: typeof import('three'); scene: import('three').Object3D };
const cache = new Map<string, Promise<Loaded>>();
export const preload3d = (src: string) => {
    if (!cache.has(src)) cache.set(src, (async () => {
        const THREE = await import('three');
        const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
        const g = await new GLTFLoader().loadAsync(src);
        return { THREE, scene: g.scene };
    })().catch(e => { cache.delete(src); throw e; }));
    return cache.get(src)!;
};

export default function Mon3D({ src, color, name, move, onDone }: { src: string; color: string; name: string; move: string; onDone: () => void }) {
    const box = useRef<HTMLDivElement>(null);
    const done = useRef(onDone); done.current = onDone;
    useEffect(() => {
        let alive = true, raf = 0, cleanup: (() => void) | null = null;
        const fail = window.setTimeout(() => { if (alive) done.current(); }, 2500);   // 先読みが済んでいなければ待たない(戦いを止めない)
        (async () => {
            try {
                const { THREE, scene: base } = await preload3d(src);
                const el = box.current; if (!el || !alive) return;
                const w = el.clientWidth, h = el.clientHeight;
                const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
                r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.setSize(w, h);
                r.outputColorSpace = THREE.SRGBColorSpace;
                el.appendChild(r.domElement);
                const scene = new THREE.Scene();
                const cam = new THREE.PerspectiveCamera(32, w / h, .05, 50);
                const camZ = w / h < .8 ? 5.6 : 4.2;   // 縦長の画面は少し引く(踏み込みで横がはみ出さない)
                cam.position.set(0, .15, camZ);
                scene.add(new THREE.HemisphereLight(0xfff6dd, 0x221100, 1.6));
                const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(2, 3, 4); scene.add(key);
                const rim = new THREE.PointLight(new THREE.Color(color), 30, 10); rim.position.set(-1.6, 1, -1.2); scene.add(rim);
                const rim2 = new THREE.PointLight(new THREE.Color(color), 18, 10); rim2.position.set(1.8, -.4, -1); scene.add(rim2);
                if (!alive) { r.dispose(); return; }
                const m = base.clone(true);
                // 大きさをそろえる: 高さ 1.6 にして、足もとを中心へ
                const b = new THREE.Box3().setFromObject(m), sz = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
                const s = 1.6 / Math.max(sz.x, sz.y, sz.z);
                m.scale.setScalar(s); m.position.set(-c.x * s, -c.y * s, -c.z * s);
                const pivot = new THREE.Group(); pivot.add(m); scene.add(pivot);
                // 足もとの光の輪
                const ring = new THREE.Mesh(new THREE.RingGeometry(.5, .72, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: 0, side: THREE.DoubleSide }));
                ring.rotation.x = -Math.PI / 2; ring.position.y = -.82; scene.add(ring);
                window.clearTimeout(fail);
                const t0 = performance.now();
                const ease = (x: number) => 1 - Math.pow(1 - x, 3);
                const tick = () => {
                    if (!alive) return;
                    const t = (performance.now() - t0) / T;
                    if (t >= 1) { done.current(); return; }
                    // 0〜.35: 奥から回りながら迫る / .35〜.7: 溜めて揺れる / .7〜1: 前へ踏み込んで大きくなる
                    const a = ease(Math.min(1, t / .35));
                    pivot.position.z = -6 + 6 * a;
                    pivot.rotation.y = (1 - a) * Math.PI * 2.4 + Math.sin(t * 9) * .12;
                    const lunge = t > .7 ? ease((t - .7) / .3) : 0;
                    pivot.position.z += lunge * 1.9;
                    pivot.position.y = t > .35 && t < .7 ? Math.sin((t - .35) / .35 * Math.PI) * .12 : 0;
                    pivot.rotation.x = -lunge * .25;
                    ring.material.opacity = Math.min(.5, a) * (1 - lunge);
                    ring.scale.setScalar(1 + (t > .35 ? (t - .35) * 1.4 : 0));
                    rim.intensity = 30 + Math.sin(t * 30) * 10 + lunge * 60;
                    cam.position.x = Math.sin(t * 2.2) * .35;
                    cam.lookAt(0, 0, 0);
                    r.render(scene, cam);
                    raf = requestAnimationFrame(tick);
                };
                tick();
                cleanup = () => { cancelAnimationFrame(raf); r.dispose(); r.domElement.remove(); };
            } catch { if (alive) { window.clearTimeout(fail); done.current(); } }
        })();
        return () => { alive = false; window.clearTimeout(fail); cancelAnimationFrame(raf); cleanup?.(); };
    }, [src, color]);
    return (
        <div data-mon3d style={{ position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none', overflow: 'hidden', animation: `m3d-bg ${T}ms both` }}>
            <style>{`
@keyframes m3d-bg { 0% { background: rgba(0,0,0,0) } 12% { background: radial-gradient(circle at 50% 55%, ${color}55, rgba(6,4,2,.88) 70%) } 85% { background: radial-gradient(circle at 50% 55%, ${color}66, rgba(6,4,2,.85) 70%) } 100% { background: rgba(255,248,226,.9) } }
@keyframes m3d-name { 0% { opacity: 0; transform: translateX(-40px) skewX(-12deg) } 20%, 80% { opacity: 1; transform: none } 100% { opacity: 0 } }
`}</style>
            <div ref={box} style={{ position: 'absolute', inset: 0 }} />
            <div style={{ position: 'absolute', left: 0, right: 0, top: '9%', textAlign: 'center', animation: `m3d-name ${T}ms both`, textShadow: `0 0 18px ${color}, 0 2px 0 #000` }}>
                <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 3, color: '#FFF6C8' }}>{name}</div>
                <div style={{ fontFamily: 'Georgia, "Yu Mincho", serif', fontWeight: 900, fontSize: 'min(34px, 8vw)', letterSpacing: 2, color: '#FFF8E2' }}>{move}</div>
            </div>
        </div>
    );
}
