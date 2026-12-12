'use client';
/**
 * 題の画面で、開いてすぐ1発撃てる(2026-12-12)。
 *
 * 題は絵と説明と「冒険をはじめる」だけで、押す前に何が起きるゲームか分からなかった。
 * 動画にしても最初の1秒に動く絵が無い(まだ外から遊びに来た人はいないので、足あとは根拠にしていない)。
 * だから題の中に英単語を1問置く。当てると前の相棒が後ろの伝説の子を撃つ。3問で終わり、つづきは旅。
 * 説明はしない。外しても弱く当たる(不正解の画面は出さない)。
 *
 * 絵は Quest.tsx の題にある2枚をそのまま使う: [data-tp="me"] が撃ち、[data-tp="foe"] が受ける。
 */
import { useEffect, useRef, useState } from 'react';
import { strike } from './Fx';

const GOLD = '#F6C85F';
type Q = { w: string; a: string; x: [string, string] };
/** 500〜600点の語。誤答は同じ品詞で、まぎらわしいものだけ */
const POOL: Q[] = [
    { w: 'deadline', a: '締め切り', x: ['給料', '予定表'] },
    { w: 'refund', a: '返金', x: ['領収書', '割引'] },
    { w: 'available', a: '空いている', x: ['便利な', '高価な'] },
    { w: 'attend', a: '出席する', x: ['添付する', '到着する'] },
    { w: 'purchase', a: '購入する', x: ['配達する', '取り消す'] },
    { w: 'confirm', a: '確認する', x: ['完了する', '比べる'] },
    { w: 'invoice', a: '請求書', x: ['在庫', '見積もり'] },
    { w: 'postpone', a: '延期する', x: ['提出する', '更新する'] },
];
const HIT = ['命中', '連撃', '会心'];
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export default function TitlePlay({ onStep }: { onStep: (step: string) => void }) {
    const [qs, setQs] = useState<{ q: Q; c: string[] }[]>([]);
    const [i, setI] = useState(0);
    const [picked, setPicked] = useState<string | null>(null);
    const [hits, setHits] = useState(0);
    const [dmg, setDmg] = useState(0);   // 伝説の子に入った傷。当たり 31、かすり 8
    const busy = useRef(false);
    // 並びは開いた端末で決める(サーバーの描画と食いちがわないように)
    useEffect(() => { setQs(shuffle(POOL).slice(0, 3).map(q => ({ q, c: shuffle([q.a, ...q.x]) }))); }, []);
    const done = qs.length > 0 && i >= qs.length;
    const hp = Math.max(6, 100 - dmg);

    const pick = (c: string) => {
        if (busy.current || done) return;
        busy.current = true;
        const ok = c === qs[i].q.a;
        if (i === 0) onStep('q_title_tap');
        setPicked(c);
        const me = document.querySelector('[data-tp="me"]'), foe = document.querySelector('[data-tp="foe"]');
        const n = ok ? hits : 0;
        strike(me, foe, 'fire', { power: ok ? Math.min(3, n + 1) : 1, text: ok ? HIT[Math.min(2, n)] : 'かすった', root: document.querySelector('[data-title-mons]') });
        if (ok) setHits(h => h + 1);
        setDmg(d => d + (ok ? 31 : 8));
        window.setTimeout(() => {
            setPicked(null); busy.current = false;
            setI(k => { if (k + 1 >= qs.length) onStep('q_title_3'); return k + 1; });
        }, ok ? 1050 : 1500);
    };

    if (!qs.length) return <div style={{ height: 132, marginTop: 12 }} />;
    const cur = qs[Math.min(i, qs.length - 1)];
    return (
        <div data-title-play style={{ width: '100%', marginTop: 12, padding: '10px 10px 12px', boxSizing: 'border-box', borderRadius: 16, background: 'rgba(7,5,12,.72)', border: `1px solid rgba(246,200,95,.55)`, boxShadow: '0 10px 30px rgba(0,0,0,.5)', animation: 'q-in .5s 1.2s both' }}>
            {/* 伝説の子の体力。3発では倒れない */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ flex: 1, height: 6, borderRadius: 99, background: 'rgba(255,255,255,.14)', overflow: 'hidden' }}>
                    <div style={{ width: `${hp}%`, height: '100%', borderRadius: 99, background: 'linear-gradient(90deg, #F97316, #F6C85F)', transition: 'width .5s .4s cubic-bezier(.2,.8,.2,1)' }} />
                </div>
                <div style={{ fontSize: 10, fontWeight: 900, letterSpacing: 1, color: '#E8D9A8' }}>{done ? `${hits} / ${qs.length} 命中` : `${i + 1} / ${qs.length}`}</div>
            </div>
            {done ? (
                <div style={{ padding: '14px 0 4px' }}>
                    <div style={{ fontSize: 17, fontWeight: 900, color: GOLD, letterSpacing: 1 }}>伝説の子は、まだ倒れない。</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#E8D9A8', marginTop: 4 }}>つづきは旅で。相棒が待ってる</div>
                </div>
            ) : (
                <>
                    <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: 2, color: '#E8D9A8', marginTop: 8 }}>意味を当てて、撃て</div>
                    <div key={cur.q.w} style={{ fontFamily: '"Arial Black", Arial, sans-serif', fontSize: 30, lineHeight: 1.15, color: '#FFF6C8', textShadow: '0 2px 0 #000, 0 0 14px rgba(246,200,95,.7)', animation: 'q-in .3s both' }}>{cur.q.w}</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginTop: 8 }}>
                        {cur.c.map(c => {
                            const right = c === cur.q.a, show = picked !== null;
                            return (
                                <button key={c} type="button" data-tp-choice={right ? '1' : '0'} onClick={() => pick(c)} style={{
                                    minHeight: 46, padding: '6px 2px', borderRadius: 12, cursor: 'pointer', fontFamily: 'inherit', fontSize: 14, fontWeight: 900,
                                    color: show && right ? '#2A1F08' : '#FFF6C8',
                                    background: show && right ? `linear-gradient(180deg, ${GOLD}, #B8941E)` : show && picked === c ? 'rgba(220,38,38,.35)' : 'rgba(255,255,255,.08)',
                                    border: `1.5px solid ${show && right ? '#FFF6C8' : 'rgba(246,200,95,.5)'}`,
                                    opacity: show && !right && picked !== c ? .45 : 1, transition: 'background .15s, opacity .15s',
                                }}>{c}</button>
                            );
                        })}
                    </div>
                </>
            )}
        </div>
    );
}
