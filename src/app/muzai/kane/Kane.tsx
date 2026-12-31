'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BONNO, TOTAL } from './bonno';
import { strikeImage } from './paper';
import { audio, bell, listen, ringVoice, tone, unlocked } from './sound';
import '../muzai.css';
import './kane.css';

/**
 * 英語で撞く、除夜の鐘。鐘は世界に1つで、全員で108打。
 * 1打 = 煩悩を1つ、マイクに向かって英語で言う。言った声がそのまま鐘の胴を鳴らし、声の高さがその1打の音色になる。
 * 声は端末の外に出さない。送るのは高さと強さの数だけ。ほかの人が撞くと、開いている画面でもその人の高さで鳴る。
 * 108打そろうと、108人ぶんの声の高さでできた1曲になる。年が明ける瞬間、開いている全部の画面で通して鳴る。裁かない。
 */
type Scene = 'home' | 'say' | 'rung';
type Hit = [number, number];   // 声の高さ(Hz。0 = 声なし)、強さ
const KEY = 'muzai:kane:v1', SITE = 'https://www.toniolab.com/muzai/kane', MINE = 18, NEW_YEAR = Date.parse('2027-01-01T00:00:00+09:00');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const clock = (t: number) => `${t >= 3600 ? `${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}` : Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
const step = (s: string) => { try { const k = `muzai:c:kane_${s}`; if (localStorage.getItem(k)) return; localStorage.setItem(k, '1'); void fetch('/duel-count', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ step: `muzai_kane_${s}` }) }).catch(() => {}); } catch { /* 数えられなくても続く */ } };
function speak(en: string) {
    try {
        const s = window.speechSynthesis, u = new SpeechSynthesisUtterance(en), all = s.getVoices().filter((x) => x.lang.replace('_', '-').startsWith('en-US'));
        u.lang = 'en-US'; u.rate = .95; const v = all.find((x) => /natural|google|samantha|aria|jenny/i.test(x.name)) || all[0]; if (v) u.voice = v;
        s.cancel(); s.speak(u);
    } catch { /* 声の無い端末 */ }
}

export default function Kane() {
    const [scene, setScene] = useState<Scene>('home'), [hits, setHits] = useState<Hit[] | null>(null), [mine, setMine] = useState<number[]>([]);
    const [cur, setCur] = useState(0), [shown, setShown] = useState(false), [play, setPlay] = useState(0), [busy, setBusy] = useState(false), [hit, setHit] = useState(0), [myHz, setMyHz] = useState(0);
    const [hearing, setHearing] = useState(false), [level, setLevel] = useState(0), [song, setSong] = useState(false);
    const [err, setErr] = useState(''), [news, setNews] = useState(''), [peek, setPeek] = useState(0), [img, setImg] = useState(''), [note, setNote] = useState(''), [swing, setSwing] = useState(0), [now, setNow] = useState(0);
    const blob = useRef<Blob | null>(null), top = useRef<HTMLDivElement>(null), seen = useRef<number | null>(null), mineRef = useRef<number[]>([]), hitsRef = useRef<Hit[]>([]), stopper = useRef<{ stop?: () => void }>({}), songId = useRef(0), rang = useRef(false);
    const n = hits ? hits.length : null, done = n !== null && n >= TOTAL, newYear = now >= NEW_YEAR;

    const take = useCallback((h: Hit[], quiet = false) => {
        const was = seen.current, v = h.length; seen.current = v; hitsRef.current = h; setHits(h);
        if (!quiet && was !== null && v > was && !mineRef.current.includes(v)) { setNews(`いま、だれかが第${v}打を撞きました。「${BONNO[v - 1].ja}」`); setSwing(Date.now()); if (unlocked()) bell(h[v - 1][0], Math.max(.3, h[v - 1][1]) * .7); }
    }, []);
    const look = useCallback(async () => { try { const j = await (await fetch('/muzai/kane/strike', { cache: 'no-store' })).json(); if (j.ok) take(j.hits); return j.ok ? (j.n as number) : null; } catch { return null; } }, [take]);
    /** これまでの全部の打を、撞かれた順に通して鳴らす。108打そろえば、それが今年の1曲 */
    const playAll = useCallback(() => {
        const id = ++songId.current, h = hitsRef.current; if (!h.length) return; audio(); setSong(true);
        const go = (k: number) => { if (songId.current !== id) return; if (k >= h.length) { setSong(false); setPeek(0); return; } bell(h[k][0], Math.max(.3, h[k][1])); setPeek(k + 1); setSwing(Date.now()); setTimeout(() => go(k + 1), h.length > 40 ? 900 : 1300); };
        go(0);
    }, []);
    const hush = () => { songId.current++; setSong(false); };
    useEffect(() => {
        try { const m = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(m)) { mineRef.current = m; setMine(m); } } catch { /* なし */ }
        step('open'); setNow(Date.now()); try { window.speechSynthesis?.getVoices(); } catch { /* なし */ }
        void look(); const id = setInterval(() => { if (document.visibilityState === 'visible') void look(); }, 7000);
        const tick = setInterval(() => {   // 年が明ける瞬間、開いている画面で通して鳴らす
            const t = Date.now(); setNow(t);
            if (!rang.current && t >= NEW_YEAR && t < NEW_YEAR + 90_000) { rang.current = true; setScene('home'); setNews('年が、明けました。'); playAll(); }
        }, 1000);
        return () => { clearInterval(id); clearInterval(tick); };
    }, [look, playAll]);
    useEffect(() => { top.current?.scrollTo(0, 0); }, [scene]);
    useEffect(() => { if (!news) return; const id = setTimeout(() => setNews(''), 7000); return () => clearTimeout(id); }, [news]);

    const start = async () => {
        audio(); hush(); setErr(''); setPeek(0);   // 最初のタップで、音を出せるようにしておく
        const v = (await look()) ?? n ?? 0; if (v >= TOTAL) return;
        setCur(v + 1); setShown(false); setPlay(0); setImg(''); setNote(''); blob.current = null; setScene('say');
    };
    const send = async (hz: number, vol: number) => {
        setBusy(true); setSwing(Date.now()); try { navigator.vibrate?.([30, 40, 120]); } catch { /* なし */ }
        try {
            const post = () => fetch('/muzai/kane/strike', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ hz, vol }) }).then((r) => r.json());
            let j = await post(); if (j.why === 'again') j = await post();
            if (j.ok) {
                const m = [...mineRef.current, j.hit as number]; mineRef.current = m; setMine(m); try { localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* なし */ }
                take(j.hits, true); setHit(j.hit); setMyHz(hz); setScene('rung'); step('strike'); if (hz) step('voice'); if (j.n >= TOTAL) step('done');
                const b = BONNO[cur - 1]; void strikeImage({ n: j.hit, total: TOTAL, ja: b.ja, en: b.en, date: today(), hz: hz ? Math.round(tone(hz)) : 0 }).then((x) => { blob.current = x; setImg(URL.createObjectURL(x)); }).catch(() => {});
            } else if (j.why === 'done') { take(j.hits, true); setScene('home'); }
            else if (j.why === 'limit') { take(j.hits, true); setErr(`あなたの${MINE}打は、撞き終わりました。残りは、ほかの人の分です。`); setScene('home'); }
            else setErr('鐘に、届きませんでした。もう一度お願いします。');
        } catch { setErr('回線が、切れました。もう一度お願いします。'); }
        setBusy(false);
    };
    /** マイクに向かって言う。言い終わると、その声が鐘を鳴らす */
    const byVoice = async () => {
        if (busy || hearing) return; setErr(''); try { window.speechSynthesis.cancel(); } catch { /* なし */ }
        setHearing(true);
        try {
            const h = await listen(setLevel, stopper.current); setHearing(false);
            if (!h) { setErr('声が、聞こえませんでした。もう少し大きく、お願いします。'); return; }
            if (h.voice) ringVoice(h.voice, h.hz);
            bell(h.hz, h.vol, h.voice ? Math.min(3.5, h.voice.duration * .85) : 0);
            await send(h.hz, Math.max(.2, h.vol));
        } catch { setHearing(false); setErr('マイクが、使えませんでした。下の「声を出せない場所にいる」でも撞けます。'); }
    };
    const bySilence = async () => { if (busy || hearing) return; try { window.speechSynthesis.cancel(); } catch { /* なし */ } bell(0, .15); await send(0, 0); };

    const b = BONNO[cur - 1], left = n === null ? 0 : Math.max(0, TOTAL - n), p = peek ? BONNO[peek - 1] : null, ph = peek && hits ? hits[peek - 1] : null;
    const words = b ? `【除夜の鐘】第${hit}打を、英語で撞いた。${myHz ? `\n俺の声は ${Math.round(tone(myHz))}Hz の鐘になった。` : ''}\n\n${b.ja} → ${b.en}\n\n鐘は世界に1つ。108人の声で、108打。${left > 0 ? `あと${left}打。` : '撞き終わりました。'}\n\n` : '';
    const copy = async () => { try { if (!blob.current) return; await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob.current })]); setNote('画像をコピーしました。'); } catch { setNote('この端末では、画像を長押しで保存してください。'); } };
    const share = async () => {
        step('share'); const f = blob.current && new File([blob.current], 'joya-no-kane.png', { type: 'image/png' });
        if (f && navigator.maxTouchPoints > 0 && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], text: words + SITE }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; } }
        window.open(`https://x.com/intent/post?text=${encodeURIComponent(words)}&url=${encodeURIComponent(SITE)}`, '_blank', 'noopener');
    };
    const wall = <ol className="mk-wall" aria-label={`108打のうち、${n ?? 0}打まで撞かれました`}>{BONNO.map((_, k) => {
        const no = k + 1, h = hits?.[k];
        return <li key={no}><button disabled={!h} className={`${h ? 'on' : ''} ${h && !h[0] ? 'mute' : ''} ${mine.includes(no) ? 'me' : ''} ${peek === no ? 'pk' : ''}`} style={h ? { ['--s' as string]: String(.5 + Math.min(1, h[1]) * .5) } : undefined} aria-label={`第${no}打`}
            onClick={() => { hush(); if (peek === no) { setPeek(0); return; } setPeek(no); if (h) bell(h[0], Math.max(.3, h[1])); }} /></li>;
    })}</ol>;

    return (
        <main className={`mz mk ${done ? 'mz-dawn' : ''} at-${scene}`}>
            <div className="mz-art" aria-hidden><i /><i /></div>
            <div className="mz-in" ref={top}>
                {scene === 'home' && <section className="mk-home">
                    <p className="mz-tiny">英語で撞く</p>
                    <h1 key={swing} className={swing ? 'mk-ring' : ''}>除夜の<b>鐘</b></h1>
                    {n === null ? <p className="mz-say">鐘を、見に行っています。</p> : done ? <>
                        <p className="mz-say mz-big">108打、撞き終わりました。</p>
                        <p className="mk-all">全員、無罪。</p>
                        <p className="mz-tiny">108の声でできた鐘の音は、ここに残ります。</p>
                    </> : <>
                        <p className="mz-say">{newYear ? '年は、明けました。鐘は、まだ途中です。' : '鐘は、世界に1つ。あなたの声で鳴ります。'}</p>
                        <p className="mk-count"><b>{n}</b><span> / {TOTAL}打</span></p>
                        <p className="mz-tiny">あと{left}打で、今年見た日本語の動画は、全員無罪。</p>
                    </>}
                    {wall}
                    {p ? <button className="mk-peek" onClick={() => speak(p.en)}><small>第{peek}打{mine.includes(peek) ? ' あなたが撞いた' : ''}{ph ? (ph[0] ? `  ${Math.round(tone(ph[0]))}Hz の声` : '  声なしの1打') : ''}</small><span>{p.ja}</span><b>{p.en}</b></button>
                        : <p className="mk-peek mk-hint" aria-live="polite">{news || (n ? '点の1つずつが、だれかの声の高さで鳴る1打です。押すと、鳴ります。' : 'まだ、だれも撞いていません。最初の1打が空いています。')}</p>}
                    {err && <p className="mz-err mk-err" role="alert">{err}</p>}
                    {n !== null && !done && <button className="mz-btn mz-red" onClick={start}>第{n + 1}打を撞く</button>}
                    {!!n && <button className="mz-btn mz-sub" onClick={() => (song ? hush() : playAll())}>{song ? '止める' : done ? '108の声を、通して聞く' : `ここまでの${n}打を、通して聞く`}</button>}
                    <a className="mz-btn mz-sub" href="/muzai?from=kane">{done ? '年が明けても、見てしまった人へ' : '見た動画を、裁いてほしい人へ'}</a>
                    <p className="mz-tiny">声は、この端末の外に出ません。送るのは、声の高さと強さの数だけです。1人{MINE}打まで。登録なし、無料。{!newYear && ' 年が明ける瞬間、開いている画面で全部の打が鳴ります。'}</p>
                </section>}

                {scene === 'say' && b && <section className="mz-low mz-paper mk-say">
                    <button className="mz-back" onClick={() => { stopper.current.stop?.(); setScene('home'); }}>もどる</button>
                    <p className="mz-no">第{cur}打<span> の煩悩</span></p>
                    {b.v && b.t !== undefined && !shown && (play ? <div className="mz-tv"><iframe key={play} title="言った瞬間" allow="autoplay; encrypted-media" src={`https://www.youtube-nocookie.com/embed/${b.v}?start=${Math.max(0, b.t - 2)}&end=${b.t + 7}&autoplay=1&playsinline=1&rel=0`} /></div>
                        : <button className="mz-tv mz-still" style={{ backgroundImage: `url(https://i.ytimg.com/vi/${b.v}/hqdefault.jpg)` }} onClick={() => setPlay(Date.now())}><span>{clock(b.t)} 日本人が、本当に言った瞬間</span></button>)}
                    <h2 className="mz-ja">{b.ja}</h2>
                    {b.line && <p className="mz-line">「{b.line}」</p>}
                    {!shown ? <><p className="mz-ask">英語で、何と言いますか。</p><button className="mz-btn mz-ink" onClick={() => { audio(); setShown(true); setPlay(0); speak(b.en); }}>答えを見る</button></>
                        : <><button className="mz-en" onClick={() => speak(b.en)} aria-label={`${b.en} もう一度聞く`}>{b.en}<small>もう一度聞く</small></button>
                            {err && <p className="mz-err" role="alert">{err}</p>}
                            {hearing ? <button className="mk-mic" onClick={() => stopper.current.stop?.()} aria-label="聞いています。押すとやめます"><i style={{ transform: `scale(${1 + level * 1.6})` }} /><span>聞いています。言い終わると、鳴ります。</span></button>
                                : <button className="mz-btn mz-red" disabled={busy} onClick={byVoice}>{busy ? '撞いています' : 'マイクに向かって言って、撞く'}</button>}
                            {!hearing && !busy && <button className="mz-link" onClick={bySilence}>声を出せない場所にいる(小さな音で撞く)</button>}</>}
                </section>}

                {scene === 'rung' && b && <section className="mz-end mk-rung">
                    <p className="mz-tiny">あなたが撞きました</p><h1 className="mz-stamp">第{hit}打</h1>
                    <p className="mz-say">{myHz ? `あなたの声は、${Math.round(tone(myHz))}Hz の鐘になりました。` : '声なしの、静かな1打でした。'}<br />{done ? '最後の1打でした。全員、無罪。' : `あと${left}打で、全員無罪です。`}</p>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {img ? <img className="mz-doc" src={img} alt={`除夜の鐘 第${hit}打 ${b.ja} ${b.en}`} /> : <div className="mz-doc mz-blank" />}
                    <button className="mz-btn mz-red" onClick={share}>撞く人を、呼ぶ</button>
                    <div className="mz-two"><button className="mz-btn mz-sub" onClick={copy}>画像をコピー</button><a className="mz-btn mz-sub" href={img || undefined} download="joya-no-kane.png">画像を保存</a></div>
                    {note && <p className="mz-tiny" role="status">{note}</p>}
                    {!done && mine.length < MINE ? <button className="mz-btn mz-sub" onClick={start}>次の1打へ</button> : null}
                    <button className="mz-btn mz-sub" onClick={() => setScene('home')}>鐘を見る</button>
                </section>}
            </div>
        </main>
    );
}
