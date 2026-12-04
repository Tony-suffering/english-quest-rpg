'use client';

/**
 * 自分のカード(/english/cards)の本体
 *
 * 上: 自分の英語をまとめて入れる所、控えの保存と戻し
 * 下: 生徒ページと同じフル機能のカード画面(students/[slug]/eigo/TrainingClient)
 *
 * /api/* は local-api が受けて、この端末の localStorage(tl_*)に保存する。
 * 作者の D1 にはつながない。合言葉も登録もない。
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PhrasesPage, { type TrainingInitialData } from '../students/[slug]/eigo/TrainingClient';
import { installLocalApi } from '@/lib/local-api';
import {
    SAMPLE_LINES, addPhrases, buildBackup, inspectBackup, parseLines, readPhrases, restoreBackup, todayStr,
} from './cards-io';

const GOLD = '#D4AF37';
const DEEPGOLD = '#9A7B16';
const INK = '#1C1917';
const BODY = '#44403C';
const SUB = '#78716C';
const FAINT = '#A8A29E';
const LINE = '#E7E5E4';

function readRetired(): Record<string, boolean> {
    try {
        const m = JSON.parse(localStorage.getItem('tl_mastery') || '{}') as Record<string, { retired?: boolean }>;
        const out: Record<string, boolean> = {};
        for (const [id, v] of Object.entries(m)) if (v?.retired) out[id] = true;
        return out;
    } catch {
        return {};
    }
}

const btn = (primary: boolean, disabled = false): React.CSSProperties => ({
    background: primary ? (disabled ? '#E7E5E4' : GOLD) : '#FAFAF9',
    color: primary ? (disabled ? FAINT : '#fff') : SUB,
    border: `1px solid ${primary ? (disabled ? LINE : GOLD) : LINE}`,
    borderRadius: 10,
    padding: '8px 16px',
    fontSize: 12.5,
    fontWeight: 800,
    letterSpacing: '0.04em',
    cursor: disabled ? 'default' : 'pointer',
});

export default function CardsClient() {
    const [ready, setReady] = useState(false);
    const [round, setRound] = useState(0);            // 足したあとにカード画面を読み直すための番号
    const [initial, setInitial] = useState<TrainingInitialData | undefined>(undefined);
    const [count, setCount] = useState(0);
    const [open, setOpen] = useState(false);
    const [text, setText] = useState('');
    const [date, setDate] = useState('');
    const [note, setNote] = useState('');
    const fileRef = useRef<HTMLInputElement | null>(null);

    const reload = useCallback(() => {
        setCount(readPhrases().length);
        setInitial({ retired: readRetired() } as unknown as TrainingInitialData);
        setRound(r => r + 1);
    }, []);

    useEffect(() => {
        installLocalApi();
        // 端末の中の音を「サーバーへ移す」処理が走って消えないように印を付ける(生徒ページと同じ)
        try { localStorage.setItem('clips_migrated_v1', 'done'); } catch { /* noop */ }
        const n = readPhrases().length;
        setDate(todayStr());
        setOpen(n === 0);
        reload();
        setReady(true);
    }, [reload]);

    const parsed = useMemo(() => parseLines(text), [text]);

    const put = (lines: typeof parsed, what: string) => {
        const r = addPhrases(lines, date || todayStr());
        if (!r.ok) { setNote('この端末の保存場所がいっぱいで、入りませんでした。'); return; }
        const tail = r.skipped > 0 ? `(${r.skipped}枚は、同じ日にもうあったので足していません)` : '';
        setNote(r.added > 0 ? `${what}${r.added}枚を ${(date || todayStr()).replace(/-/g, '/')} に足しました。${tail}` : `足すものがありませんでした。${tail}`);
        if (r.added > 0) { setText(''); reload(); }
    };

    const save = () => {
        const blob = new Blob([buildBackup()], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `tonio-cards-${todayStr()}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        setNote('控えを保存しました。録音とクリップの音は、控えに入りません。');
    };

    const load = async (file: File | undefined) => {
        if (!file) return;
        const info = inspectBackup(await file.text());
        if (fileRef.current) fileRef.current.value = '';
        if (!info) { setNote('このファイルは、ここで保存した控えではありません。'); return; }
        const when = info.savedAt ? info.savedAt.slice(0, 10).replace(/-/g, '/') : '日付なし';
        const sure = window.confirm(`控え(${when}、カード ${info.cards}枚)に入れ替えます。今この端末にある ${count}枚と記録は消えます。`);
        if (!sure) return;
        if (!restoreBackup(info.keys)) { setNote('入りきらなかったので、元のままにしました。'); return; }
        setNote(`控えから戻しました。カード ${info.cards}枚。`);
        reload();
    };

    return (
        <>
            {/* この住所に無い画面への入口は出さない(カード画面は生徒ページと同じ写しなので、手を入れずにここで消す) */}
            <style>{`
                .tonio-cards a[href="/english/training/topics"],
                .tonio-cards a[href="/english/training/dmm365"],
                .tonio-cards a[href^="/english/phrases/"] { display: none !important; }
                /* 左下の R / F / G は作者の試験用のボタン。スマホでは下のタブに重なるので出さない */
                .tonio-cards div[style*="position: fixed"][style*="z-index: 9999"][style*="opacity: 0.5"] { display: none !important; }
            `}</style>

            <div style={{ maxWidth: 1200, margin: '0 auto', padding: '12px 16px 0' }}>
                <div style={{ background: '#fff', border: `1px solid ${LINE}`, borderRadius: 14, padding: '14px 16px', marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                        <div>
                            <div style={{ fontSize: 10, fontWeight: 800, color: FAINT, letterSpacing: '0.2em', marginBottom: 4 }}>MY CARDS</div>
                            <div style={{ fontSize: 18, fontWeight: 900, color: INK }}>自分のカード</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <span style={{ fontSize: 12, color: SUB }}>
                                <span style={{ color: DEEPGOLD, fontWeight: 800 }}>{count}</span> 枚
                            </span>
                            <button type="button" onClick={() => setOpen(v => !v)} aria-expanded={open} style={btn(false)}>
                                {open ? '閉じる' : 'カードを入れる'}
                            </button>
                        </div>
                    </div>

                    {open && (
                        <div style={{ marginTop: 12, borderTop: `1px solid ${LINE}`, paddingTop: 12 }}>
                            <p style={{ fontSize: 12.5, color: BODY, lineHeight: 1.8, margin: '0 0 8px' }}>
                                1行に1枚。英語のあとに <b>|</b> で区切って日本語を書く。日本語は無くてもいい。
                            </p>
                            <textarea
                                value={text}
                                onChange={e => setText(e.target.value)}
                                rows={6}
                                aria-label="入れるカード"
                                placeholder={"I should have left earlier. | もっと早く出ればよかった。\nLet me think about it for a second. | ちょっと考えさせて。"}
                                style={{
                                    width: '100%', boxSizing: 'border-box', border: `1px solid ${LINE}`, borderRadius: 10,
                                    padding: '10px 12px', fontSize: 14, lineHeight: 1.7, color: INK, background: '#FAFAF9',
                                    fontFamily: 'inherit', resize: 'vertical',
                                }}
                            />
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginTop: 8 }}>
                                <label style={{ fontSize: 12, color: SUB, display: 'flex', alignItems: 'center', gap: 6 }}>
                                    入れる日
                                    <input
                                        type="date"
                                        value={date}
                                        onChange={e => setDate(e.target.value)}
                                        style={{ border: `1px solid ${LINE}`, borderRadius: 8, padding: '6px 8px', fontSize: 13, color: INK, background: '#fff' }}
                                    />
                                </label>
                                <button type="button" disabled={parsed.length === 0} onClick={() => put(parsed, '')} style={btn(true, parsed.length === 0)}>
                                    {parsed.length > 0 ? `${parsed.length}枚を足す` : '足す'}
                                </button>
                                {count === 0 && (
                                    <button type="button" onClick={() => put(SAMPLE_LINES, '見本の')} style={btn(false)}>
                                        先に見本の5枚で試す
                                    </button>
                                )}
                            </div>

                            <div style={{ marginTop: 14, borderTop: `1px dashed ${LINE}`, paddingTop: 10, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                <span style={{ fontSize: 11.5, color: SUB, lineHeight: 1.7, flex: '1 1 260px' }}>
                                    カードと記録は、この端末のブラウザの中にだけある。機種を変える前と、ブラウザのデータを消す前に、控えを保存しておく。
                                </span>
                                <button type="button" onClick={save} disabled={count === 0} style={btn(false, count === 0)}>控えを保存</button>
                                <button type="button" onClick={() => fileRef.current?.click()} style={btn(false)}>控えから戻す</button>
                                <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={e => load(e.target.files?.[0])} />
                            </div>
                        </div>
                    )}

                    {note && (
                        <div role="status" style={{ marginTop: 10, fontSize: 12, color: DEEPGOLD, fontWeight: 700, lineHeight: 1.7 }}>{note}</div>
                    )}
                </div>
            </div>

            <div className="tonio-cards">
                {ready ? (
                    <PhrasesPage key={round} initialData={initial} />
                ) : (
                    <div style={{ textAlign: 'center', padding: 40, color: FAINT, fontSize: 13 }}>カードを読み込んでいます</div>
                )}
            </div>
        </>
    );
}
