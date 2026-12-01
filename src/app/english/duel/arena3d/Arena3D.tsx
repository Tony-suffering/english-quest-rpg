'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/**
 * 3Dの対戦(試作)。three.js で、骨と動きの付いたモデル2体を向かい合わせて殴り合わせる。
 *   動き(モデルに入っている名前): Combat_Stance 構え / Run_02 走る / Punch_Combo 殴る / Hit_Reaction くらう / Knock_Down 倒れる / Victory_Cheer 勝ち
 *   1回の攻撃 = 走って近づく → 殴る → 相手がくらう(体力が切れたら倒れる)→ 走って戻る
 * 勝ち負けの計算は簡単な数字だけ(体力10、1回 2〜4)。本体のルールには、まだつないでいない。
 */
export type ArenaWord = { word: string; ja: string };
type Fighter = { root: THREE.Group; mixer: THREE.AnimationMixer; acts: Record<string, THREE.AnimationAction>; cur: string; home: number; dir: 1 | -1 };

const MODELS: Record<string, { file: string; name: string }> = {
    you: { file: '/duel/3d/you.glb', name: 'あなた' },
    gray: { file: '/duel/3d/gray.glb', name: 'グレイ' },
    ink: { file: '/duel/3d/ink.glb', name: 'インク' },
};
const HOME = 1.3;          // 立ち位置(中心からの距離 m)
const REACH = 0.95;        // 殴るときに相手の手前で止まる距離
const GOLD = '#F6C85F';
const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif';
const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

