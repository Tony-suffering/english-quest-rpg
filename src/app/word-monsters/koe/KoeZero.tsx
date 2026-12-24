'use client';
/**
 * 最初の瓶。入口のボタンを押して すぐ、物語の前に 英語の問いが1つだけ鳴り、1回 自分で選ぶ。2026-12-24
 *
 * なぜ置くか:
 * - X から来た人は 3分しか見ない。前口上を読み終える前に「これは英語を聞く物だ」と 手で分かるようにする。
 * - この物語は「音が消える」所から始まる。その前に、自分の端末で 英語の声が鳴る事を 確かめておく(鳴らない人には 直し方を出す)。
 * - 同じ問いが 第一夜の1本めに 返事つきで入っている。日誌に「拾った瓶と 同じ声が、一本めに 入っていた。」と残る。
 *
 * 押す所は1か所ずつ: 3つの言葉から1つ → 画面を押して 物語へ。はずれても 先へ進む(負けは無い)。
 * 音が取れない・鳴らせない時は、止まらずに 物語へ進む。
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { track } from '@/lib/duel-track';
import { Bottle, CSS } from '../../word-duel/quest/Koe';
import { snd } from '../../word-duel/quest/FxSound';
import { tr, useEn } from './lang';
import { INK, ICE, PALE, serif } from './look';
import { ZERO } from './script';
import { ZERO_MS, zeroClose, zeroPlay, zeroStop, zeroUnlock } from './zero-audio';

/** 句読点のあとでだけ 折り返す(狭い画面で「瓶/を」のような所で 切れないように)。古い Safari でも動くように、後ろ読みの正規表現は使わない */
const Chunks = ({ t }: { t: string }) => <>{(t.match(/[^、。]+[、。]?/g) || [t]).map((s, i) => <span key={i} style={{ display: 'inline-block' }}>{s}</span>)}</>;

/** in = 地の文が出ている / play = 問いが鳴っている / ask = 選ぶ / told = 選んだあと / out = 押すと 物語へ */
type Ph = 'in' | 'play' | 'ask' | 'told' | 'out';
const WARM = '#FFD98A';
/** 声が鳴り出すのを待つ長さ。回線が詰まって 音が届かない時も、これを過ぎたら 物語へ進む(光る瓶を 無音で見たまま 止めない) */
const WAIT_MS = 7000;

