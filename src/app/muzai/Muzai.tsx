'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SHELF, type Ex } from './shelf';
import { verdictImage } from './paper';
import './muzai.css';

/**
 * YouTube無罪。日本語の動画を見た罪悪感を裁く。
 * 門 → 証拠(言った瞬間を流す → 英語で言う → 答え) → 判決文。言えなかった分は「執行猶予」で、次の日にまた出る。
 * 記録はこの端末の localStorage だけ。サーバーに送るのは、本人が書いた自白か、貼った文字起こしだけ(残さない)。
 */
type Case = { v: string; title: string; who: string; say: string; ex: Ex[]; own: boolean; again?: boolean };
type Wait = Ex & { v: string; due: string };
type Book = { total: number; wait: Wait[] };
type Scene = 'gate' | 'shelf' | 'confess' | 'busy' | 'open' | 'trial' | 'verdict';
const KEY = 'muzai:v1', SITE = 'https://www.toniolab.com/muzai';
const day = (n = 0) => { const d = new Date(Date.now() + n * 86400e3); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const load = (): Book => { try { const b = JSON.parse(localStorage.getItem(KEY) || 'null'); return b && Array.isArray(b.wait) ? b : { total: 0, wait: [] }; } catch { return { total: 0, wait: [] }; } };
const save = (b: Book) => { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch { /* 残せなくても裁判は続く */ } };
const step = (s: string) => { try { const k = `muzai:c:${s}`; if (localStorage.getItem(k)) return; localStorage.setItem(k, '1'); void fetch('/duel-count', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ step: `muzai_${s}` }) }).catch(() => {}); } catch { /* 数えられなくても続く */ } };
const vid = (u: string) => u.match(/(?:v=|youtu\.be\/|shorts\/|live\/|embed\/)([\w-]{11})/)?.[1] || (/^[\w-]{11}$/.test(u.trim()) ? u.trim() : '');
const clock = (t: number) => `${t >= 3600 ? `${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}` : Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
const flat = (s: string) => s.replace(/[\s、。?!?!「」『』…・,.]/g, '');
/** 貼られた文字起こし。時刻(0:05 / 1:02:03)があれば拾い、本文だけにする */
function script(raw: string) {
    let t = 0, text = '', key = ''; const at: number[] = [];
    for (const l of raw.split(/\n/)) {
        const m = l.trim().match(/^(?:(\d+):)?(\d{1,2}):(\d{2})(?:\s+|$)(.*)$/);
        if (m) t = +(m[1] || 0) * 3600 + +m[2] * 60 + +m[3];
        const s = (m ? m[4] : l).replace(/^\d+\s*(時間|分|秒)[\d\s時間分秒、]*/, '').trim();
        if (!s) continue;
        text += s + ' '; const f = flat(s); key += f; for (let i = 0; i < f.length; i++) at.push(t);
    }
    return { text: text.trim(), find: (line: string) => { const i = key.indexOf(flat(line)); return i >= 0 && at[i] > 0 ? at[i] : undefined; } };
}
function speak(en: string) {
    try {
        const s = window.speechSynthesis, u = new SpeechSynthesisUtterance(en), all = s.getVoices().filter((x) => x.lang.replace('_', '-').startsWith('en-US'));
        u.lang = 'en-US'; u.rate = .95; const v = all.find((x) => /natural|google|samantha|aria|jenny/i.test(x.name)) || all[0]; if (v) u.voice = v;
        s.cancel(); s.speak(u);
    } catch { /* 声の無い端末 */ }
}

export default function Muzai() {
    const [scene, setScene] = useState<Scene>('gate'), [c, setC] = useState<Case | null>(null), [book, setBook] = useState<Book>({ total: 0, wait: [] });
    const [i, setI] = useState(0), [shown, setShown] = useState(false), [play, setPlay] = useState(0), [got, setGot] = useState<boolean[]>([]);
    const [url, setUrl] = useState(''), [film, setFilm] = useState<{ v: string; title: string; who: string } | null>(null), [said, setSaid] = useState(['', '', '']), [paste, setPaste] = useState(''), [full, setFull] = useState(false), [err, setErr] = useState('');
    const [img, setImg] = useState(''), [note, setNote] = useState(''); const blob = useRef<Blob | null>(null), top = useRef<HTMLDivElement>(null);
    const due = useMemo(() => book.wait.filter((w) => w.due <= day()), [book]);

    const begin = useCallback((k: Case) => { setC(k); setI(0); setGot([]); setShown(false); setPlay(0); setImg(''); setNote(''); blob.current = null; setScene('open'); step(k.own ? 'own' : k.again ? 'again' : 'sample'); }, []);
    useEffect(() => {
        setBook(load()); step('open'); try { window.speechSynthesis?.getVoices(); } catch { /* なし */ }
        const s = SHELF.find((x) => x.v === new URLSearchParams(location.search).get('v')); if (s) begin({ ...s, own: false });
    }, [begin]);
    useEffect(() => { top.current?.scrollTo(0, 0); }, [scene, i]);
    useEffect(() => {
        const v = vid(url); if (!v) { setFilm(null); return; }
        let live = true; setFilm({ v, title: '', who: '' });
        fetch(`/muzai/title?v=${v}`).then((r) => r.json()).then((j) => { if (live) setFilm({ v, title: j.ok ? j.title : '', who: j.ok ? j.who : '' }); }).catch(() => {});
        return () => { live = false; };
    }, [url]);

    const plead = async () => {
        setErr(''); const lines = said.map((x) => x.trim()).filter(Boolean), sc = full ? script(paste) : null;
        if (full ? (sc?.text.length || 0) < 200 : !lines.length) { setErr(full ? '文字起こしが、短すぎます。' : '1つは、自白してください。'); return; }
        setScene('busy');
        try {
            const r = await fetch('/muzai/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ title: film?.title || '', ...(sc ? { script: sc.text.slice(0, 14000) } : { said: lines }) }) });
            const j = await r.json();
            if (!r.ok || !j.rows?.length) { setErr(r.status === 429 ? '本日の法廷は、満員です。見本の裁判は開いています。' : j.say || '裁判長が、席を外しています。もう一度お願いします。'); setScene('confess'); return; }
            begin({ v: film?.v || '', title: film?.title || '', who: film?.who || '', say: j.say, own: true, ex: (j.rows as Ex[]).map((x) => ({ ...x, t: sc?.find(x.line || '') })) });
        } catch { setErr('回線が、切れました。もう一度お願いします。'); setScene('confess'); }
    };
    const judge = (ok: boolean) => {
        if (!c) return;
        const g = [...got, ok]; setGot(g); setShown(false); setPlay(0); try { window.speechSynthesis.cancel(); } catch { /* なし */ }
        if (g.length < c.ex.length) { setI(i + 1); return; }
        const b = load(), ids = new Set(c.ex.map((x) => x.en)), kept = b.wait.filter((w) => !ids.has(w.en));
        const late = c.ex.filter((_, k) => !g[k]).map((x) => ({ ja: x.ja, line: x.line, en: x.en, t: x.t, v: (x as Partial<Wait>).v || c.v, due: day(1) }));
        const n = { total: b.total + g.filter(Boolean).length, wait: [...kept, ...late].slice(-60) };
        save(n); setBook(n); setScene('verdict'); step('done'); if (c.again) step('day2');
        void verdictImage({ title: c.again ? '' : c.title, rows: c.ex.map((x, k) => ({ ja: x.ja, en: x.en, ok: g[k] })), date: day() }).then((x) => { blob.current = x; setImg(URL.createObjectURL(x)); }).catch(() => {});
    };
    const ok = got.filter(Boolean).length, x = c?.ex[i], v = (x as Partial<Wait> | undefined)?.v || c?.v || '';
    const best = c?.ex.find((_, k) => got[k]) || c?.ex[0];
    const link = c && !c.own && !c.again ? `${SITE}?v=${c.v}` : SITE;
    const words = c ? `【判決】無罪\n\n${c.title ? `「${c.title.slice(0, 34)}${c.title.length > 34 ? '…' : ''}」を見た罪悪感が、` : '日本語のYouTubeを見た罪悪感が、'}英語${c.ex.length}個になった。\n\n${best?.ja} → ${best?.en}\n\n` : '';
    const copy = async () => { try { if (!blob.current) return; await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob.current })]); setNote('画像をコピーしました。'); } catch { setNote('この端末では、画像を長押しで保存してください。'); } };
    const share = async () => {
        step('share'); const f = blob.current && new File([blob.current], 'muzai.png', { type: 'image/png' });
        if (f && navigator.maxTouchPoints > 0 && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], text: words + link }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; } }
        window.open(`https://x.com/intent/post?text=${encodeURIComponent(words)}&url=${encodeURIComponent(link)}`, '_blank', 'noopener');
    };

    return (
        <main className={`mz ${scene === 'verdict' ? 'mz-dawn' : ''} at-${scene}`}>
            <div className="mz-art" aria-hidden><i /><i /></div>
            <div className="mz-in" ref={top}>
                {scene === 'gate' && <section className="mz-low">
                    <h1>YouTube<b>無罪</b></h1>
                    <p className="mz-say">今夜も、日本語の動画を見ましたね。</p>
                    {due.length > 0 && <button className="mz-btn mz-red" onClick={() => begin({ v: '', title: '', who: '', say: '約束どおり、来ましたね。', own: false, again: true, ex: due.slice(0, 5) })}>執行猶予中の{Math.min(5, due.length)}件を裁く</button>}
                    <button className={`mz-btn ${due.length ? 'mz-sub' : 'mz-red'}`} onClick={() => setScene('confess')}>見た動画を自白する</button>
                    <button className="mz-btn mz-sub" onClick={() => setScene('shelf')}>よその裁判を見る</button>
                    <a className="mz-btn mz-sub" href="/muzai/kane?from=muzai">除夜の鐘を、英語で撞く</a>
                    <p className="mz-tiny">{book.total > 0 ? `これまでに、${book.total}個が英語になりました。` : '1分で終わります。登録なし、無料。'}</p>
                </section>}

                {scene === 'shelf' && <section className="mz-sheet">
                    <Back on={() => setScene('gate')} /><h2>どの動画を見た罪にしますか</h2>
                    <ul className="mz-shelf">{SHELF.map((s) => <li key={s.v}><button onClick={() => begin({ ...s, own: false })}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`https://i.ytimg.com/vi/${s.v}/mqdefault.jpg`} alt="" loading="lazy" width={320} height={180} /><span><b>{s.title}</b><small>{s.who}</small></span></button></li>)}</ul>
                </section>}

                {scene === 'confess' && <section className="mz-sheet">
                    <Back on={() => setScene('gate')} /><h2>{full ? '全証拠を出す' : '耳に残った日本語を、自白する'}</h2>
                    <label>見た動画の URL<em>なくても開廷できます</em><input value={url} onChange={(e) => setUrl(e.target.value)} inputMode="url" placeholder="https://youtu.be/..." /></label>
                    {film?.title && <p className="mz-film">{film.title}</p>}
                    {!full ? <>
                        <fieldset><legend>うろ覚えで大丈夫です</legend>{said.map((s, k) => <input key={k} value={s} maxLength={60} aria-label={`${k + 1}つめの自白`} placeholder={['それ、裏目に出たわ', '真に受けるなよ', 'もう引きずってない'][k]} onChange={(e) => setSaid(said.map((o, n) => (n === k ? e.target.value : o)))} />)}</fieldset>
                    </> : <label>文字起こし<em>動画の説明欄 → 文字起こしを表示 → 全部選んでコピー</em><textarea value={paste} onChange={(e) => setPaste(e.target.value)} rows={7} placeholder={'0:12\n善意でやったことが裏目に出て…'} /></label>}
                    {err && <p className="mz-err" role="alert">{err}</p>}
                    <button className="mz-btn mz-red" onClick={plead}>開廷</button>
                    <button className="mz-link" onClick={() => { setFull(!full); setErr(''); }}>{full ? '思い出した言葉だけで自白する' : 'パソコンの方: 文字起こしを貼って、5つ選んでもらう'}</button>
                </section>}

                {scene === 'busy' && <section className="mz-low mz-wait" aria-live="polite"><p className="mz-say">証拠を、調べています。</p><span className="mz-dots"><i /><i /><i /></span></section>}

                {scene === 'open' && c && <section className="mz-low">
                    {c.title && <p className="mz-tiny">罪状 「{c.title}」を見た</p>}
                    <p className="mz-say mz-big">{c.say}</p>
                    <button className="mz-btn mz-red" onClick={() => setScene('trial')}>{c.ex.length}つの証拠を見る</button>
                </section>}

                {scene === 'trial' && c && x && <section className="mz-low mz-paper" key={i}>
                    <p className="mz-no">証拠 {i + 1}<span> / {c.ex.length}</span></p>
                    {v && x.t !== undefined && (play ? <div className="mz-tv"><iframe key={play} title="言った瞬間" allow="autoplay; encrypted-media" src={`https://www.youtube-nocookie.com/embed/${v}?start=${Math.max(0, x.t - 2)}&end=${x.t + 7}&autoplay=1&playsinline=1&rel=0`} /></div>
                        : <button className="mz-tv mz-still" style={{ backgroundImage: `url(https://i.ytimg.com/vi/${v}/hqdefault.jpg)` }} onClick={() => { setPlay(Date.now()); step('scene'); }}><span>{clock(x.t)} 言った瞬間を見る</span></button>)}
                    <h2 className="mz-ja">{x.ja}</h2>
                    {x.line && flat(x.line) !== flat(x.ja) && <p className="mz-line">「{x.line}」</p>}
                    {!shown ? <><p className="mz-ask">英語で、言ってください。</p><button className="mz-btn mz-ink" onClick={() => { setShown(true); setPlay(0); speak(x.en); }}>言った。答えを見る</button></>
                        : <><button className="mz-en" onClick={() => speak(x.en)} aria-label={`${x.en} もう一度聞く`}>{x.en}<small>もう一度聞く</small></button>
                            <div className="mz-two"><button className="mz-btn mz-sub2" onClick={() => judge(false)}>言えなかった</button><button className="mz-btn mz-red" onClick={() => judge(true)}>言えた</button></div></>}
                </section>}

                {scene === 'verdict' && c && <section className="mz-end">
                    <p className="mz-tiny">判決</p><h1 className="mz-stamp">無罪</h1>
                    <p className="mz-say">{ok === c.ex.length ? '全部、言えました。今夜も見てください。' : ok === 0 ? '見た時間は、英語になりました。続きは、明日。' : `${ok}つ、言えました。今夜も見てください。`}</p>
                    {ok < c.ex.length && <p className="mz-hold">言えなかった{c.ex.length - ok}つは、執行猶予。明日、もう一度裁きます。</p>}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {img ? <img className="mz-doc" src={img} alt={`判決文 ${c.ex.map((q) => `${q.ja} ${q.en}`).join('、')}`} /> : <div className="mz-doc mz-blank" />}
                    <button className="mz-btn mz-red" onClick={share}>判決文を見せびらかす</button>
                    <div className="mz-two"><button className="mz-btn mz-sub" onClick={copy}>画像をコピー</button><a className="mz-btn mz-sub" href={img || undefined} download="youtube-muzai.png">画像を保存</a></div>
                    {note && <p className="mz-tiny" role="status">{note}</p>}
                    <button className="mz-btn mz-sub" onClick={() => { setScene('gate'); setC(null); setSaid(['', '', '']); setUrl(''); setPaste(''); }}>次の罪へ</button>
                    <p className="mz-tiny"><a href="/sion?from=muzai">裁判長は、ふだん英文を1つ直しています</a></p>
                </section>}
            </div>
        </main>
    );
}
const Back = ({ on }: { on: () => void }) => <button className="mz-back" onClick={on}>もどる</button>;
