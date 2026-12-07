'use client';

import { useState } from 'react';
import { track, isOwner, type Area } from '@/lib/duel-track';

/**
 * 遊んだ人から、ひとこと感想をもらう。送った文は管理画面 /word-duel/admin に、その人の足あとと並んで出る。
 * 名前もメールも聞かない。押す札(よかった・むずかしい…)だけでも送れる。
 */
const CHIPS = ['おもしろい', 'むずかしい', 'やさしすぎる', 'わかりにくい', 'もっと遊びたい', 'あきた', '動きが重い'];

export function FeedbackPanel({ area, onClose }: { area: Area; onClose?: () => void }) {
    const [text, setText] = useState('');
    const [tags, setTags] = useState<string[]>([]);
    const [st, setSt] = useState<'edit' | 'sending' | 'done' | 'owner' | 'fail'>('edit');
    const send = async () => {
        const note = [tags.length ? `[${tags.join(' / ')}]` : '', text.trim()].filter(Boolean).join(' ');
        if (!note) return;
        if (isOwner()) { setSt('owner'); return; }
        setSt('sending');
        const ok = await track(area, 'feedback', note);
        setSt(ok ? 'done' : 'fail');
    };
    const box: React.CSSProperties = { width: '100%', maxWidth: 420, background: '#FFFDF7', color: '#292524', borderRadius: 18, padding: '18px 18px 16px', boxShadow: '0 20px 60px rgba(0,0,0,.45)', border: '1px solid #E7D9A8', fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif' };
    return (
        <div style={box} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 3, color: '#B8941E' }}>FEEDBACK</div>
            <div style={{ fontSize: 19, fontWeight: 900, margin: '2px 0 4px' }}>ひとこと感想</div>
            {st === 'done' ? (
                <>
                    <p style={{ fontSize: 14, lineHeight: 1.8, margin: '8px 0 14px' }}>届きました。ありがとう。<br />ぜんぶ作った本人が読みます。</p>
                    {onClose && <button onClick={onClose} style={btn(true)}>閉じる</button>}
                </>
            ) : (
                <>
                    <p style={{ fontSize: 12.5, color: '#78716c', margin: '0 0 10px', lineHeight: 1.6 }}>名前もメールもいりません。作った本人がぜんぶ読みます。</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                        {CHIPS.map(c => {
                            const on = tags.includes(c);
                            return <button key={c} data-chip={c} onClick={() => setTags(t => on ? t.filter(x => x !== c) : [...t, c])} style={{ padding: '6px 11px', borderRadius: 99, border: `1px solid ${on ? '#B8941E' : '#E7E5E4'}`, background: on ? '#FEF3C7' : '#fff', color: '#44403c', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>{c}</button>;
                        })}
                    </div>
                    <textarea data-feedback-text value={text} onChange={e => setText(e.target.value.slice(0, 500))} rows={4} placeholder="どこが楽しかった、どこで止まった、なんでも" style={{ width: '100%', boxSizing: 'border-box', borderRadius: 12, border: '1px solid #E7E5E4', padding: '10px 12px', fontSize: 15, lineHeight: 1.6, fontFamily: 'inherit', resize: 'vertical', background: '#fff', color: '#292524' }} />
                    <div style={{ fontSize: 11, color: '#a8a29e', textAlign: 'right', margin: '2px 0 10px' }}>{text.length} / 500</div>
                    {st === 'owner' && <p style={{ fontSize: 12.5, color: '#B45309', margin: '0 0 10px' }}>この端末は作者の端末(管理画面を開いた端末)なので、送っていません。</p>}
                    {st === 'fail' && <p style={{ fontSize: 12.5, color: '#B91C1C', margin: '0 0 10px' }}>送れませんでした。少し待ってもう一度。</p>}
                    <div style={{ display: 'flex', gap: 8 }}>
                        {onClose && <button onClick={onClose} style={btn(false)}>やめる</button>}
                        <button data-feedback-send onClick={send} disabled={st === 'sending' || (!text.trim() && !tags.length)} style={{ ...btn(true), opacity: !text.trim() && !tags.length ? .45 : 1 }}>{st === 'sending' ? '送っています' : '送る'}</button>
                    </div>
                </>
            )}
        </div>
    );
}

const btn = (main: boolean): React.CSSProperties => ({ flex: 1, padding: '12px 0', borderRadius: 12, border: main ? 'none' : '1px solid #D6D3D1', background: main ? 'linear-gradient(180deg, #F6C85F, #B8941E)' : '#fff', color: main ? '#2A1F08' : '#44403c', fontWeight: 900, fontSize: 15, cursor: 'pointer', fontFamily: 'inherit' });

/** 押すと感想の窓が開くボタン(画面の中に置く) */
export function FeedbackButton({ area, label = 'ひとこと感想を送る', style }: { area: Area; label?: string; style?: React.CSSProperties }) {
    const [open, setOpen] = useState(false);
    return (
        <>
            <button data-feedback onClick={() => { setOpen(true); track(area, 'feedback_open'); }} style={{ display: 'block', width: '100%', padding: '10px 0', borderRadius: 12, border: '1px dashed rgba(246,200,95,.7)', background: 'rgba(11,9,7,.6)', color: '#F6C85F', fontWeight: 800, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', ...style }}>{label}</button>
            {open && (
                <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(8,6,2,.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
                    <FeedbackPanel area={area} onClose={() => setOpen(false)} />
                </div>
            )}
        </>
    );
}
