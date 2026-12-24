'use client';
/**
 * 七夜の覚え書き。第七夜の日誌のすぐあと(第七夜の引きの前)に1画面。2026-12-24
 * 七つの夜の覚え書き(日誌と同じ文)と、夜ごとの「一度で聞き取れた数」を 1枚にまとめる。試験の前の晩に 読み返す1枚。
 * 読み終えた人が 入口の「日誌を開く」から来た時も この画面(ボタンは 最後の頁へ)。
 * 7行は 低い画面に入りきらないので、中を送れるようにして、ボタンは 下に貼りつけてある(字は縮めない)。
 */
import { useState } from 'react';
import Fit from '../../word-duel/Fit';
import { bandOf, type Band } from './band';
import { About, Estimate, useLate } from './KoeLog';
import type { Tally } from './save';
import { LOG, NIGHT_NAME, SUM } from './script';

export default function KoeSum({ nights, heard, done, onNext }: {
    /** 夜ごとの数(保存の nights) */ nights: Tally[];
    /** 見積もりに数える問い(保存の heard) */ heard: Record<string, 0 | 1>;
    /** 読み終えた人か(ボタンの字が変わる) */ done: boolean;
    onNext: () => void;
}) {
    const late = useLate(900);
    const [band] = useState<Band>(() => bandOf(heard));
    const [about, setAbout] = useState(false);
    return (
        <Fit h={495} w={360} z={92}>
            <div data-koe-sum className="ks-page ks-sum">
                <div className="ks-sum-scroll">
                    <div className="ks-sheet">
                        <h2 className="ks-head">{SUM.head}</h2>
                        <ol className="ks-sum-list">
                            {LOG.map((p, i) => {
                                const t = nights[i] || { ok: 0, again: 0, ng: 0 }, all = t.ok + t.again + t.ng;
                                return (
                                    <li key={NIGHT_NAME[i]} data-koe-sum-row={`${t.ok},${all}`}>
                                        <p className="ks-sum-top"><b>{NIGHT_NAME[i]}</b><span>{p.tag}</span><i>{SUM.once} <em>{t.ok}</em> / {all}</i></p>
                                        <p className="ks-sum-memo">{p.memo}</p>
                                    </li>
                                );
                            })}
                        </ol>
                        <Estimate band={band} onAbout={() => setAbout(true)} />
                        <p className="ks-sum-line">{SUM.line}</p>
                        <p className="ks-sum-url">{SUM.url}</p>
                    </div>
                </div>
                <div className="ks-sum-bar">{late && <button data-koe-sum-next className="ks-go" onClick={onNext}>{done ? SUM.goLast : SUM.go}</button>}</div>
                {about && <About onClose={() => setAbout(false)} />}
            </div>
        </Fit>
    );
}
