'use client';
/* eslint-disable @next/next/no-img-element -- 絵はもう webp に縮めてある */

/**
 * シオンの書庫(だれでも使える版)。
 * 1日に1文だけ。シオンが1か所だけ直し、手帳に書き、次に来た日に同じ所を別の文で聞く。これが芯。
 * 来た日ごとに手帳へ線が1本ふえ、決まった本数でシオンの話が1枚ずつ開く。線は減らない。
 * 手帳は、この端末の中だけ。旅と漫画の記録も同じ住所なので読める(know.ts)。直しは ask/route.ts。
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import LEAVES from './leaves.json';
import LINES from './lines.json';
import { look, type Know } from './know';
import { clean, EMPTY, merge, type Aim, type Book, type Note } from './book';

type Leaf = (typeof LEAVES)[number];
type Line = keyof typeof LINES;
type Fix = { ok: boolean; fixed: string; fix: string; point: string; why: string; say: string; note: string; next: string; hint: string; k: string };
type Scene = 'load' | 'cover' | 'name' | 'aim' | 'task' | 'read' | 'fix' | 'end' | 'book';

const KEY = 'sion:v1', MUTE = 'sion:mute', LOCK = 'sion:k';
const AIMS: [Aim, string, string][] = [['talk', '話すと、止まる', '話すと止まる'], ['listen', '聞きとれない', '聞きとれない'], ['word', '単語が出てこない', '単語が出てこない'], ['score', '試験の点がいる', '試験の点がいる']];
const FIRST: Record<Aim, [string, string]> = {
    talk: ['きのうの夜、友だちと電話で話しました。', 'talk with / on the phone'],
    listen: ['電車が遅れて、駅で30分待ちました。', 'the train / wait for 30 minutes'],
    word: ['このコーヒー、思ったより苦いです。', 'bitter / than I'],
    score: ['会議は、来週の火曜日に変更されました。', 'the meeting / next Tuesday'],
};
const MANGA = '/english/home/manga/', GAME = '/word-duel/first', GAME_ON = '/word-duel/quest';
const SERIF = '"Yu Mincho", "YuMincho", "Hiragino Mincho ProN", "Noto Serif JP", serif', ROMAN = 'Georgia, "Times New Roman", serif';

const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const md = (d: string) => `${Number(d.slice(5, 7))}.${Number(d.slice(8, 10))}`;
const plain = (t: string) => t.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
/** 何人が、どこまで来たか。段の名前だけを、1つの端末から1回だけ送る */
const step = (s: string) => { try { const k = `sion:c:${s}`; if (localStorage.getItem(k)) return; localStorage.setItem(k, '1'); void fetch('/duel-count', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ step: `sion_${s}` }) }).catch(() => {}); } catch { /* 数えられなくても続く */ } };

/** 話す顔: 絵の名前 → 口の場所 [左, 上, 幅, 高さ, 口の絵の頭](元の絵 1024x1536 の中) */
const LIPS: Record<string, [number, number, number, number, string]> = {
    base: [480, 476, 132, 78, ''], teach: [466, 460, 150, 100, 'teach-'], serious: [439, 471, 150, 100, 'serious-'], shy: [460, 483, 150, 100, 'shy-'], nod: [466, 510, 150, 100, 'nod-'],
};

