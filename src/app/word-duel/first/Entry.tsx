'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import Rush from './Rush';

/** 1版め(First.tsx)は ?old の時だけ読む。前は どの人にも両方を読ませていて、最初の画面が出るまでが長かった */
const First = dynamic(() => import('./First'), { ssr: false });
export default function Entry() {
    const [old, setOld] = useState(false);
    useEffect(() => { setOld(/[?&]old\b/.test(window.location.search)); }, []);
    return old ? <First /> : <Rush />;
}
