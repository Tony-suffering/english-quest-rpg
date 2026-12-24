'use client';
/* eslint-disable @next/next/no-img-element -- 絵は webp に縮めてある。画面いっぱいに敷いて使う */
/**
 * 灯台の日誌。夜を1つ聞き終えるたびに1画面(灯台の無線番 イサリが つけている帳面。物語の中で「灯台の日誌」と呼ばれている物):
 *   前から書いてある行(薄い字)→ その夜に書き足した2行 → 箱 → その夜の形式 → その夜の数 → リスニングの見積もり。
 * 箱の中身は、第一夜だけ「届いた声」(狼に届いた瓶3本の 問いの頭と 返事)。第二〜七夜は「覚え書き」で、その夜の決まりの台詞を 物語から 一字ちがわず引く(script.ts の RULE)。
 * 数(事実)を大きく、見積もりは その下に小さく出す。見積もりの出し方は band.ts、断り書きは「この数字について」の紙。
 * 最後の頁(KoeLast)と、見積もりの行・断り書きの紙(Estimate / About)も 同じ帳面の続きなので、ここに置く。
 * どれも 幅 360 × 高さ 495 で 全部が1画面に入る大きさで組んである(look.ts)。それより小さい画面は Fit が 全体を縮める。
 * 数は 入口の側(KoeSolo)が数えた物を 受け取って出すだけ。
 */
import { useEffect, useState } from 'react';
import Fit from '../../word-duel/Fit';
import { BAND_FROM, SCORED, bandOf, type Band } from './band';
import { loadListen } from './draw';
import { tr, useEn } from './lang';
import { NIGHTS, type Tally } from './save';
import { ABOUT, HEAD, LAST, LOG, LOG_TEXT, NIGHT_NAME, RULE, RULE_WHO_AT } from './script';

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

/**
 * リスニングの見積もりの行。出し方は5つ(band.ts の state。検査は data-koe-est で読む):
 *   few・one・thin = 幅は出さない(理由を1行と、数え方の1行)/ range = 幅 / floor = 「◯ 以上」。
 * onAbout = 「この数字について」を押した時
 */
export function Estimate({ band, onAbout }: { band: Band; onAbout: () => void }) {
    const st = band.state, about = <button data-koe-about className="ks-est-about" onClick={onAbout}>{LOG_TEXT.about}</button>;
    if (st === 'few' || st === 'one' || st === 'thin') return (
        <div className="ks-est" data-koe-est={st} data-koe-band={`0,0,${band.k},${band.n}`}>
            <p className="ks-est-wait">{(st === 'few' ? LOG_TEXT.wait(BAND_FROM, band.n) : st === 'one' ? LOG_TEXT.waitPart(band.n) : LOG_TEXT.thin(band.k, band.n)).split('|').map((t, j) => <span key={j}>{t}</span>)}</p>
            <p className="ks-est-note">{LOG_TEXT.rule}{st === 'thin' && about}</p>
        </div>
    );
    return (
        <div className="ks-est" data-koe-est={st} data-koe-band={`${band.low},${band.high},${band.k},${band.n}`}>
            <p className="ks-est-row"><span>{LOG_TEXT.est}</span> <b>{st === 'floor' ? LOG_TEXT.floor(band.low) : `${band.low}〜${band.high}`}</b><span>{LOG_TEXT.from(band.k, band.n)}</span></p>
            {st === 'floor' && <p className="ks-est-note">{LOG_TEXT.floorNote}</p>}
            <p className="ks-est-note">{LOG_TEXT.note}{about}</p>
        </div>
    );
}

/**
 * 第一夜の箱「届いた声」。狼に届いた瓶を 届いた順に1行ずつ。左 = 問いの頭のかたまり / 右 = 届いた返事(英文)。説明の字は付けない(並べるだけ)。
 * 返事は 問題の束から引く(第一夜で もう読んである)。読めるまで 行の場所だけ空けておく(あとから伸びて 画面が動かないように)
 */