const CSS = `
.sh{position:fixed;inset:0;z-index:99990;display:flex;flex-direction:column;overflow-y:auto;background:#FBF6E6;color:#1C1917;font-family:${SERIF};-webkit-font-smoothing:antialiased}
.sh *{box-sizing:border-box}.sh p,.sh h1,.sh h2,.sh ul{margin:0;padding:0}.sh button{font-family:inherit;color:inherit;cursor:pointer}
.sh-art{position:relative;flex:none;height:46svh;overflow:hidden;background:#1d1613;container-type:size}
.sh-low{height:35svh}
.sh-pic{position:absolute;top:0;left:50%;width:max(100cqw,66.7cqh);aspect-ratio:2/3;transform:translateX(-50%);animation:sh-breathe 8s ease-in-out infinite;transform-origin:50% 60%}
.sh-art{transition:height .5s ease}
.sh-pic img{position:absolute;max-width:none}
.sh-full{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;animation:sh-push 14s ease-out both}
.sh-page{display:flex;flex:1;flex-direction:column;width:100%;max-width:560px;margin:0 auto;padding:20px 24px calc(24px + env(safe-area-inset-bottom))}
.sh-say{font-size:18px;line-height:1.95;text-wrap:pretty;animation:sh-in .7s ease both}
.sh-go{display:flex;width:100%;min-height:56px;align-items:center;justify-content:center;border:0;border-radius:999px;background:linear-gradient(#E3C35A,#C9A227);font-size:17px;font-weight:600;letter-spacing:.06em;color:#1C1917;box-shadow:0 14px 24px -14px rgba(150,110,20,.8);text-decoration:none}
.sh-go:disabled{opacity:.45;box-shadow:none;cursor:default}
.sh-sub{display:inline-flex;min-height:44px;align-items:center;border:0;background:none;padding:0 4px;font-size:14px;color:#57534E!important;text-decoration:underline;text-decoration-color:#D4AF37;text-underline-offset:5px}
.sh-pick{display:block;width:100%;min-height:54px;border:1px solid #E2D5AE;border-radius:14px;background:#FFFDF6;padding:0 18px;text-align:left;font-size:16px}
.sh-pick:hover{border-color:#C9A227}
.sh-in{width:100%;border:0;border-bottom:1.5px solid #C9A227;border-radius:0;background:transparent;padding:10px 2px;font-size:20px;color:#1C1917;outline:none}
.sh-in:focus{border-bottom-width:2.5px}
.sh textarea.sh-in{font-family:${ROMAN};line-height:1.55;resize:none}
.sh :focus-visible{outline:2px solid #A8862A;outline-offset:3px}
.sh-sound{position:absolute;right:12px;top:calc(10px + env(safe-area-inset-top));z-index:2;min-height:40px;border:1px solid rgba(255,255,255,.45);border-radius:999px;background:rgba(20,14,10,.5);padding:0 14px;font-size:12px;color:#fff!important}
.sh-fix b{font-weight:700;color:#8A6200;box-shadow:inset 0 -9px 0 #F6E3A1}
.sh-you{font-family:${ROMAN};font-size:16px;color:#6B6460;line-height:1.6}
.sh-fix{font-family:${ROMAN};font-size:23px;line-height:1.5}
.sh-row{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;padding:2px 0 4px}.sh-row::-webkit-scrollbar{display:none}
.sh-row button{flex:none;width:86px;border:0;background:none;padding:0;font-size:12px;text-align:center}
.sh-row img{display:block;width:86px;height:112px;object-fit:cover;border-radius:8px;border:1px solid #E3D7B5;margin-bottom:6px}
.sh-note{border-top:1px dashed #E0D2A8;padding:14px 0;list-style:none}
.sh-scratch{stroke-dasharray:1;animation:sh-scratch .5s 1s ease-out both}
.sh-dots i{display:inline-block;width:6px;height:6px;margin-right:6px;border-radius:50%;background:#C9A227;animation:sh-dot 1.2s ease-in-out infinite}.sh-dots i:nth-child(2){animation-delay:.2s}.sh-dots i:nth-child(3){animation-delay:.4s}
@keyframes sh-breathe{50%{transform:translateX(-50%) scale(1.008)}}
@keyframes sh-push{from{transform:scale(1)}to{transform:scale(1.06)}}
@keyframes sh-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes sh-scratch{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes sh-dot{0%,100%{opacity:.25}50%{opacity:1}}
@media(min-width:1024px){.sh{flex-direction:row}.sh-art,.sh-low{width:50%;height:100%;position:sticky;top:0}.sh-page{justify-content:center;padding:48px 56px;min-height:100%;height:max-content}}
@media(prefers-reduced-motion:reduce){.sh-pic,.sh-full,.sh-say,.sh-scratch{animation:none}}
`;

function Lines({ n, fresh }: { n: number; fresh?: boolean }) {
    return (
        <div role="img" aria-label={`線が${n}本`} style={{ display: 'flex', flexWrap: 'wrap', rowGap: 6 }}>
            {Array.from({ length: n }, (_, i) => (
                <svg key={i} width="9" height="24" viewBox="0 0 9 30" preserveAspectRatio="none" aria-hidden style={{ marginRight: i % 5 === 4 ? 9 : 0 }}>
                    <path d={`M${3 + (i * 7) % 3} ${1 + (i * 5) % 4} Q${5 - (i * 3) % 3} 15 ${4 + (i * 11) % 3} ${27 + (i * 3) % 3}`} fill="none" stroke="#6B4E1E" strokeWidth="1.5" strokeLinecap="round" pathLength={1} className={fresh && i === n - 1 ? 'sh-scratch' : ''} />
                </svg>
            ))}
        </div>
    );
}

/** 直した英文。いちばん大事な所だけ印をつける */
function Fixed({ t, fix }: { t: string; fix: string }) {
    const i = fix ? t.toLowerCase().indexOf(fix.toLowerCase()) : -1;
    return <p lang="en" className="sh-fix">{i < 0 ? t : <>{t.slice(0, i)}<b>{t.slice(i, i + fix.length)}</b>{t.slice(i + fix.length)}</>}</p>;
}