export default function Arena3D({ words }: { words: ArenaWord[] }) {
    const mount = useRef<HTMLDivElement>(null);
    const world = useRef<{ f: Fighter[]; busy: boolean; shake: number; zoom: number; alive: boolean; load: (side: 0 | 1, key: string) => Promise<void> } | null>(null);
    const [ready, setReady] = useState(false);
    const [err, setErr] = useState('');
    const [hp, setHp] = useState([10, 10]);
    const [foe, setFoe] = useState<'gray' | 'ink'>('gray');
    const [call, setCall] = useState<{ id: number; side: number; w: ArenaWord; dmg: number } | null>(null);
    const [ko, setKo] = useState<number | null>(null);
    const [auto, setAuto] = useState(true);
    const [fps, setFps] = useState(0);
    const live = useRef({ hp, auto, turn: 0, wi: 0, ko });
    live.current.hp = hp; live.current.auto = auto; live.current.ko = ko;

    useEffect(() => {
        const el = mount.current; if (!el) return;
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        el.appendChild(renderer.domElement);
        const scene = new THREE.Scene();
        scene.background = new THREE.Color('#0B0F24');
        // 奥に、街の絵(暗くして敷く)
        new THREE.TextureLoader().load('/duel/lp/hero.webp', t => { t.colorSpace = THREE.SRGBColorSpace; const sky = new THREE.Mesh(new THREE.PlaneGeometry(46, 30), new THREE.MeshBasicMaterial({ map: t, color: '#6B7399', fog: false })); sky.position.set(0, 9, -16); scene.add(sky); });
        scene.fog = new THREE.Fog('#0B0F24', 14, 34);
        const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
        scene.add(new THREE.HemisphereLight('#FFF6E0', '#2A3350', 1.5));
        const sun = new THREE.DirectionalLight('#FFFFFF', 2.2); sun.position.set(3, 6, 5); scene.add(sun);
        const rim = new THREE.DirectionalLight('#F6C85F', 1.1); rim.position.set(-4, 3, -4); scene.add(rim);
        // 床(盤の絵)と、金の縁
        const tex = new THREE.TextureLoader().load('/duel/art/board.webp'); tex.colorSpace = THREE.SRGBColorSpace;
        const floor = new THREE.Mesh(new THREE.CircleGeometry(5.2, 72), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }));
        floor.rotation.x = -Math.PI / 2; scene.add(floor);
        const ring = new THREE.Mesh(new THREE.RingGeometry(5.2, 5.38, 72), new THREE.MeshBasicMaterial({ color: GOLD }));
        ring.rotation.x = -Math.PI / 2; ring.position.y = 0.005; scene.add(ring);
        const shadowMat = new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.38 });

        const loader = new GLTFLoader();
        const f: Fighter[] = [];
        const w = { f, busy: false, shake: 0, zoom: 0, alive: true, load: async (_s: 0 | 1, _k: string) => { /* 下で入れる */ } };
        world.current = w;
        const play = (ft: Fighter, name: string, once = false, fade = 0.14) => {
            const next = ft.acts[name]; if (!next) return 0;
            const prev = ft.acts[ft.cur];
            next.reset(); next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity); next.clampWhenFinished = once;
            if (prev && prev !== next) next.crossFadeFrom(prev, fade, false);
            next.play(); ft.cur = name;
            return next.getClip().duration;
        };
        w.load = async (side, key) => {
            const g = await loader.loadAsync(MODELS[key].file);
            const old = f[side]; if (old) { scene.remove(old.root); old.mixer.stopAllAction(); }
            const root = new THREE.Group();
            root.add(g.scene);
            const blob = new THREE.Mesh(new THREE.CircleGeometry(0.55, 28), shadowMat); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.012; root.add(blob);
            const dir = (side === 0 ? 1 : -1) as 1 | -1;
            root.position.set(-dir * HOME, 0, 0);
            g.scene.rotation.y = dir * Math.PI / 2;   // モデルは手前(+Z)を向いている。相手のほうへ向ける
            scene.add(root);
            const mixer = new THREE.AnimationMixer(g.scene);
            const acts: Record<string, THREE.AnimationAction> = {};
            for (const clip of g.animations) {
                // 走る動きは、その場で足踏みにする(位置はこちらで動かす)。腰の骨の前後・左右の動きを消す
                if (clip.name === 'Run_02') for (const t of clip.tracks) if (/Hips\.position$|Root\.position$/i.test(t.name)) { const v = t.values; const x0 = v[0], z0 = v[2]; for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 2] = z0; } }
                acts[clip.name] = mixer.clipAction(clip);
            }
            const ft: Fighter = { root, mixer, acts, cur: '', home: -dir * HOME, dir };
            f[side] = ft; play(ft, 'Combat_Stance');
        };
        const moveTo = async (ft: Fighter, x: number, ms: number) => {
            const from = ft.root.position.x, t0 = performance.now();
            for (;;) { const k = Math.min(1, (performance.now() - t0) / ms); ft.root.position.x = from + (x - from) * k; if (k >= 1 || !w.alive) break; await sleep(16); }
        };
        /** side の側が殴る */
        const strike = async (side: 0 | 1) => {
            if (w.busy || !f[0] || !f[1] || live.current.ko !== null) return;
            w.busy = true;
            const a = f[side], d = f[1 - side];
            const word = words[live.current.wi++ % words.length], dmg = 2 + Math.floor(Math.random() * 3);
            setCall({ id: Date.now(), side, w: word, dmg });
            play(a, 'Run_02'); await moveTo(a, d.root.position.x - a.dir * REACH, 420);
            const dur = play(a, 'Punch_Combo', true);
            await sleep(Math.min(520, dur * 1000 * 0.38));
            const left = Math.max(0, live.current.hp[1 - side] - dmg);
            setHp(v => { const n = [...v]; n[1 - side] = left; return n; });
            w.shake = 1; w.zoom = 1;
            if (left > 0) {
                const hd = play(d, 'Hit_Reaction', true);
                await sleep(Math.max(500, dur * 1000 * 0.62));
                play(a, 'Run_02'); a.root.children[0].rotation.y = -a.dir * Math.PI / 2; await moveTo(a, a.home, 420); a.root.children[0].rotation.y = a.dir * Math.PI / 2;
                play(a, 'Combat_Stance'); await sleep(Math.max(0, hd * 1000 - dur * 1000 * 0.62 - 420)); play(d, 'Combat_Stance');
            } else {
                play(d, 'Knock_Down', true); setKo(1 - side);
                await sleep(Math.max(700, dur * 1000 * 0.62));
                play(a, 'Victory_Cheer');
                await sleep(3400);
                // もう一度、最初から
                for (const x of f) { x.root.position.x = x.home; play(x, 'Combat_Stance', false, 0.3); }
                setHp([10, 10]); setKo(null); live.current.ko = null;
            }
            setCall(null); w.busy = false;
        };
        (w as unknown as { strike: typeof strike }).strike = strike;

        const fit = () => { const W = el.clientWidth, H = el.clientHeight; renderer.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix(); };
        fit(); const ro = new ResizeObserver(fit); ro.observe(el);
        const clock = new THREE.Clock(); let frames = 0, acc = 0, ang = 0, raf = 0;
        const loop = () => {
            const dt = Math.min(0.05, clock.getDelta());
            for (const x of f) x?.mixer.update(dt);
            ang += dt * 0.25; w.shake = Math.max(0, w.shake - dt * 5); w.zoom = Math.max(0, w.zoom - dt * 2.4);
            const tall = cam.aspect < 1, dist = (tall ? 9.6 : 5.0) - w.zoom * (tall ? 1.3 : 0.7);
            cam.position.set(Math.sin(ang) * 0.9 + (Math.random() - 0.5) * w.shake * 0.25, (tall ? 2.4 : 1.55) + (Math.random() - 0.5) * w.shake * 0.2, dist);
            cam.lookAt(0, 0.95, 0);
            renderer.render(scene, cam);
            frames++; acc += dt; if (acc >= 1) { setFps(Math.round(frames / acc)); frames = 0; acc = 0; }
            raf = requestAnimationFrame(loop);
        };
        Promise.all([w.load(0, 'you'), w.load(1, 'gray')]).then(() => { setReady(true); loop(); }).catch(e => setErr(String(e).slice(0, 200)));
        return () => { w.alive = false; cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); el.removeChild(renderer.domElement); };
    }, [words]);

    // 自動で、交互に殴る
    useEffect(() => {
        if (!ready || !auto) return;
        const id = window.setInterval(() => { const w = world.current as unknown as { busy: boolean; strike: (s: 0 | 1) => void } | null; if (w && !w.busy && live.current.auto) w.strike((live.current.turn++ % 2) as 0 | 1); }, 700);
        return () => window.clearInterval(id);
    }, [ready, auto]);

    const hit = (side: 0 | 1) => (world.current as unknown as { strike: (s: 0 | 1) => void } | null)?.strike(side);
    const swap = async () => { const w = world.current; if (!w || w.busy) return; const k = foe === 'gray' ? 'ink' : 'gray'; w.busy = true; await w.load(1, k); w.busy = false; setFoe(k); setHp([10, 10]); };
    const bar = (side: 0 | 1, name: string) => (
        <div style={{ flex: 1, textAlign: side === 0 ? 'left' : 'right' }}>
            <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 15, color: '#FFF6C8', textShadow: '0 2px 6px #000' }}>{name}　<span data-hp={side} style={{ color: side === 0 ? '#6EE7B7' : '#FDA4AF' }}>{hp[side]}</span></div>
            <div style={{ height: 10, borderRadius: 5, background: 'rgba(255,255,255,.18)', overflow: 'hidden', marginTop: 4, direction: side === 0 ? 'ltr' : 'rtl' }}><div style={{ height: '100%', width: `${hp[side] * 10}%`, background: side === 0 ? 'linear-gradient(90deg, #10B981, #6EE7B7)' : 'linear-gradient(90deg, #E11D48, #FDA4AF)', transition: 'width .25s ease-out' }} /></div>
        </div>
    );
    const btn: React.CSSProperties = { border: `1.5px solid ${GOLD}`, background: 'rgba(0,0,0,.55)', color: '#FFF6C8', fontWeight: 800, fontSize: 14, borderRadius: 999, padding: '9px 16px', cursor: 'pointer' };

    return (
        <div data-arena3d={ready ? 'ready' : err ? 'error' : 'loading'} style={{ position: 'fixed', inset: 0, zIndex: 100000, background: '#0B0F24', color: '#fff', userSelect: 'none', overflow: 'hidden' }}>
            <div ref={mount} style={{ position: 'absolute', inset: 0 }} />
            <div style={{ position: 'absolute', left: 14, right: 14, top: 12, display: 'flex', gap: 18, alignItems: 'flex-start', pointerEvents: 'none' }}>
                {bar(0, MODELS.you.name)}{bar(1, MODELS[foe].name)}
            </div>
            {call && (
                <div key={call.id} data-call style={{ position: 'absolute', left: 0, right: 0, top: '15%', textAlign: 'center', pointerEvents: 'none', animation: 'a3-call .5s cubic-bezier(.2,.9,.3,1.2) both' }}>
                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 'clamp(34px, 9vw, 70px)', lineHeight: 1, color: call.side === 0 ? '#FFF6C8' : '#FECDD3', textShadow: '0 4px 14px #000, 0 0 26px rgba(246,200,95,.6)' }}>{call.w.word}</div>
                    <div style={{ marginTop: 6, fontWeight: 800, fontSize: 'clamp(15px, 3.6vw, 24px)', textShadow: '0 2px 8px #000' }}>{call.w.ja}　<span style={{ color: '#FF6B81' }}>-{call.dmg}</span></div>
                </div>
            )}
            {ko !== null && <div data-ko={ko} style={{ position: 'absolute', left: 0, right: 0, top: '38%', textAlign: 'center', pointerEvents: 'none', fontFamily: serif, fontWeight: 900, fontSize: 'clamp(40px, 12vw, 96px)', letterSpacing: 6, color: GOLD, textShadow: '0 6px 18px #000', animation: 'a3-call .6s ease both' }}>{ko === 1 ? 'WIN' : 'LOSE'}</div>}
            {!ready && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: err ? '#FDA4AF' : 'rgba(255,255,255,.8)', fontSize: 15 }}>{err || '3Dモデルを読み込んでいる…'}</div>}
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 14, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, padding: '0 10px' }}>
                <button data-act="a3-hit" onClick={() => hit(0)} style={{ ...btn, border: 'none', background: 'linear-gradient(180deg, #FFF6C8, #F6C85F)', color: '#2A1F08', fontWeight: 900 }}>殴る</button>
                <button data-act="a3-auto" onClick={() => setAuto(v => !v)} style={btn}>{auto ? '自動を止める' : '自動で戦う'}</button>
                <button data-act="a3-swap" onClick={swap} style={btn}>相手を替える</button>
                <a href="/english/duel" style={{ ...btn, border: '1.5px solid rgba(255,255,255,.4)', color: 'rgba(255,255,255,.8)', textDecoration: 'none' }}>ゲームへ</a>
            </div>
            <div data-fps={fps} style={{ position: 'absolute', left: 10, bottom: 62, fontSize: 11, color: 'rgba(255,255,255,.55)' }}>3Dの対戦(試作)　毎秒 {fps} コマ</div>
            <style>{'@keyframes a3-call { 0% { transform: scale(.5); opacity: 0 } 60% { transform: scale(1.08); opacity: 1 } 100% { transform: scale(1); opacity: 1 } }'}</style>
        </div>
    );
}