const ZERO_CSS = `
@keyframes kz-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes kz-glow{0%,100%{filter:drop-shadow(0 0 10px rgba(255,217,138,.55))}50%{filter:drop-shadow(0 0 26px rgba(255,217,138,1))}}
@keyframes kz-ring{0%{opacity:.7;transform:translate(-50%,-50%) scale(.5)}100%{opacity:0;transform:translate(-50%,-50%) scale(2.3)}}
.kz{position:fixed;inset:0;z-index:92;background:radial-gradient(90% 60% at 50% 34%,#12173A 0%,${INK} 70%);color:${PALE};overflow:hidden;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;animation:ko-in .8s both}
.kz-col{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;box-sizing:border-box;padding:max(14px,env(safe-area-inset-top)) 20px calc(env(safe-area-inset-bottom) + 46px);text-align:center}
.kz-jar{position:relative;flex:none;height:104px;display:flex;align-items:center;justify-content:center;transition:opacity .9s,transform .9s}
.kz-jar[data-on="1"] svg{animation:kz-glow .9s ease-in-out infinite}
.kz-jar[data-on="1"]::before,.kz-jar[data-on="1"]::after{content:"";position:absolute;left:50%;top:56%;width:84px;height:84px;border-radius:50%;border:1px solid rgba(255,217,138,.7);animation:kz-ring 1.4s ease-out infinite}
.kz-jar[data-on="1"]::after{animation-delay:.7s}
.kz-jar[data-away="1"]{opacity:0;transform:translateY(26px) scale(.8)}
.kz-lines{flex:none;min-height:90px;display:flex;flex-direction:column;justify-content:center}
.kz-line{margin:0;font-family:${serif};font-size:17px;font-weight:700;line-height:1.8;text-shadow:0 2px 10px #000;text-wrap:balance;animation:kz-in .8s both}
.kz-en{margin:0 0 6px;font-size:17px;font-weight:800;line-height:1.45;animation:kz-in .5s both}
.kz-en b{color:${WARM};text-shadow:0 0 14px rgba(255,217,138,.8)}
.kz-tell{margin:0 0 8px;font-size:13.5px;line-height:1.7;color:#DADFF8;text-wrap:balance;animation:kz-in .5s .15s both}
.kz-ask{flex:none;width:100%;max-width:420px;animation:kz-in .5s both}
.kz-ask p{margin:0 0 10px;font-size:14px;font-weight:700;line-height:1.6;letter-spacing:.06em;color:${ICE}}
.kz-row{display:flex;gap:9px}
.kz-pick{flex:1;min-width:0;min-height:56px;border-radius:16px;border:1.5px solid rgba(185,200,255,.42);background:rgba(18,20,44,.74);color:${PALE};font-family:inherit;font-size:17px;font-weight:800;cursor:pointer;transition:transform .1s,border-color .15s,background .15s}
.kz-pick:active{transform:scale(.96)}
.kz-pick:focus-visible{outline:3px solid ${PALE};outline-offset:2px}
.kz-hint{flex:none;height:18px;font-size:11px;color:${ICE};animation:ko-hint 1.4s ease-in-out infinite both}
.kz-tap{position:absolute;inset:0;border:0;background:none;cursor:pointer}
.kz-mute{position:absolute;right:6px;bottom:calc(env(safe-area-inset-bottom) + 2px);min-height:44px;padding:0 10px;border:0;background:none;color:rgba(243,241,255,.62);font-family:inherit;font-size:12px;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.kz-help{position:absolute;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 10px);max-width:420px;margin:0 auto;box-sizing:border-box;padding:14px 16px 12px;border:1px solid rgba(185,200,255,.3);border-radius:14px;background:rgba(10,12,30,.96);text-align:left;animation:kz-in .3s both}
.kz-help p{margin:0 0 10px;font-size:13px;line-height:1.75;color:#E4E7FA}
.kz-help div{display:flex;align-items:center;justify-content:space-between;gap:10px}
.kz-again{min-height:44px;padding:0 20px;border-radius:99px;border:0;background:linear-gradient(180deg,#F4F1FF,#AFC0FF);color:#14183A;font-family:inherit;font-size:14.5px;font-weight:900;cursor:pointer}
.kz-close{min-height:44px;padding:0 10px;border:0;background:none;color:${ICE};font-family:inherit;font-size:13px;cursor:pointer}
@media (max-height:560px){.kz-col{gap:9px;padding-bottom:calc(env(safe-area-inset-bottom) + 40px)}.kz-jar{height:92px}.kz-line{font-size:16px;line-height:1.7}.kz-lines{min-height:82px}.kz-pick{min-height:52px}}
@media (prefers-reduced-motion:reduce){.kz *,.kz *::before,.kz *::after{animation-duration:.01s!important;animation-delay:0s!important;animation-iteration-count:1!important}}
`;

