'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/**
 * 3Dのフィギュア。キャラの3Dモデル(public/duel/3d/<名前>.glb)を1体、台の上に立たせる。指で回して眺められる。
 * 本人(2026-12-01)「(3Dで戦わせるのは)商品レベルにはなかなかならない。でもあきらめない。使い道があるはず」。
 * 3D は、止まっているか、一瞬だけ動くときにきれいに見える。長く殴り合わせると粗が出る。だから、眺める像と、勝った瞬間の決めポーズに使う。
 *   file  モデルの場所      pose  流しておく動き(モデルに入っている名前)      once  最初に1回だけ流す動き(終わったら pose に戻る)
 *   spin  ゆっくり回す      drag  指で回せる      zoom  寄り具合(大きいほど近い)      children  読み込みが終わるまで見せておく物
 * 背景は透けている(後ろの画面がそのまま見える)。
 */
export const FIGURES: Record<string, { file: string; thumb: string; name: [string, string] }> = {
    you: { file: '/duel/3d/you.glb', thumb: '/duel/3d/thumb-you.webp', name: ['あなた', 'You'] },
    gray: { file: '/duel/3d/gray.glb', thumb: '/duel/3d/thumb-gray.webp', name: ['グレイ', 'Gray'] },
    ink: { file: '/duel/3d/ink.glb', thumb: '/duel/3d/thumb-ink.webp', name: ['インク', 'Ink'] },
};

export default function Figure({ file, pose = 'Combat_Stance', once, spin = true, drag = true, stand = true, zoom = 1, children, style }: { file: string; pose?: string; once?: string; spin?: boolean; drag?: boolean; stand?: boolean; zoom?: number; children?: ReactNode; style?: React.CSSProperties }) {
    const mount = useRef<HTMLDivElement>(null);
    const [ready, setReady] = useState(false);
    const want = useRef({ pose, once, spin });
    want.current = { pose, once, spin };
    const api = useRef<{ play: (name: string, one?: boolean) => void } | null>(null);

    useEffect(() => {
        const el = mount.current; if (!el) return;
        let alive = true, raf = 0;
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.setClearColor(0x000000, 0);
        el.appendChild(renderer.domElement);
        renderer.domElement.style.touchAction = 'none';
        const scene = new THREE.Scene();
        const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
        scene.add(new THREE.HemisphereLight('#FFFFFF', '#5A5470', 2.1));
        const key = new THREE.DirectionalLight('#FFFFFF', 2.4); key.position.set(2.5, 4, 5); scene.add(key);
        const rim = new THREE.DirectionalLight('#F6C85F', 1.4); rim.position.set(-3, 2.5, -4); scene.add(rim);
        const turn = new THREE.Group(); scene.add(turn);
        if (stand) {
            const base = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.8, 0.09, 48), new THREE.MeshStandardMaterial({ color: '#C9A227', metalness: 0.75, roughness: 0.32 }));
            base.position.y = -0.045; turn.add(base);
            const top = new THREE.Mesh(new THREE.CircleGeometry(0.66, 48), new THREE.MeshStandardMaterial({ color: '#2A2110', roughness: 0.8 }));
            top.rotation.x = -Math.PI / 2; top.position.y = 0.002; turn.add(top);
        }
        let mixer: THREE.AnimationMixer | null = null;
        const acts: Record<string, THREE.AnimationAction> = {};
        let cur = '';
        const play = (name: string, one = false) => {
            const next = acts[name]; if (!next) return;
            const prev = acts[cur];
            next.reset(); next.setLoop(one ? THREE.LoopOnce : THREE.LoopRepeat, one ? 1 : Infinity); next.clampWhenFinished = one;
            if (prev && prev !== next) next.crossFadeFrom(prev, 0.2, false);
            next.play(); cur = name;
        };
        api.current = { play };
        new GLTFLoader().loadAsync(file).then(g => {
            if (!alive) return;
            turn.add(g.scene);
            mixer = new THREE.AnimationMixer(g.scene);
            for (const clip of g.animations) {
                // その場で動かす(腰の骨の前後・左右の動きを消す。走る・吹き飛ぶで台から落ちないように)
                for (const t of clip.tracks) if (/Hips\.position$|Root\.position$/i.test(t.name)) { const v = t.values, x0 = v[0], z0 = v[2]; for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 2] = z0; } }
                acts[clip.name] = mixer.clipAction(clip);
            }
            mixer.addEventListener('finished', () => play(want.current.pose));
            if (want.current.once && acts[want.current.once]) play(want.current.once, true); else play(want.current.pose);
            setReady(true);
        }).catch(() => { /* 読めなければ、children のまま */ });

        // 指で回す
        let down = false, lastX = 0, vel = 0, idle = 0;
        const onDown = (e: PointerEvent) => { if (!drag) return; down = true; lastX = e.clientX; vel = 0; idle = 0; renderer.domElement.setPointerCapture(e.pointerId); };
        const onMove = (e: PointerEvent) => { if (!down) return; const dx = e.clientX - lastX; lastX = e.clientX; turn.rotation.y += dx * 0.012; vel = dx * 0.012; };
        const onUp = () => { down = false; };
        renderer.domElement.addEventListener('pointerdown', onDown); renderer.domElement.addEventListener('pointermove', onMove);
        renderer.domElement.addEventListener('pointerup', onUp); renderer.domElement.addEventListener('pointercancel', onUp);

        const fit = () => { const W = el.clientWidth || 200, H = el.clientHeight || 260; renderer.setSize(W, H); cam.aspect = W / H; const d = Math.max(5.0, 3.0 / Math.max(0.35, cam.aspect)) / zoom; cam.position.set(0, 1.3, d); cam.lookAt(0, 0.86, 0); cam.updateProjectionMatrix(); };
        fit(); const ro = new ResizeObserver(fit); ro.observe(el);
        const clock = new THREE.Clock();
        const loop = () => {
            const dt = Math.min(0.05, clock.getDelta());
            mixer?.update(dt);
            if (!down) { idle += dt; turn.rotation.y += vel; vel *= 0.92; if (want.current.spin && idle > 1.2) turn.rotation.y += dt * 0.5; }
            renderer.render(scene, cam);
            raf = requestAnimationFrame(loop);
        };
        loop();
        return () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); api.current = null; mixer?.stopAllAction(); renderer.dispose(); if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement); };
    }, [file, drag, stand, zoom]);

    // 流す動きが変わったら、切り替える
    useEffect(() => { if (ready) api.current?.play(pose); }, [pose, ready]);

    return (
        <div data-figure={ready ? 'ready' : 'loading'} style={{ position: 'relative', ...style }}>
            <div ref={mount} style={{ position: 'absolute', inset: 0, opacity: ready ? 1 : 0, transition: 'opacity .35s ease', cursor: drag ? 'grab' : 'default' }} />
            {!ready && children}
        </div>
    );
}
