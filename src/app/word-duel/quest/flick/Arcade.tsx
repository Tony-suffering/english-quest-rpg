'use client';
/** 別案3つ(玉突き・ボウリング・すべらせて止める)を canvas 1枚で動かす枠。中身は kit.ts と各案のファイル。 */
import { useEffect, useRef } from 'react';
import { Stage, type GameProps } from './kit';
import { pool } from './Pool';
import { pool2 } from './Pool2';
import { bowl } from './Bowl';
import { curl } from './Curl';

export type ArcadeKind = 'pool' | 'pool1' | 'bowl' | 'curl';
const MAKE = { pool: pool2, pool1: pool, bowl, curl };   // pool1 = 玉突きの1版め(見比べ用に残す)

export default function Arcade({ kind, debug, ...p }: GameProps & { kind: ArcadeKind; debug?: boolean }) {
    const cv = useRef<HTMLCanvasElement>(null), props = useRef(p); props.current = p;
    useEffect(() => {
        if (!cv.current) return;
        const st = new Stage(cv.current, n => props.current.sfx(n), r => props.current.onDone(r)), game = MAKE[kind](st, props.current);
        st.start(game);
        if (debug) (window as unknown as { __arc: unknown }).__arc = { st, game, fast: (n: number) => st.fast(n), bench: (n?: number) => st.bench(n), drag: (x0: number, y0: number, x1: number, y1: number) => { game.down?.(x0, y0); game.move?.(x1, y1); game.up?.(x1, y1); } };
        return () => st.destroy();
    }, [kind, debug]);
    return <canvas ref={cv} data-arcade={kind} style={{ position: 'fixed', inset: 0, width: '100vw', height: '100dvh', touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none', background: '#07060c', zIndex: 50 }} />;
}
