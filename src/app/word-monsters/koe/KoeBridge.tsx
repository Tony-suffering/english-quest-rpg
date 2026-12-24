'use client';
/**
 * 第六夜の前の橋(5行)。第六夜は トワキの相棒コハクの影の話なのに、この入口から来た人は コハクを知らない。
 * 理由は文で言わず、すりへった札と 赤い耳だけを見せる。流し方は 物語の部品と同じ(Koe.tsx の Lines と CSS)。
 */
import { CSS, Lines } from '../../word-duel/quest/Koe';
import { INK, PALE } from './look';
import { addEn } from '../../word-duel/quest/koeEn';
import { BRIDGE } from './script';
import { EN } from './script-en';

/** 橋の行の英語を、語りの部品が引く表に足す(第六夜から開き直した人は KoeFirst を読んでいない) */
addEn(EN);

export default function KoeBridge({ onEnd }: { onEnd: () => void }) {
    return (
        <div data-koe-bridge className="ko-root" style={{ position: 'fixed', inset: 0, zIndex: 92, background: INK, color: PALE, overflow: 'hidden', animation: 'ko-in .8s both', userSelect: 'none', WebkitTapHighlightColor: 'transparent' }}>
            <style>{CSS}</style>
            <Lines list={BRIDGE} onEnd={onEnd} />
        </div>
    );
}