function Caught({ keys }: { keys: string[] }) {
    const [reply, setReply] = useState<Record<string, string>>({});
    useEffect(() => {
        let on = true;
        void loadListen().then(l => { if (on) setReply(Object.fromEntries(l.p2.filter(x => keys.includes(x.k)).map(x => [x.k, x.c[x.a] || '']))); }).catch(() => 0);
        return () => { on = false; };
    }, [keys]);
    return (
        <div className="ks-memo" data-koe-caught={keys.length}>
            <b>{LOG_TEXT.caught}</b>
            <dl className="ks-caught">{keys.map(k => <div key={k} data-koe-caught-row={k}><dt>{HEAD[k] || ''}</dt><dd>{reply[k] || ''}</dd></div>)}</dl>
        </div>
    );
}

export default function KoeLog({ night, tally, heard, caught, bottle, onNext }: {
    /** 1〜7 */ night: number; tally: Tally;
    /** 見積もりに数える問い(保存の heard) */ heard: Record<string, 0 | 1>;
    /** 第一夜で 狼に届いた瓶の鍵(届いた順)。第一夜の箱に出す */ caught: string[];
    /** 最初の瓶を聞いた人か(第一夜の日誌に 1行足す。script.ts の ZERO_ON が true の時だけ) */ bottle: boolean;
    onNext: () => void;
}) {
    const i = Math.min(LOG.length, Math.max(1, night)) - 1, page = LOG[i], rule = RULE[i], late = useLate(900), en = useEn();
    // 見積もりを出すのは 本番に近い形式の夜だけ(第三夜と第四夜は その断りを1行)。第七夜は すぐ次の「七夜の覚え書き」に出るので、ここでは出さない(同じ数を 2度 続けて見せない)。
    // 開いた時の数で止める(出ている間に 動かさない)
    const scored = SCORED.includes(night);
    const [band] = useState<Band | null>(() => (scored && night < NIGHTS ? bandOf(heard) : null));
    const [about, setAbout] = useState(false);
    const t0 = page.faint ? .7 : .2;
    return (
        <Fit h={495} w={360} z={92}>
            <div data-koe-log data-night={night} className="ks-page">
                <div data-fit-grow className="ks-page-scroll">
                    <div className="ks-sheet">
                        <h2 className="ks-head">{`${LOG_TEXT.head}　${NIGHT_NAME[i]}`}</h2>
                        {page.faint && <div className="ks-faint" data-koe-faint={page.faint.length}>{page.faint.map((t, j) => <p key={j}>{tr(t, en)}</p>)}</div>}
                        <p className="ks-story" style={{ animationDelay: `${t0}s` }}>{tr(page.a, en)}</p>
                        <p className="ks-story" style={{ animationDelay: `${t0 + .3}s` }}>{tr(page.b, en)}</p>
                        {night === 1 && bottle && <p className="ks-story" data-koe-log-bottle style={{ animationDelay: `${t0 + .6}s` }}>{tr(LOG_TEXT.zero, en)}</p>}
                        {night === 1 ? caught.length > 0 && <Caught keys={caught} /> : (
                            <div className="ks-memo" data-koe-rule={night}>
                                <b>{LOG_TEXT.memo}</b>
                                <span className="ks-rule">{tr(rule.text, en)}</span>
                                {RULE_WHO_AT.includes(night) && <small>{tr(rule.who, en)}</small>}
                            </div>
                        )}
                        <p className="ks-tag" data-koe-tag>{page.tag}</p>
                        <p className="ks-count" data-koe-count={`${tally.ok},${tally.again},${tally.ng}`}>
                            <span>{LOG_TEXT.ok} <b>{tally.ok}</b></span> ・ <span>{LOG_TEXT.again} <b>{tally.again}</b></span> ・ <span>{LOG_TEXT.ng} <b>{tally.ng}</b></span>
                        </p>
                        {band && <Estimate band={band} onAbout={() => setAbout(true)} />}
                        {!scored && <div className="ks-est" data-koe-est="off"><p className="ks-est-wait">{LOG_TEXT.unscored}</p></div>}
                        <div className="ks-next">{late && <button data-koe-log-next className="ks-go" onClick={onNext}>{night === NIGHTS ? LOG_TEXT.nextSum : LOG_TEXT.next}</button>}</div>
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
    /** 最初の瓶を拾った人か(3行めを出す。script.ts の ZERO_ON が true の時だけ) */ bottle: boolean; onFirst: () => void;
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