export default function KoeZero({ onEnd }: { /** 物語へ進む。heard = 問いを聞いて 選んだ(true)/ 音を鳴らせずに通った(false) */ onEnd: (heard: boolean) => void }) {
    const [ph, setPh] = useState<Ph>('in'), [shown, setShown] = useState(0), [ringing, setRinging] = useState(false);
    const [pick, setPick] = useState(-1), [after, setAfter] = useState(0), [help, setHelp] = useState(false);
    const timers = useRef<number[]>([]), done = useRef(false), en = useEn();
    const at = useCallback((ms: number, f: () => void) => { timers.current.push(window.setTimeout(f, ms)); }, []);
    /** 物語へ。瓶の音の AudioContext は ここで閉じる(片づけの effect では閉じない: 開発中の2度描きで、押した手の中で起こした物を 失うため) */
    const leave = useCallback((heard: boolean) => { if (done.current) return; done.current = true; zeroClose(); onEnd(heard); }, [onEnd]);

    /** 問いを鳴らす。鳴り終わりの合図が来ない端末でも ZERO_MS で止める。鳴らせなければ false */
    const ring = useCallback(async (then?: () => void) => {
        let over = false; const fin = () => { if (over) return; over = true; setRinging(false); then?.(); };
        const ok = await zeroPlay(fin);
        if (!ok) return false;
        setRinging(true); at(ZERO_MS + 500, fin);
        return true;
    }, [at]);

    useEffect(() => {
        const list = timers.current;
        ZERO.lines.forEach((_, i) => at(500 + i * 1400, () => setShown(i + 1)));
        at(500 + ZERO.lines.length * 1400 + 300, () => {
            snd('pop', 0, { vol: .9 }); setPh('play'); track('quest', 'k_zero');
            // 栓の音の ひと呼吸あとに 声。鳴らせない時は 少し待って もう一度(音を取り直す)、それでも だめなら 物語へ。
            // 回線が詰まって 音が届かない間も、WAIT_MS を過ぎたら 物語へ進む(ここで止めない)
            at(420, () => {
                const cap = window.setTimeout(() => leave(false), WAIT_MS); timers.current.push(cap);
                const go = async () => { if (done.current) return true; if (!(await ring(() => setPh('ask')))) return false; window.clearTimeout(cap); return true; };
                void go().then(ok => { if (ok || done.current) return; at(2600, () => { if (done.current) return; zeroUnlock(); void go().then(ok2 => { if (!ok2) leave(false); }); }); });
            });
        });
        return () => { list.forEach(t => window.clearTimeout(t)); zeroStop(); };
    // 開いた時に1回だけ流す(at・ring・leave は 作り直されない)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const choose = (i: number) => {
        if (ph !== 'ask' || pick >= 0) return;
        const hit = i === ZERO.a; setPick(i); setPh('told'); setHelp(false);
        track('quest', 'k_zero_pick', hit ? 'ok' : 'ng');
        snd(hit ? 'chime' : 'tick', 0, { vol: .7 });
        // はずれた人には 問いを もう一度(字を見ながら聞ける)
        // 最後の行が出きってから 押せるようにする(同時に有効にすると、待ちきれずに たたいていた指で 行を読む前に抜けてしまう)
        const tail = () => { at(700, () => setAfter(1)); at(2100, () => setAfter(2)); at(3000, () => setPh('out')); };
        if (hit) at(1500, tail); else at(900, async () => { if (!(await ring(tail))) tail(); });
    };
    /** 「音が聞こえない」の中の「もう一度鳴らす」。押した手の中で AudioContext を 起こし直してから鳴らす(段は そのまま)。案内は閉じる(選ぶ言葉の上に かぶっているため) */
    const again = () => { setHelp(false); zeroUnlock(); void ring(); };

    const told = ph === 'told' || ph === 'out';
    return (
        <div data-koe-zero data-ph={ph} className="kz ko-root">
            <style>{CSS + ZERO_CSS}</style>
            <div className="kz-col">
                <div className="kz-jar" data-on={ringing ? 1 : 0} data-away={after >= 2 ? 1 : 0}><Bottle s={64} st={ph === 'in' || after >= 2 ? 'full' : 'lit'} /></div>
                <div className="kz-lines">
                    {!told && ZERO.lines.slice(0, shown).map((t, i) => <p key={i} className="kz-line" style={{ opacity: i < shown - 1 && ph === 'in' ? .6 : undefined }}><Chunks t={tr(t, en)} /></p>)}
                    {told && after === 0 && (<>
                        <p className="kz-en" data-koe-zero-en><b>{ZERO.en[0]}</b>{ZERO.en[1]}</p>
                        <p className="kz-tell"><Chunks t={pick === ZERO.a ? ZERO.ok : ZERO.ng} /></p>
                    </>)}
                    {told && after >= 1 && ZERO.after.slice(0, after).map((t, i) => <p key={`a${i}`} className="kz-line"><Chunks t={tr(t, en)} /></p>)}
                </div>
                {ph === 'ask' && (
                    <div className="kz-ask">
                        <p>{ZERO.ask}</p>
                        <div className="kz-row">{ZERO.picks.map((t, i) => <button key={t} data-koe-zero-pick={i} className="kz-pick" onClick={() => choose(i)}>{t}</button>)}</div>
                    </div>
                )}
                {ph === 'out' && <span aria-hidden className="kz-hint">▼</span>}
            </div>
            {ph === 'out' && <button data-koe-zero-next aria-label={ZERO.next} className="kz-tap" onClick={() => leave(true)} />}
            {(ph === 'play' || ph === 'ask') && !help && <button data-koe-nosound className="kz-mute" onClick={() => setHelp(true)}>{ZERO.nosound}</button>}
            {help && (ph === 'play' || ph === 'ask') && (
                <div data-koe-help className="kz-help">
                    <p>{ZERO.help}</p>
                    <div><button className="kz-close" onClick={() => setHelp(false)}>{ZERO.close}</button><button data-koe-zero-again className="kz-again" onClick={again}>{ZERO.again}</button></div>
                </div>
            )}
        </div>
    );
}
