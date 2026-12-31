'use client';
import { useEffect, useRef, useState } from 'react';
import { BONNO, TOTAL } from './bonno';
import { audio, bell } from './sound';
import '../muzai.css';
import './kane.css';

/**
 * 英語で聞く、除夜の鐘。開いたら、見ているだけでいい中継。
 * 本番: 大晦日の 22:13 から1分に1打。107打めが 23:59、108打めが年が明けた瞬間。時計で決まるので、だれが開いても同じ1打が同じ時に鳴る。
 * 本番の前は「試し撞き」、年が明けたあとは「録画」として、同じ108打が8秒に1打で回り続ける。
 * 1打 = 煩悩が1つ出て、鐘が鳴り、英語が出る。押す物は「音を出す」だけ。何も送らない。
 */
const NEW_YEAR = Date.parse('2027-01-01T00:00:00+09:00'), GAP = 60_000, FIRST = NEW_YEAR - (TOTAL - 1) * GAP, LOOP = 8000, EN_AT = 2600;
const NOTES = [98, 110, 123.5, 147, 165];
type Now = { mode: 'pre' | 'live' | 'after'; k: number; since: number; next: number };
const at = (t: number): Now => {
    if (t >= FIRST && t < NEW_YEAR + GAP) { const k = Math.min(TOTAL, Math.floor((t - FIRST) / GAP) + 1), since = t - (FIRST + (k - 1) * GAP); return { mode: 'live', k, since, next: k < TOTAL ? GAP - since : 0 }; }
    const i = Math.floor(t / LOOP); return { mode: t < FIRST ? 'pre' : 'after', k: (i % TOTAL) + 1, since: t - i * LOOP, next: LOOP - (t - i * LOOP) };
};
const mmss = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)); return s >= 3600 ? `${Math.floor(s / 3600)}時間${Math.floor(s / 60) % 60}分` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const step = (s: string) => { try { const k = `muzai:c:kane_${s}`; if (localStorage.getItem(k)) return; localStorage.setItem(k, '1'); void fetch('/duel-count', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ step: `muzai_kane_${s}` }) }).catch(() => {}); } catch { /* 数えられなくても続く */ } };
function speak(en: string) {
    try {
        const s = window.speechSynthesis, u = new SpeechSynthesisUtterance(en), all = s.getVoices().filter((x) => x.lang.replace('_', '-').startsWith('en-US'));
        u.lang = 'en-US'; u.rate = .9; const v = all.find((x) => /natural|google|samantha|aria|jenny/i.test(x.name)) || all[0]; if (v) u.voice = v;
        s.cancel(); s.speak(u);
    } catch { /* 声の無い端末 */ }
}

export default function Kane() {
    const [now, setNow] = useState<Now | null>(null), [sound, setSound] = useState(false);
    const last = useRef(''), said = useRef(''), on = useRef(false);
    useEffect(() => {
        step('open'); try { window.speechSynthesis?.getVoices(); } catch { /* なし */ }
        const tick = () => {
            const n = at(Date.now()), key = `${n.mode}${n.k}`; setNow(n);
            if (last.current !== key) { const first = !last.current; last.current = key; if (on.current && (!first || n.since < 1500)) bell(n.k === TOTAL ? 82 : NOTES[(n.k * 7) % 5], n.mode === 'live' ? (n.k === TOTAL ? 1 : .8) : .45); if (n.mode === 'live' && n.k === TOTAL) step('done'); }
            if (n.since >= EN_AT && said.current !== key) { const late = n.since > EN_AT + 1500; said.current = key; if (on.current && !late) speak(BONNO[n.k - 1].en); }
        };
        tick(); const id = setInterval(tick, 200); return () => clearInterval(id);
    }, []);
    const toggle = () => {
        const v = !sound; setSound(v); on.current = v;
        if (v) { audio(); step('sound'); if (now) { bell(NOTES[(now.k * 7) % 5], .4); if (now.since >= EN_AT) speak(BONNO[now.k - 1].en); } } else { try { window.speechSynthesis.cancel(); } catch { /* なし */ } }
    };
    if (!now) return <main className="mz mk"><div className="mz-art" aria-hidden><i /><i /></div></main>;
    const { mode, k, since, next } = now, b = BONNO[k - 1], open = since >= EN_AT, end = mode === 'live' && k === TOTAL;

    return (
        <main className={`mz mk ${(end && open) || mode === 'after' ? 'mz-dawn' : ''}`}>
            <div className="mz-art" aria-hidden><i /><i /></div>
            <div className="mz-in">
                <section className="mk-home">
                    <p className="mk-tag"><i className={mode === 'live' ? 'live' : ''} />{mode === 'live' ? '中継' : mode === 'pre' ? `試し撞き 本番まで ${mmss(FIRST - Date.now())}` : '録画 2026年の除夜の鐘'}</p>
                    <h1 key={`${mode}${k}`} className="mk-ring">除夜の<b>鐘</b></h1>
                    <div className="mk-card" key={`c${mode}${k}`} aria-live="polite">
                        <p className="mk-no">第{k}打<span> / {TOTAL}</span></p>
                        <h2 className="mk-ja">{b.ja}</h2>
                        <p className={`mk-en ${open ? 'on' : ''}`}>{b.en}</p>
                        {b.line && <p className="mk-line">「{b.line}」</p>}
                    </div>
                    {end && open ? <p className="mk-all">全員、無罪。</p>
                        : <p className="mz-say">{mode === 'live' ? (k < TOTAL ? `次の1打まで ${mmss(next)}` : '年が、明けました。') : mode === 'pre' ? '大晦日の22時13分から、1分に1打。108打めは、年が明ける瞬間です。' : '年は、明けました。今年も見ていい。'}</p>}
                    <ol className="mk-wall" aria-label={`108打のうち、第${k}打`}>{BONNO.map((_, i) => <li key={i}><i className={`${i + 1 < k ? 'on' : ''} ${i + 1 === k ? 'me' : ''}`} /></li>)}</ol>
                    <button className={`mz-btn ${sound ? 'mz-sub' : 'mz-red'}`} onClick={toggle} aria-pressed={sound}>{sound ? '音を消す' : '音を出す(鐘と、英語の声)'}</button>
                    <a className="mz-btn mz-sub" href="/muzai?from=kane">見た動画を、裁いてほしい人へ</a>
                    <p className="mz-tiny">煩悩を1つ、英語で1打。見ているだけで、108個。だれが開いても、同じ時に同じ1打が鳴ります。登録なし、無料。</p>
                </section>
            </div>
        </main>
    );
}
