'use client';
/* eslint-disable @next/next/no-img-element -- 絵は webp に縮めてある。画面いっぱいに敷いて使う */
/**
 * 無線日誌。夜を1つ聞き終えるたびに1画面(灯台の無線番が つけている帳面):
 *   物語2行 → その夜の覚え書き → 本番の形式の事実1行 → その夜の数 → リスニングの見積もり(本番に近い形式の夜だけ)。
 * 数(事実)を大きく、見積もりは その下に小さく出す。見積もりの出し方は band.ts、断り書きは「この数字について」の紙。
 * 最後の頁(KoeLast)と、見積もりの行・断り書きの紙(Estimate / About)も 同じ帳面の続きなので、ここに置く。
 * どれも 幅 360 × 高さ 495 で 全部が1画面に入る大きさで組んである(look.ts)。それより小さい画面は Fit が 全体を縮める。
 * 数は 入口の側(KoeSolo)が数えた物を 受け取って出すだけ。
 */
import { useEffect, useState } from 'react';
import Fit from '../../word-duel/Fit';
import { BAND_FROM, SCORED, bandOf, type Band } from './band';
import { tr, useEn } from './lang';
import type { Tally } from './save';
import { ABOUT, LAST, LOG, LOG_TEXT, NIGHT_NAME } from './script';

/** 前の画面を送っていた指で そのまま 次のボタンまで押してしまわないように、ボタンは 少し遅れて出す(場所は 先に空けておく) */
export function useLate(ms: number) {
    const [on, setOn] = useState(false);
    useEffect(() => { const t = window.setTimeout(() => setOn(true), ms); return () => window.clearTimeout(t); }, [ms]);
    return on;
}

/** 「この数字について」の紙。見積もりの数え方と、言えない事を 全部書いてある */
export function About({ onClose }: { onClose: () => void }) {
    return (
        <div data-koe-about-sheet className="ks-about" role="dialog" aria-label={ABOUT.head}>
            <div className="ks-about-box">
                <h3 className="ks-about-head">{ABOUT.head}</h3>
                <div className="ks-about-text">{ABOUT.text.map(t => <p key={t}>{t}</p>)}</div>
                <button data-koe-about-close className="ks-about-close" onClick={onClose}>{ABOUT.close}</button>
            </div>
        </div>
    );
}

/** リスニングの見積もりの行。まだ出せない間は「何問から」だけ。onAbout = 「この数字について」を押した時 */
export function Estimate({ band, onAbout }: { band: Band; onAbout: () => void }) {
    if (band.wait > 0) return <div className="ks-est" data-koe-est="wait"><p className="ks-est-wait">{LOG_TEXT.wait(BAND_FROM, band.n)}</p></div>;
    return (
        <div className="ks-est" data-koe-est="on" data-koe-band={`${band.low},${band.high},${band.k},${band.n}`}>
            <p className="ks-est-row"><span>{LOG_TEXT.est}</span> <b>{band.low}〜{band.high}</b><span>{LOG_TEXT.from(band.k, band.n)}</span></p>
            <p className="ks-est-note">{LOG_TEXT.note}<button data-koe-about className="ks-est-about" onClick={onAbout}>{LOG_TEXT.about}</button></p>
        </div>
    );
}

export default function KoeLog({ night, tally, heard, bottle, onNext }: {
    /** 1〜7 */ night: number; tally: Tally;
    /** 見積もりに数える問い(保存の heard) */ heard: Record<string, 0 | 1>;
    /** 最初の瓶を聞いた人か(第一夜の日誌に 1行足す) */ bottle: boolean;
    onNext: () => void;
}) {
    const i = Math.min(LOG.length, Math.max(1, night)) - 1, page = LOG[i], late = useLate(900), en = useEn();
    // 第三夜と第四夜は 本番に無い形なので、その夜の数だけ(見積もりは出さない)。開いた時の数で止める(出ている間に 動かさない)
    const [band] = useState<Band | null>(() => (SCORED.includes(night) ? bandOf(heard) : null));
    const [about, setAbout] = useState(false);
    return (
        <Fit h={495} w={360} z={92}>
            <div data-koe-log data-night={night} className="ks-page">
                <div data-fit-grow className="ks-page-scroll">
                    <div className="ks-sheet">
                        <h2 className="ks-head">{`${LOG_TEXT.head}　${NIGHT_NAME[i]}`}</h2>
                        <p className="ks-story" style={{ animationDelay: '.2s' }}>{tr(page.a, en)}</p>
                        <p className="ks-story" style={{ animationDelay: '.5s' }}>{tr(page.b, en)}</p>
                        {night === 1 && bottle && <p className="ks-story" data-koe-log-bottle style={{ animationDelay: '.8s' }}>{tr(LOG_TEXT.zero, en)}</p>}
                        <div className="ks-memo"><b>{LOG_TEXT.memo}</b><span>{page.memo}</span><small data-koe-real>{page.real}</small></div>
                        <p className="ks-count" data-koe-count={`${tally.ok},${tally.again},${tally.ng}`}>
                            <span>{LOG_TEXT.ok} <b>{tally.ok}</b></span> ・ <span>{LOG_TEXT.again} <b>{tally.again}</b></span> ・ <span>{LOG_TEXT.ng} <b>{tally.ng}</b></span>
                        </p>
                        {band && <Estimate band={band} onAbout={() => setAbout(true)} />}
                        <div className="ks-next">{late && <button data-koe-log-next className="ks-go" onClick={onNext}>{LOG_TEXT.next}</button>}</div>
                    </div>
                </div>
                {about && <About onClose={() => setAbout(false)} />}
            </div>
        </Fit>
    );
}

/** 最後の頁。終章を読み終えた人に出す。第1部への道は ここに1つだけ */
export function KoeLast({ heard, clean, bottle, onFirst }: {
    /** 聞き取れた声(全部の夜の合計) */ heard: number; /** そのうち 一度で聞き取れた声 */ clean: number;
    /** 最初の瓶を拾った人か(3行めを出す) */ bottle: boolean; onFirst: () => void;
}) {
    const late = useLate(1100), en = useEn();
    return (
        <Fit h={495} w={360} z={92}>
            <div data-koe-last className="ks-page">
                <img className="ks-last-img" src={LAST.img} alt="" />
                <div aria-hidden className="ks-last-veil" />
                <div data-fit-grow className="ks-page-scroll">
                    <div className="ks-last">
                        <h2 className="ks-head">{LAST.head}</h2>
                        <p className="ks-last-line" style={{ animationDelay: '.4s' }}>{tr(LAST.a, en)}</p>
                        <p className="ks-last-line" style={{ animationDelay: '1s' }}>{tr(LAST.b, en)}</p>
                        {bottle && <p className="ks-last-line" data-koe-last-bottle style={{ animationDelay: '1.8s' }}>{tr(LAST.c, en)}</p>}
                        <p className="ks-count" data-koe-count={`${heard},${clean}`}>
                            <span>{LAST.heard} <b>{heard}</b></span> ・ <span>{LAST.clean} <b>{clean}</b></span>
                        </p>
                        <p className="ks-last-small">{LAST.small}</p>
                        <div className="ks-next">{late && <a data-koe-first className="ks-go" href={LAST.href} onClick={onFirst}>{LAST.go}</a>}</div>
                    </div>
                </div>
            </div>
        </Fit>
    );
}
