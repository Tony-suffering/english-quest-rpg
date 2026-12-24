'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import Rush from './Rush';

/** 1版め(First.tsx)は ?old の時だけ読む。前は どの人にも両方を読ませていて、最初の画面が出るまでが長かった */
const First = dynamic(() => import('./First'), { ssr: false });
export default function Entry() {
    const [old, setOld] = useState(false);
    /** 端末で分ける: マウスで使う横長の画面(PC)は 横向きの並べ方(Rush の yoko)。スマホとタブレットの縦は 今までどおり。?tate で PC でも縦の並べ方 */
    const [pc, setPc] = useState(false);
    useEffect(() => {
        const see = () => setPc(!/[?&]tate\b/.test(window.location.search) && window.matchMedia('(hover: hover) and (pointer: fine)').matches && window.innerWidth >= 900 && window.innerWidth > window.innerHeight * 1.15);
        see(); window.addEventListener('resize', see); return () => window.removeEventListener('resize', see);
    }, []);
    useEffect(() => { setOld(/[?&]old\b/.test(window.location.search)); }, []);
    return old ? <First /> : <Rush yoko={pc ? 'pc' : undefined} />;
}
