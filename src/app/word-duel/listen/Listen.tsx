'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { countStep } from '@/app/english/duel/DuelExtras';

/**
 * 聞き流しの画面。1語ぶんの流れ:
 *   単語の声 → 間(意味を思い出す) → 意味を出す(端末の読み上げで日本語を言う。切れる) → 単語の声 → 間(口に出す) → 例文の声 → 次の語
 * 間を空けるのは、隙間なく流すだけだと耳を通り過ぎるから。間の長さは選べる。
 * 画面を消しても続くように、声は audio 1つを使い回して、終わったら次を鳴らす。
 */
export type LCard = { id: string; word: string; ja: string; line: string; lineJa: string; band: number };
type Stat = { seen: number; ok: string[]; miss: number; k?: boolean };
type Prog = { words?: Record<string, Stat>; deck?: string[]; bench?: string[]; loot?: string[] };
type Step = 'word' | 'think' | 'mean' | 'again' | 'say' | 'line' | 'rest';
const GOLD = '#F6C85F';
const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif';
const BANDS = [500, 600, 700, 800, 900];
const GAPS = { short: 1200, mid: 2500, long: 4000 } as const;
const SET_KEY = 'duel:listen:v1';
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export default function Listen({ cards, packId }: { cards: LCard[]; packId: string }) {
    const [prog, setProg] = useState<Prog | null>(null);
    const [src, setSrc] = useState<'mine' | number>(700);
    const [mins, setMins] = useState(10);
    const [gap, setGap] = useState<keyof typeof GAPS>('mid');
    const [withLine, setWithLine] = useState(true);
    const [jaVoice, setJaVoice] = useState(true);
    const [rate, setRate] = useState(1);
    const [view, setView] = useState<'pick' | 'play' | 'done'>('pick');
    const [list, setList] = useState<LCard[]>([]);
    const [i, setI] = useState(0);
    const [step, setStep] = useState<Step>('word');
    const [on, setOn] = useState(false);
    const [sec, setSec] = useState(0);
    const [heard, setHeard] = useState(0);
    const el = useRef<HTMLAudioElement | null>(null);
    const timer = useRef<number | null>(null);
    const run = useRef(0);          // 流れの通し番号。止める・飛ばすたびに増やして、古い流れを捨てる
    const live = useRef({ i: 0, list: [] as LCard[], on: false, gap, withLine, jaVoice, rate, mins, sec: 0, heard: 0 });
    live.current = { ...live.current, i, list, on, gap, withLine, jaVoice, rate, mins, sec, heard };

    // 端末の中の記録と、前に選んだ設定
    useEffect(() => {
        countStep('listen_open');
        let p: Prog | null = null;
        try { p = JSON.parse(localStorage.getItem(`duel:progress:v1:${packId}`) || 'null'); } catch { /* 無い */ }
        setProg(p);
        try {
            const s = JSON.parse(localStorage.getItem(SET_KEY) || 'null');
            if (s) { if (s.src) setSrc(s.src); if (s.mins) setMins(s.mins); if (s.gap) setGap(s.gap); if (typeof s.withLine === 'boolean') setWithLine(s.withLine); if (typeof s.jaVoice === 'boolean') setJaVoice(s.jaVoice); if (s.rate) setRate(s.rate); }
            else if (p && mineOf(cards, p).length >= 1) setSrc('mine');
        } catch { /* 無い */ }
        return () => { run.current++; if (timer.current) window.clearTimeout(timer.current); try { el.current?.pause(); window.speechSynthesis?.cancel(); } catch { /* 無い端末 */ } };
    }, [cards, packId]);

    const owned = (id: string) => { const w = prog?.words?.[id]; return !!w && (w.k || (w.ok?.length || 0) >= 1); };
    const mine = useMemo(() => (prog ? mineOf(cards, prog) : []), [cards, prog]);
    const pool = (s: 'mine' | number) => s === 'mine' ? mine : cards.filter(c => c.band === s && !owned(c.id));
    const chosen = pool(src);

    // 流れている間、1秒ずつ数える。目標の分数に届いたら、その語を言い終えた所で止まる
    useEffect(() => {
        if (!on) return;
        const id = window.setInterval(() => setSec(s => s + 1), 1000);
        return () => window.clearInterval(id);
    }, [on]);

    const wait = (ms: number, my: number) => new Promise<void>(res => { timer.current = window.setTimeout(() => { if (run.current === my) res(); }, ms); });
    const playSrc = (url: string, my: number) => new Promise<void>(res => {
        const a = el.current; if (!a || run.current !== my) return;
        let done = false; const end = () => { if (done) return; done = true; a.onended = a.onerror = null; if (run.current === my) res(); };
        a.onended = end; a.onerror = end;
        a.src = url; a.playbackRate = live.current.rate;
        a.play().catch(end);
    });
    const sayJa = (text: string, my: number) => new Promise<void>(res => {
        // 画面を消しているときは、端末の読み上げが止まることがある。そのときは間だけ空ける
        const ss = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
        if (!live.current.jaVoice || !ss || document.hidden) { wait(1300, my).then(res); return; }
        let done = false; const end = () => { if (done) return; done = true; if (run.current === my) res(); };
        try {
            ss.cancel();
            const u = new SpeechSynthesisUtterance(text.replace(/[、,]/g, '。')); u.lang = 'ja-JP'; u.rate = 1.05;
            u.onend = end; u.onerror = end; ss.speak(u);
            window.setTimeout(end, 4500);   // 鳴らない端末でも止まらない
        } catch { end(); }
    });
    const media = (c: LCard) => { try { if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: c.word, artist: c.ja, album: 'WORD DUEL 聞き流し', artwork: [{ src: `/duel/art-s/card-${c.id}.webp`, sizes: '360x540', type: 'image/webp' }] }); } catch { /* 無い端末 */ } };

    /** k 番目の語から流す */
    const flow = async (k: number) => {
        const my = ++run.current;
        if (timer.current) window.clearTimeout(timer.current);
        try { window.speechSynthesis?.cancel(); } catch { /* 無い端末 */ }
        let idx = k;
        for (;;) {
            let L = live.current.list;
            if (!L.length) return;
            if (idx >= L.length) { L = shuffle(L); setList(L); live.current.list = L; idx = 0; }   // ひと回りしたら、並びを変えてもう一度
            const c = L[idx];
            setI(idx); media(c);
            setStep('word'); await playSrc(`/duel/voice/w-${c.id}.mp3`, my);
            setStep('think'); await wait(900, my);
            setStep('mean'); await sayJa(c.ja, my);
            setStep('again'); await playSrc(`/duel/voice/w-${c.id}.mp3`, my);
            setStep('say'); await wait(GAPS[live.current.gap], my);
            if (live.current.withLine) { setStep('line'); await playSrc(`/duel/voice/${c.id}.mp3`, my); }
            setStep('rest'); await wait(1100, my);
            setHeard(h => h + 1);
            if (live.current.sec >= live.current.mins * 60) { finish(); return; }
            idx++;
        }
    };
    const finish = () => { run.current++; setOn(false); setView('done'); countStep('listen_done'); try { el.current?.pause(); } catch { /* 無い端末 */ } };
    const start = () => {
        if (chosen.length < 1) return;
        try { localStorage.setItem(SET_KEY, JSON.stringify({ src, mins, gap, withLine, jaVoice, rate })); } catch { /* 保存できなくても流せる */ }
        if (!el.current) el.current = new Audio();
        const L = shuffle(chosen);
        setList(L); live.current.list = L; setSec(0); live.current.sec = 0; setHeard(0); setI(0); setOn(true); setView('play');
        countStep('listen_start'); countStep(`listen_${src === 'mine' ? 'mine' : 'band'}`);
        try { (navigator as Navigator & { wakeLock?: { request: (t: string) => Promise<unknown> } }).wakeLock?.request('screen').catch(() => { /* 無い端末 */ }); } catch { /* 無い端末 */ }
        flow(0);
    };
    const pause = () => { run.current++; if (timer.current) window.clearTimeout(timer.current); setOn(false); try { el.current?.pause(); window.speechSynthesis?.cancel(); } catch { /* 無い端末 */ } };
    const resume = () => { setOn(true); flow(live.current.i); };
    const jump = (d: number) => { const n = live.current.list.length; if (!n) return; setOn(true); flow((live.current.i + d + n) % n); };

    // 通知やイヤホンのボタンで、止める・進める
    useEffect(() => {
        if (view !== 'play' || !('mediaSession' in navigator)) return;
        const ms = navigator.mediaSession;
        try {
            ms.setActionHandler('play', resume); ms.setActionHandler('pause', pause);
            ms.setActionHandler('nexttrack', () => jump(1)); ms.setActionHandler('previoustrack', () => jump(-1));
        } catch { /* 無い端末 */ }
        return () => { try { (['play', 'pause', 'nexttrack', 'previoustrack'] as const).forEach(a => ms.setActionHandler(a, null)); } catch { /* 無い端末 */ } };
    }, [view]);   // eslint-disable-line react-hooks/exhaustive-deps

    const c = list[i];
    const chip = (active: boolean): CSSProperties => ({ border: `1.5px solid ${active ? GOLD : 'rgba(255,255,255,.28)'}`, background: active ? 'rgba(246,200,95,.18)' : 'transparent', color: active ? '#FFF6C8' : 'rgba(255,255,255,.78)', fontWeight: 800, fontSize: 14, borderRadius: 999, padding: '8px 14px', cursor: 'pointer' });
    const label: CSSProperties = { fontSize: 12, fontWeight: 900, letterSpacing: 3, color: GOLD, margin: '22px 0 8px' };
    const showMean = step !== 'word' && step !== 'think';
    const stepJa: Record<Step, string> = { word: '聞く', think: '意味は？', mean: '意味', again: 'もう一度', say: '口に出す', line: '例文', rest: '' };

    return (
        <div data-listen={view} style={{ minHeight: '100dvh', background: 'radial-gradient(circle at 50% 0%, #1E2A52 0%, #0B0F24 50%, #05040A 100%)', color: '#fff', fontFamily: '"Hiragino Sans", "Yu Gothic", system-ui, sans-serif' }}>
            <div style={{ maxWidth: 560, margin: '0 auto', padding: '22px 16px 40px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <a href="/english/duel" style={{ color: 'rgba(255,255,255,.7)', fontSize: 13, textDecoration: 'none' }}>‹ ゲームへ</a>
                    <div style={{ fontFamily: serif, fontWeight: 900, letterSpacing: 4, color: GOLD, fontSize: 14 }}>WORD DUEL</div>
                </div>

                {view === 'pick' && (
                    <div>
                        <h1 style={{ fontFamily: serif, fontSize: 30, margin: '26px 0 6px', color: '#FFF6C8' }}>聞き流し</h1>
                        <p style={{ fontSize: 14.5, lineHeight: 1.8, color: 'rgba(255,255,255,.8)', margin: 0 }}>覚えたい語だけを、流しっぱなしにする。単語、意味、例文の順。もう覚えた語は出ない。</p>

                        <div style={label}>何を流す</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                            <button data-src="mine" disabled={mine.length < 1} onClick={() => setSrc('mine')} style={{ ...chip(src === 'mine'), opacity: mine.length < 1 ? 0.4 : 1 }}>いま鍛えている語 {mine.length}</button>
                            {BANDS.map(b => <button key={b} data-src={b} onClick={() => setSrc(b)} style={chip(src === b)}>{b}点の語 {pool(b).length}</button>)}
                        </div>
                        {mine.length < 1 && <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,.6)', marginTop: 8 }}>対戦をすると、「いま鍛えている語」にその語が入る。</div>}

                        <div style={label}>長さ</div>
                        <div style={{ display: 'flex', gap: 8 }}>{[10, 30, 60].map(m => <button key={m} data-mins={m} onClick={() => setMins(m)} style={chip(mins === m)}>{m}分</button>)}</div>

                        <div style={label}>口に出す間</div>
                        <div style={{ display: 'flex', gap: 8 }}>{([['short', '短い'], ['mid', 'ふつう'], ['long', '長い']] as const).map(([k, t]) => <button key={k} onClick={() => setGap(k)} style={chip(gap === k)}>{t}</button>)}</div>

                        <div style={label}>流し方</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                            <button onClick={() => setWithLine(v => !v)} style={chip(withLine)}>例文も流す</button>
                            <button onClick={() => setJaVoice(v => !v)} style={chip(jaVoice)}>意味を日本語で言う</button>
                            {[0.8, 1, 1.2, 1.5, 1.8, 2].map(r => <button key={r} onClick={() => setRate(r)} style={chip(rate === r)}>速さ {r}</button>)}
                        </div>
                        <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,.6)', marginTop: 8, lineHeight: 1.7 }}>意味の日本語は、端末の読み上げで言う。画面を消している間は、言わずに間だけ空く。</div>

                        <button data-act="listen-start" disabled={chosen.length < 1} onClick={start} style={{ marginTop: 28, width: '100%', border: 'none', borderRadius: 16, padding: '16px 0', fontSize: 19, fontWeight: 900, letterSpacing: 2, cursor: 'pointer', color: '#2A1F08', background: 'linear-gradient(180deg, #FFF6C8, #F6C85F)', boxShadow: '0 6px 24px rgba(246,200,95,.45)', opacity: chosen.length < 1 ? 0.4 : 1 }}>
                            {chosen.length} 語を、{mins}分流す
                        </button>
                    </div>
                )}

                {view === 'play' && c && (
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'rgba(255,255,255,.7)', marginTop: 20 }}>
                            <span data-listen-heard>{heard} 語</span>
                            <span data-listen-time>{fmt(sec)} / {mins}:00</span>
                        </div>
                        <div style={{ height: 4, borderRadius: 2, background: 'rgba(255,255,255,.15)', marginTop: 6, overflow: 'hidden' }}><div style={{ height: '100%', width: `${Math.min(100, (sec / (mins * 60)) * 100)}%`, background: GOLD }} /></div>

                        <div style={{ margin: '26px auto 0', width: 'min(58vw, 240px)', aspectRatio: '2 / 3', borderRadius: 16, border: `3px solid ${GOLD}`, backgroundImage: `url(/duel/art-s/card-${c.id}.webp)`, backgroundSize: 'cover', backgroundPosition: 'center', boxShadow: '0 10px 34px rgba(0,0,0,.6), 0 0 24px rgba(246,200,95,.35)' }} />
                        <div data-listen-step={step} style={{ marginTop: 14, height: 22, fontSize: 12, fontWeight: 900, letterSpacing: 4, color: step === 'say' ? '#34D399' : GOLD }}>{stepJa[step]}</div>
                        <div data-listen-word style={{ fontFamily: serif, fontWeight: 900, fontSize: 'clamp(34px, 11vw, 56px)', lineHeight: 1.1, color: '#FFF6C8' }}>{c.word}</div>
                        <div style={{ minHeight: 30, marginTop: 6, fontSize: 20, fontWeight: 800, opacity: showMean ? 1 : 0, transition: 'opacity .25s' }}>{c.ja}</div>
                        <div style={{ minHeight: 76, marginTop: 12, opacity: step === 'line' || step === 'rest' ? 1 : 0.0, transition: 'opacity .25s' }}>
                            <div style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 16.5, lineHeight: 1.5 }}>{c.line}</div>
                            <div style={{ fontSize: 13, color: 'rgba(255,255,255,.75)', marginTop: 4 }}>{c.lineJa}</div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, marginTop: 14 }}>
                            <button data-act="listen-prev" onClick={() => jump(-1)} style={{ ...chip(false), padding: '10px 16px' }}>‹ 前</button>
                            <button data-act="listen-toggle" onClick={on ? pause : resume} style={{ width: 84, height: 84, borderRadius: '50%', border: 'none', cursor: 'pointer', fontSize: 16, fontWeight: 900, color: '#2A1F08', background: 'linear-gradient(180deg, #FFF6C8, #F6C85F)', boxShadow: '0 6px 24px rgba(246,200,95,.45)' }}>{on ? '止める' : '流す'}</button>
                            <button data-act="listen-next" onClick={() => jump(1)} style={{ ...chip(false), padding: '10px 16px' }}>次 ›</button>
                        </div>
                        <button data-act="listen-end" onClick={finish} style={{ marginTop: 22, background: 'none', border: 'none', color: 'rgba(255,255,255,.6)', fontSize: 13, textDecoration: 'underline', cursor: 'pointer' }}>ここで終わる</button>
                    </div>
                )}

                {view === 'done' && (
                    <div style={{ textAlign: 'center', paddingTop: 60 }}>
                        <div style={{ fontFamily: serif, fontSize: 28, color: '#FFF6C8' }}>{heard} 語を、{fmt(sec)} 聞いた。</div>
                        <p style={{ fontSize: 14.5, lineHeight: 1.9, color: 'rgba(255,255,255,.8)', marginTop: 14 }}>聞いた語は、対戦で出すと定着する。</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 26, alignItems: 'center' }}>
                            <a data-act="listen-game" href="/english/duel" onClick={() => countStep('listen_to_game')} style={{ display: 'block', width: 'min(100%, 320px)', borderRadius: 14, padding: '14px 0', fontSize: 17, fontWeight: 900, color: '#2A1F08', background: 'linear-gradient(180deg, #FFF6C8, #F6C85F)', textDecoration: 'none' }}>対戦する</a>
                            <button data-act="listen-again" onClick={() => setView('pick')} style={{ ...chip(false), width: 'min(100%, 320px)', padding: '12px 0' }}>もう一度流す</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

/** いま鍛えている語: デッキ・控え・戦利品にある語と、対戦で外したことのある語。もう手の内の語(掌握・殿堂)は入れない */
function mineOf(cards: LCard[], p: Prog): LCard[] {
    const w = p.words || {};
    const has = (id: string) => { const s = w[id]; return !!s && (s.k || (s.ok?.length || 0) >= 1); };
    const ids = new Set<string>([...(p.deck || []), ...(p.bench || []), ...(p.loot || []), ...Object.keys(w).filter(id => (w[id].miss || 0) > 0)]);
    return cards.filter(c => ids.has(c.id) && !has(c.id));
}