export default function Sion() {
    const [scene, setScene] = useState<Scene>('load');
    const [book, setBook] = useState<Book>(EMPTY);
    const [know, setKnow] = useState<Know | null>(null);
    const [from, setFrom] = useState('');
    const [say, setSay] = useState('');
    const [pose, setPose] = useState('base');
    const [mouth, setMouth] = useState(0);
    const [mute, setMute] = useState(false);
    const [text, setText] = useState('');
    const [task, setTask] = useState<{ ja: string; hint: string; word?: string }>({ ja: '', hint: '' });
    const [hint, setHint] = useState(false);
    const [fix, setFix] = useState<Fix | null>(null);
    const [you, setYou] = useState('');
    const [said, setSaid] = useState<'' | 'yes' | 'no'>('');
    const [err, setErr] = useState('');
    const [leaf, setLeaf] = useState<{ l: Leaf; fresh: boolean } | null>(null);
    const [shown, setShown] = useState(0);
    const [mic, setMic] = useState<'none' | 'off' | 'on'>('none');
    /** 手帳をあずけた鍵。空なら、この端末の中だけ */
    const [lock, setLock] = useState('');
    const [kept, setKept] = useState('');
    const [quit, setQuit] = useState(false);
    const lockRef = useRef('');
    const saving = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const audio = useRef<HTMLAudioElement | null>(null);
    const env = useRef<number[]>([]);
    const turn = useRef(0);
    const muteRef = useRef(false);
    const rec = useRef<{ stop: () => void } | null>(null);
    const page = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let b = EMPTY;
        try { b = clean(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* はじめての人として迎える */ }
        try { muteRef.current = localStorage.getItem(MUTE) === '1'; setMute(muteRef.current); } catch { /* 音ありで始める */ }
        const k = look(), f = new URLSearchParams(window.location.search).get('from') || '';
        setBook(b); setKnow(k); setFrom(f);
        // 鍵つきのリンクで来た人、あずけてある人、端末の記録が消えた人は、あずけた手帳を先に取りに行く
        const link = /^#k=([A-Za-z0-9_-]{32})$/.exec(window.location.hash)?.[1] ?? '';
        let mine = ''; try { mine = localStorage.getItem(LOCK) || ''; } catch { /* 鍵なし */ }
        if (link) window.history.replaceState(null, '', window.location.pathname + window.location.search);
        const go1 = link || mine;
        if (!go1 && b.days.length) setScene('cover');
        else {
            const late = setTimeout(() => setScene((x) => (x === 'load' ? 'cover' : x)), go1 ? 5000 : 1500);
            void fetch('/sion/keep', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ op: 'load', k: go1 || undefined }) }).then((r) => (r.ok ? r.json() : null)).then((j) => {
                if (j?.book && j.k) {
                    lockRef.current = j.k; setLock(j.k);
                    setBook((now) => { const m = merge(now, clean(j.book)); try { localStorage.setItem(LOCK, j.k); localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* 今日の分はできる */ } return m; });
                    if (link) step('moved');
                } else if (j && go1) { try { localStorage.removeItem(LOCK); } catch { /* 同じ */ } if (link) setKept('その鍵の手帳は、見つかりませんでした。'); }
                else if (!j && mine) { lockRef.current = mine; setLock(mine); }
            }).catch(() => { if (mine) { lockRef.current = mine; setLock(mine); } }).finally(() => { clearTimeout(late); setScene((x) => (x === 'load' ? 'cover' : x)); });
        }
        const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
        if (w.SpeechRecognition || w.webkitSpeechRecognition) setMic('off');
        step('open'); if (/^(manga|game|kindle|note|x)$/.test(f)) step(`from_${f}`);
        audio.current = new Audio();
    }, []);
    /** あずけた手帳を新しくする。よその端末の分と合わせた物が返ってくる */
    const push = useCallback(async (n: Book, fresh = false) => {
        const r = await fetch('/sion/keep', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ op: 'save', k: fresh ? undefined : lockRef.current, book: n }) });
        if (r.status === 410) { lockRef.current = ''; setLock(''); try { localStorage.removeItem(LOCK); } catch { /* 同じ */ } return false; }
        if (!r.ok) return false;
        const j = await r.json(); lockRef.current = j.k; setLock(j.k);
        try { localStorage.setItem(LOCK, j.k); } catch { /* cookie にも鍵がある */ }
        return true;
    }, []);
    const keep = useCallback((n: Book) => {
        setBook(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* 残せなくても、今日の分はできる */ }
        if (lockRef.current) { clearTimeout(saving.current); saving.current = setTimeout(() => { void push(n).catch(() => { /* 次に書いた時に合う */ }); }, 400); }
    }, [push]);
    const leave = async () => { setKept('あずけています。'); const ok = await push(book, true).catch(() => false); setKept(ok ? '' : 'いま、あずけられませんでした。手帳は、この端末に残っています。'); if (ok) step('keep'); };
    const send1 = async () => {
        const url = `${window.location.origin}/sion#k=${lockRef.current}`;
        try { if (navigator.share && /Android|iPhone|iPad/.test(navigator.userAgent)) { await navigator.share({ title: 'シオンの手帳の鍵', url }); return; } } catch (e) { if (e instanceof Error && e.name === 'AbortError') return; }
        try { await navigator.clipboard.writeText(url); setKept('鍵のリンクをコピーしました。自分あてに送っておいてください。'); } catch { setKept(url); }
    };
    const back = async () => {
        if (!quit) { setQuit(true); return; }
        const ok = await fetch('/sion/keep', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ op: 'drop', k: lockRef.current }) }).then((r) => r.ok).catch(() => false);
        setQuit(false); if (!ok) return setKept('いま、消せませんでした。もう一度、押してください。');
        lockRef.current = ''; setLock(''); try { localStorage.removeItem(LOCK); } catch { /* 同じ */ } setKept('あずけた分を消しました。手帳は、この端末に残っています。');
    };

    /** 声を出す。口は、声の大きさに合わせて動かす */
    const play = useCallback(async (src: string | Blob) => {
        const a = audio.current, me = ++turn.current;
        if (!a || muteRef.current) return;
        a.pause(); env.current = [];
        const url = typeof src === 'string' ? src : URL.createObjectURL(src);
        a.src = url;
        void a.play().catch(() => { /* 音が出せない時は、字だけで進む */ });
        try {
            const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            const buf = typeof src === 'string' ? await (await fetch(url)).arrayBuffer() : await src.arrayBuffer();
            const ctx = new C(), d = await ctx.decodeAudioData(buf), x = d.getChannelData(0), n = Math.floor(d.sampleRate * 0.07);
            void ctx.close();
            const e: number[] = [];
            for (let i = 0; i < x.length; i += n) { let s = 0; for (let j = i; j < Math.min(i + n, x.length); j += 4) s += x[j] * x[j]; e.push(Math.sqrt(s / (n / 4))); }
            const top = Math.max(...e) || 1;
            if (me === turn.current) env.current = e.map((v) => v / top);
        } catch { /* 口が動かなくても、声は出る */ }
    }, []);
    useEffect(() => {
        const t = setInterval(() => {
            const a = audio.current, v = a && !a.paused && !a.ended ? env.current[Math.floor(a.currentTime / 0.07)] ?? 0 : 0;
            setMouth(v > 0.45 ? 2 : v > 0.14 ? 1 : 0);
        }, 70);
        return () => { clearInterval(t); audio.current?.pause(); };
    }, []);
    const speak = useCallback((l: Line, p = 'base') => { setSay(LINES[l]); setPose(p); void play(`/sion/v/${l}.mp3`); }, [play]);
    /** 続けて言う。前の声が終わるか、待ちきれない人が先へ押すまで */
    const go = (s: Scene) => { setErr(''); setScene(s); page.current?.parentElement?.scrollTo(0, 0); };

    const askTask = useCallback(async (b: Book, k: Know | null) => {
        setText(''); setFix(null); setSaid(''); setHint(false);
        if (b.next) return setTask({ ja: b.next, hint: b.hint });
        if (k?.missed.length) {
            try {
                const W = (await import('./words.json')).default as unknown as Record<string, [string, string]>;
                const id = k.missed.find((x) => W[x]);
                if (id) return setTask({ ja: `${W[id][0]}　${W[id][1]}`, hint: '', word: W[id][0] });
            } catch { /* 言葉が読めない時は、ふつうのお題 */ }
        }
        const [ja, h] = FIRST[b.aim || 'talk'];
        setTask({ ja, hint: h });
    }, []);

    const first = book.days.length === 0, t = today(), did = book.days.includes(t);
    const open = LEAVES.filter((l) => l.at <= book.days.length), unread = open.find((l) => l.at > book.read);
    const coming = LEAVES.find((l) => l.at > book.days.length);

    const enter = () => {
        step('door');
        if (first && !book.aim) { speak(from === 'manga' || from === 'kindle' || know?.manga ? 'hello-manga' : from === 'game' || know?.back ? 'hello-game' : 'hello', 'base'); return go('name'); }
        if (did) { speak('done', 'tea'); return go('book'); }
        if (!first) step('back');
        const last = book.days[book.days.length - 1], gap = last ? Math.round((Date.parse(t) - Date.parse(last)) / 864e5) : 1;
        if (book.next) speak(gap > 2 ? 'back-late' : 'back', 'nod'); else speak('task', 'base');
        void askTask(book, know); go('task');
    };
    const named = (name: string) => { keep({ ...book, name: name.trim().slice(0, 20) }); setText(''); speak('trouble', 'listen'); go('aim'); };
    const aimed = (a: Aim) => {
        const n = { ...book, aim: a }; keep(n); step(`aim_${a}`);
        void askTask(n, know);
        if (know?.missed.length) speak('word', 'teach'); else speak(`t-${a}` as Line, a === 'talk' ? 'shy' : a === 'score' ? 'serious' : 'nod');
        go('task');
    };

    const send = async () => {
        const s = text.trim(); if (!s) return;
        rec.current?.stop();
        setYou(s); speak('read', 'think'); go('read'); step('write');
        try {
            const r = await fetch('/sion/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ task: task.word ? `英単語 ${task.word} を使って、自由に1文` : task.ja, text: s, before: book.point, aim: AIMS.find((x) => x[0] === book.aim)?.[2] }) });
            const j = await r.json();
            if (!r.ok) throw new Error(j.error);
            const f = j as Fix;
            setFix(f); setText(''); setSaid(''); setSay(f.say); setPose(f.ok ? 'nod' : 'teach'); go('fix'); step('fix');
            if (!muteRef.current) { const me = turn.current; void fetch('/sion/voice', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ t: f.say, k: f.k }) }).then((v) => (v.ok ? v.blob() : null)).then((v) => { if (v && me === turn.current) void play(v); }).catch(() => { /* 声が無くても、字で読める */ }); }
        } catch (e) {
            const closed = e instanceof Error && e.message === 'closed';
            go('task');
            if (closed) speak('closed', 'downcast'); else { setSay(LINES.task); setPose('base'); setErr('いま、うまく読めませんでした。英文は残っています。もう一度、送ってください。'); }
        }
    };
    const retry = () => { if (!fix) return; const ok = plain(text) === plain(fix.fixed); setSaid(ok ? 'yes' : 'no'); speak(ok ? 'said' : 'close-1', ok ? 'shy' : 'listen'); if (ok) step('again'); };
    /** 今日の分を閉じる。線が1本ふえて、開く1枚があれば、そのあとに出る */
    const close = (l: Line, note?: Note) => {
        const f = note ? fix : null;
        keep({ ...book, days: did ? book.days : [...book.days, t], notes: note ? [note, ...book.notes].slice(0, 200) : book.notes, next: f ? f.next : book.next, hint: f ? f.hint : book.hint, point: f ? (f.ok ? '' : f.point) : book.point });
        speak(l, l === 'end' ? 'write' : 'tea'); step('close'); if (book.days.length === 1) step('close2'); if (book.days.length === 6) step('close7');
        go('end');
    };
    const showLeaf = (l: Leaf, fresh: boolean) => { setLeaf({ l, fresh }); setShown(0); void play(`/sion/v/leaf-${l.at}.mp3`); };
    useEffect(() => {
        if (!leaf || shown >= leaf.l.text.length) return;
        const id = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 500 : 900 + leaf.l.text[shown - 1].length * 135);
        return () => clearTimeout(id);
    }, [leaf, shown]);
    const shut = () => {
        audio.current?.pause(); if (!leaf) return;
        const n = { ...book, read: Math.max(book.read, leaf.l.at) }; if (leaf.fresh) keep(n);
        // 初めての日は、白い2枚と線を続けて見せる
        const more = leaf.fresh ? LEAVES.find((l) => l.at > n.read && l.at <= n.days.length) : undefined;
        if (more) return showLeaf(more, true);
        setLeaf(null); if (scene === 'end') { setPose('tea'); setSay(''); go('book'); }
    };
    const listen = () => {
        if (mic === 'on') { rec.current?.stop(); return; }
        type R = { lang: string; interimResults: boolean; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; onerror: () => void; start: () => void; stop: () => void };
        const w = window as unknown as { SpeechRecognition?: new () => R; webkitSpeechRecognition?: new () => R };
        const C = w.SpeechRecognition || w.webkitSpeechRecognition; if (!C) return;
        audio.current?.pause();
        const r = new C(); r.lang = 'en-US'; r.interimResults = true;
        r.onresult = (e) => setText(Array.from(e.results).map((x) => x[0].transcript).join(' ').slice(0, 240));
        r.onend = r.onerror = () => setMic('off');
        rec.current = r; try { r.start(); setMic('on'); } catch { setMic('off'); }
    };
    const sound = () => { muteRef.current = !muteRef.current; setMute(muteRef.current); if (muteRef.current) audio.current?.pause(); try { localStorage.setItem(MUTE, muteRef.current ? '1' : '0'); } catch { /* 次は音ありに戻る */ } };

    const lip = LIPS[pose];
    const art = leaf ? <img key={leaf.l.at} src={`/sion/leaf-${leaf.l.at}.webp`} alt="" className="sh-full" style={{ objectPosition: `50% ${leaf.l.y}%` }} />
        : scene === 'cover' || scene === 'load' ? <img src="/sion/leaf-30.webp" alt="書庫の戸を開けて、灯りを持つシオン" className="sh-full" style={{ objectPosition: '50% 12%' }} />
            : <div className="sh-pic"><img src={`/sion/${pose}.webp`} alt="シオン" style={{ inset: 0, width: '100%', height: '100%' }} />
                {lip && [1, 2].map((n) => <img key={pose + n} src={`/sion/${lip[4]}m${n}.webp`} alt="" style={{ left: `${lip[0] / 10.24}%`, top: `${lip[1] / 15.36}%`, width: `${lip[2] / 10.24}%`, height: `${lip[3] / 15.36}%`, opacity: mouth === n ? 1 : 0 }} />)}
            </div>;
    const mark = (note: string): Note => ({ d: t, you, fixed: fix?.fixed ?? '', note, point: fix?.point ?? '' });
    const gameHref = know?.back ? GAME_ON : GAME;

    return (
        <main className="sh" lang="ja">
            <style>{CSS}</style>
            <div className={`sh-art${!leaf && (scene === 'task' || scene === 'fix') ? ' sh-low' : ''}`}>{art}<button type="button" className="sh-sound" aria-pressed={!mute} onClick={sound}>{mute ? '声 切' : '声 入'}</button></div>
            <div className="sh-page" ref={page}>
                {leaf ? (
                    <div onClick={() => setShown(leaf.l.text.length)} style={{ display: 'flex', flex: '1 0 auto', flexDirection: 'column' }}>
                        <h2 style={{ fontSize: 20, letterSpacing: '.12em' }}>{leaf.l.title}</h2>
                        {leaf.fresh && leaf.l.at > 0 && <div style={{ marginTop: 12 }}><Lines n={book.days.length} fresh /></div>}
                        <div aria-live="polite" style={{ margin: '14px 0 20px', flex: 1 }}>
                            {leaf.l.text.map((x, i) => { const en = /^[A-Za-z]/.test(x); return <p key={x} lang={en ? 'en' : 'ja'} style={{ opacity: i < shown ? 1 : 0, transition: 'opacity .7s', lineHeight: 1.9, padding: en ? '12px 0' : '4px 0', fontSize: en ? 27 : 16, fontFamily: en ? ROMAN : SERIF }}>{x}</p>; })}
                        </div>
                        <button type="button" className="sh-go" onClick={(e) => { e.stopPropagation(); shut(); }} style={{ opacity: shown >= leaf.l.text.length ? 1 : 0, pointerEvents: shown >= leaf.l.text.length ? 'auto' : 'none', transition: 'opacity .7s' }}>手帳を閉じる</button>
                    </div>
                ) : scene === 'load' ? null : scene === 'cover' ? (
                    <>
                        <h1 style={{ fontSize: 27, letterSpacing: '.14em' }}>シオンの書庫</h1>
                        <p style={{ marginTop: 14, fontSize: 16, lineHeight: 1.95 }}>{first ? <>1日に、英文を1つ。<br />間違えたところを、この人は覚えています。</> : <>{book.name ? `${book.name}さん。` : ''}手帳の線は、{book.days.length}本です。</>}</p>
                        <div style={{ flex: '1 0 20px' }} />
                        <button type="button" className="sh-go" onClick={enter}>{first ? '戸を開ける' : did ? '手帳を開く' : '入る'}</button>
                        <p style={{ marginTop: 14, fontSize: 12.5, lineHeight: 1.8, color: '#6B6460', fontFamily: 'sans-serif' }}>無料、登録なし。声が出ます。{lock ? '手帳は、書庫にもあずけてあります。' : '手帳はこの端末の中だけに残ります。'}書いた英文は、直すためにAIへ送ります。</p>
                        {kept && <p role="status" style={{ marginTop: 8, fontSize: 14, color: '#8C2F1E' }}>{kept}</p>}
                    </>
                ) : scene === 'name' ? (
                    <form onSubmit={(e) => { e.preventDefault(); named(text); }} style={{ display: 'flex', flex: 1, flexDirection: 'column' }}>
                        <p key={say} className="sh-say">{say}</p>
                        <p style={{ marginTop: 18, fontSize: 15 }}>{LINES.name}</p>
                        <input className="sh-in" aria-label="お名前" autoComplete="off" maxLength={20} value={text} onChange={(e) => setText(e.target.value)} />
                        <div style={{ flex: '1 0 24px' }} />
                        <button className="sh-go" disabled={!text.trim()}>名乗る</button>
                        <button type="button" className="sh-sub" style={{ alignSelf: 'center', marginTop: 6 }} onClick={() => named('')}>名乗らないで入る</button>
                    </form>
                ) : scene === 'aim' ? (
                    <>
                        <p key={say} className="sh-say">{say}</p>
                        <div style={{ display: 'grid', gap: 10, marginTop: 18 }}>{AIMS.map(([a, l]) => <button key={a} type="button" className="sh-pick" onClick={() => aimed(a)}>{l}</button>)}</div>
                    </>
                ) : scene === 'task' ? (
                    <form onSubmit={(e) => { e.preventDefault(); void send(); }} style={{ display: 'flex', flex: 1, flexDirection: 'column' }}>
                        <p key={say} className="sh-say">{say}</p>
                        <p style={{ marginTop: 16, borderLeft: '3px solid #D4AF37', paddingLeft: 14, fontSize: 20, lineHeight: 1.7, fontWeight: 600 }}>{task.ja}</p>
                        <textarea className="sh-in" lang="en" rows={2} maxLength={240} aria-label="英語で書く" placeholder="英語で" autoCapitalize="sentences" spellCheck={false} value={text} style={{ marginTop: 14 }}
                            onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(); } }} />
                        {hint && task.hint && <p lang="en" style={{ marginTop: 10, fontFamily: ROMAN, fontSize: 16, color: '#8A6200' }}>{task.hint}</p>}
                        {err && <p role="alert" style={{ marginTop: 10, fontSize: 14, lineHeight: 1.7, color: '#8C2F1E' }}>{err}</p>}
                        <div style={{ display: 'flex', gap: 18, marginTop: 4 }}>
                            {mic !== 'none' && <button type="button" className="sh-sub" onClick={listen}>{mic === 'on' ? '聞いています。止める' : '声で言う'}</button>}
                            {task.hint && !hint && <button type="button" className="sh-sub" onClick={() => setHint(true)}>句を2つもらう</button>}
                        </div>
                        <div style={{ flex: '1 0 16px' }} />
                        <button className="sh-go" disabled={!text.trim()}>シオンに見せる</button>
                        {!first && !did && <button type="button" className="sh-sub" style={{ alignSelf: 'center', marginTop: 6 }} onClick={() => close('manga')}>今日は、漫画だけにする</button>}
                    </form>
                ) : scene === 'read' ? (
                    <>
                        <p lang="en" className="sh-you">{you}</p>
                        <p className="sh-dots" role="status" aria-label="シオンが読んでいます" style={{ marginTop: 18 }}><i /><i /><i /></p>
                    </>
                ) : scene === 'fix' && fix ? (
                    <form onSubmit={(e) => { e.preventDefault(); retry(); }} style={{ display: 'flex', flex: 1, flexDirection: 'column' }}>
                        <p key={say} className="sh-say">{say}</p>
                        <div style={{ marginTop: 16, borderTop: '1px solid #E3D7B5', paddingTop: 14 }}>
                            {!fix.ok && <p lang="en" className="sh-you">{you}</p>}
                            <Fixed t={fix.fixed} fix={fix.fix} />
                            <p style={{ marginTop: 8, fontSize: 15, lineHeight: 1.8 }}>{fix.why}</p>
                        </div>
                        {!fix.ok && said !== 'yes' && (
                            <>
                                <textarea className="sh-in" lang="en" rows={2} maxLength={300} aria-label="直した文を、もう一度書く" placeholder="もう一度" spellCheck={false} value={text} style={{ marginTop: 10 }} onChange={(e) => { setText(e.target.value); setSaid(''); }} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); if (text.trim()) retry(); } }} />
                                {mic !== 'none' && <div><button type="button" className="sh-sub" onClick={listen}>{mic === 'on' ? '聞いています。止める' : '声で言う'}</button></div>}
                            </>
                        )}
                        <div style={{ flex: '1 0 16px' }} />
                        {!fix.ok && said !== 'yes' ? <>
                            <button className="sh-go" disabled={!text.trim()}>もう一度、見せる</button>
                            <button type="button" className="sh-sub" style={{ alignSelf: 'center', marginTop: 6 }} onClick={() => close('end', mark(fix.note))}>ここで閉じる</button>
                        </> : <button type="button" className="sh-go" onClick={() => close('end', mark(fix.note))}>手帳に書いてもらう</button>}
                    </form>
                ) : scene === 'end' ? (
                    <>
                        <p key={say} className="sh-say">{say}</p>
                        {book.notes[0]?.d === t && <p style={{ marginTop: 16, borderTop: '1px dashed #E0D2A8', paddingTop: 14, fontSize: 17, lineHeight: 1.8 }}><span style={{ marginRight: 12, fontFamily: ROMAN, color: '#8A6200' }}>{md(t)}</span>{book.notes[0].note}</p>}
                        <div style={{ flex: '1 0 24px' }} />
                        <button type="button" className="sh-go" onClick={() => (unread ? showLeaf(unread, true) : (setPose('tea'), setSay(''), go('book')))}>{unread ? '手帳をめくる' : '手帳を見る'}</button>
                    </>
                ) : (
                    <>
                        <h2 style={{ fontSize: 20, letterSpacing: '.12em' }}>手帳</h2>
                        <div style={{ marginTop: 12 }}><Lines n={book.days.length} /></div>
                        <p style={{ marginTop: 10, fontSize: 14, color: '#57534E' }}>{coming ? `次の1枚は、${coming.at}本めに開きます。` : `${book.days.length}本。`}</p>
                        {book.next && did && <p style={{ marginTop: 14, borderLeft: '3px solid #D4AF37', paddingLeft: 14, fontSize: 16, lineHeight: 1.8 }}>{book.point ? `次に来た日は、「${book.point}」を、別の文で聞きます。` : '次に来た日は、少しだけ長い文を聞きます。'}</p>}
                        {unread && <button type="button" className="sh-go" style={{ marginTop: 16 }} onClick={() => showLeaf(unread, true)}>まだ開いていない1枚を見る</button>}
                        {open.some((l) => l.at <= book.read) && <div className="sh-row" style={{ marginTop: 16 }}>{open.filter((l) => l.at <= book.read).map((l) => <button key={l.at} type="button" onClick={() => showLeaf(l, false)}><img src={`/sion/leaf-${l.at}.webp`} alt="" loading="lazy" />{l.title}</button>)}</div>}
                        <ul style={{ marginTop: 16 }}>{book.notes.slice(0, 30).map((n, i) => (
                            <li key={n.d + i} className="sh-note"><span style={{ marginRight: 12, fontFamily: ROMAN, color: '#8A6200' }}>{md(n.d)}</span>{n.note}<p lang="en" style={{ marginTop: 4, fontFamily: ROMAN, fontSize: 15, color: '#57534E' }}>{n.fixed}</p></li>
                        ))}</ul>
                        {book.days.length > 0 && <div style={{ marginTop: 18, borderTop: '1px solid #E3D7B5', paddingTop: 16 }}>
                            <p style={{ fontSize: 15, lineHeight: 1.8 }}>{lock ? '手帳は、書庫にもあずかっています。鍵のリンクがあれば、ほかのスマホでも、続きから開きます。' : 'この手帳は、いま、この端末の中だけにあります。しばらく開かないと、消えてしまうスマホもあります。'}</p>
                            <p style={{ marginTop: 4, fontFamily: 'sans-serif', fontSize: 12.5, lineHeight: 1.8, color: '#6B6460' }}>{lock ? '鍵のリンクを持つ人は、この手帳を開けます。人には送らないでください。' : 'あずけると、名前と、書いた英文と、来た日が、サーバーに残ります。いつでも消せます。登録はいりません。'}</p>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0 20px' }}>
                                {lock ? <><button type="button" className="sh-sub" onClick={() => void send1()}>鍵のリンクを、自分に送る</button><button type="button" className="sh-sub" onClick={() => void back()}>{quit ? '本当に消す' : 'あずけた分を消す'}</button></>
                                    : <button type="button" className="sh-sub" onClick={() => void leave()}>手帳を、シオンにあずける</button>}
                            </div>
                            {kept && <p role="status" style={{ fontSize: 14, lineHeight: 1.7, wordBreak: 'break-all', color: '#8A6200' }}>{kept}</p>}
                        </div>}
                        <div style={{ marginTop: 18, borderTop: '1px solid #E3D7B5', paddingTop: 16 }}>
                            <p style={{ fontSize: 15, lineHeight: 1.8 }}>{know?.manga ? `漫画は、第${know.manga.ch}章の${know.manga.p}ページまで読んでいます。` : 'もう少しいられるなら、この島の漫画か、旅へ。'}</p>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0 20px' }}>
                                <a className="sh-sub" href={know?.manga ? `${MANGA}${know.manga.ch}` : MANGA} onClick={() => step('to_manga')}>{know?.manga ? '漫画のつづきを読む' : '漫画「言の葉島」を読む'}</a>
                                <a className="sh-sub" href={gameHref} onClick={() => step('to_game')}>{know?.lead ? `${know.lead.name}と、旅のつづきへ` : know?.back ? '旅のつづきへ' : '島の旅に出る'}</a>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </main>
    );
}
