'use client';

/**
 * 手順ページの中身。上から順に6歩。各歩に「やること」「かかる時間」「画面に出るもの」。
 * 済んだ歩には自分で印を付けられる(端末の中だけ、localStorage の mine:start:v1)。
 */

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { HEARING_BRIEF } from '@/data/english/mine/hearing-brief';

const C = {
    paper: '#F6F1E6', paper2: '#EFE7D6', ink: '#1B2A41', sub: '#5B6577', faint: '#9AA0AB',
    indigo: '#1F3A5F', red: '#B5332A', gold: '#B8912F', goldSoft: '#E9DDB8', line: '#DDD2BC', white: '#FFFDF8',
};
const JA = 'var(--font-mine-ja), "Yu Mincho", "Hiragino Mincho ProN", serif';
const EN = 'var(--font-mine-en), Georgia, "Times New Roman", serif';
const KEY = 'mine:start:v1';

/** 送り先は note のメッセージ(クリエイターへのお問い合わせ)。 */
const SEND_TO = { label: 'note のメッセージを開く', href: 'https://note.com/tonio_english/message' };

const AIS: { name: string; href: string; how: string }[] = [
    { name: 'ChatGPT', href: 'https://chatgpt.com/', how: '開いたら、下の入力らんに貼る。' },
    { name: 'Claude', href: 'https://claude.ai/', how: '開いたら、下の入力らんに貼る。' },
    { name: 'Gemini', href: 'https://gemini.google.com/', how: '開いたら、下の入力らんに貼る。' },
];

const SAMPLE_TALK: { who: 'AI' | 'you'; text: string }[] = [
    { who: 'AI', text: 'まず、英語でいちばんやりたいことは、次のどれが近いですか。話す、聞き取る、読む、書く、試験、映画やドラマや歌をそのまま楽しむ、仕事で使う、まだ決まっていない。' },
    { who: 'you', text: '聞き取る、かな。海外ドラマが好きで。' },
    { who: 'AI', text: '最近、英語ができたらなと思ったのは、どんなときでしたか。' },
    { who: 'you', text: '字幕を消したら、何も分からなかったとき。' },
];

const ASKED = [
    '英語で、何がしたいか(話す、聞く、読む、書く、試験、作品を楽しむ、仕事、まだ決まっていない)',
    '30日後と1年後に、どうなっていたいか',
    'ふだんの毎日と、いま夢中なこと',
    'これまでの英語。合ったもの、合わなかったもの',
    '1日のどこに、何分のすきまがあるか',
    '好きな絵、映画、音楽、ゲーム、遊び方',
    'どんな英語がいいか、どんな声がいいか',
    'アプリに入れたいもの(日本語のまま)',
];

const WAYS: { n: string; title: string; text: string }[] = [
    { n: '1', title: '打つ', text: '文字で答える。電車の中でもできる。' },
    { n: '2', title: 'マイクで、文字にする', text: 'マイクの印を押して、しゃべる。しゃべった言葉が文字になって入る。打たなくていい。' },
    { n: '3', title: '声で、そのまま会話する', text: '青い丸を押すと、電話みたいに話せる。AI も声で聞いてくる。家事をしながらでも、歩きながらでもできる。' },
];

/** AI の画面の下にある、打つらんの絵(ChatGPT のパソコンの画面をまねて描いたもの)。 */
function InputBarPicture({ focus }: { focus: 1 | 2 | 3 | 0 }) {
    const ring = (n: number) => focus === n || focus === 0 ? `0 0 0 3px ${C.red}` : 'none';
    const tag = (n: number) => (
        <span style={{ position: 'absolute', top: -24, left: '50%', transform: 'translateX(-50%)', width: 20, height: 20, borderRadius: '50%', background: C.red, color: C.white, fontFamily: EN, fontSize: 13, fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{n}</span>
    );
    return (
        <div style={{ marginTop: 14 }}>
            <div aria-hidden style={{ background: '#F4F4F2', border: `1px solid ${C.line}`, borderRadius: 14, padding: '34px 12px 14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#FFFFFF', border: '1px solid #D9D9D9', borderRadius: 999, padding: '7px 8px 7px 14px', boxShadow: '0 2px 8px rgba(0,0,0,.06)' }}>
                    <span style={{ fontSize: 20, color: '#444', lineHeight: 1 }}>+</span>
                    <span style={{ position: 'relative', flex: 1, minWidth: 0, padding: '5px 8px', borderRadius: 8, color: '#9A9A9A', fontFamily: 'system-ui, sans-serif', fontSize: 14, whiteSpace: 'nowrap', overflow: 'visible', boxShadow: ring(1) }}>
                        {tag(1)}ここに打つ、ここに貼る
                    </span>
                    <span style={{ position: 'relative', flex: '0 0 auto', width: 34, height: 34, borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxShadow: ring(2) }}>
                        {tag(2)}
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#222" strokeWidth="2" strokeLinecap="round"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
                    </span>
                    <span style={{ position: 'relative', flex: '0 0 auto', width: 36, height: 36, borderRadius: '50%', background: '#2F6BD8', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxShadow: ring(3) }}>
                        {tag(3)}
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round"><path d="M5 10v4M9 6v12M13 9v6M17 4v16M21 10v4" /></svg>
                    </span>
                </div>
            </div>
            <div style={{ marginTop: 6, fontSize: 12.5, lineHeight: 1.7, color: C.faint }}>ChatGPT の画面の、いちばん下。まねて描いた絵なので、色や形は少し違うことがある。ほかの AI にも、同じあたりにマイクの印がある。</div>
        </div>
    );
}

/** AI の答えのすぐ下に並ぶ小さい印の絵。いちばん左がコピー。 */
function CopyIconPicture() {
    const ic = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: '#555', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
    return (
        <div style={{ marginTop: 14 }}>
            <div aria-hidden style={{ background: '#F4F4F2', border: `1px solid ${C.line}`, borderRadius: 14, padding: '14px 14px 12px' }}>
                <div style={{ fontFamily: 'system-ui, sans-serif', fontSize: 13.5, lineHeight: 1.7, color: '#333' }}># 聞き取りシート<br />## 1. 英語で、何がしたいか<br /><span style={{ color: '#999' }}>(ここにまとめが続く)</span></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 12 }}>
                    <span style={{ position: 'relative', width: 34, height: 34, borderRadius: 8, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 0 3px ${C.red}`, background: '#fff' }}>
                        <svg {...ic}><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h9" /></svg>
                    </span>
                    <svg {...ic}><path d="M4 10v4h3l4 4V6L7 10H4zM16 9a4 4 0 0 1 0 6" /></svg>
                    <svg {...ic}><path d="M12 15V4M8 8l4-4 4 4M5 14v5h14v-5" /></svg>
                    <span style={{ fontSize: 13, fontWeight: 800, color: C.red, letterSpacing: '0.06em', fontFamily: JA }}>← いちばん左が、コピー</span>
                </div>
            </div>
            <div style={{ marginTop: 6, fontSize: 12.5, lineHeight: 1.7, color: C.faint }}>AI の答えのすぐ下に、小さい印が並んでいる。四角が2枚重なった印を押すと、答えがまるごとコピーされる。</div>
        </div>
    );
}

const FAQ: { q: string; a: string }[] = [
    { q: '自分のレベルで頼んでいいのか', a: 'いい。ネイティブと同じ所まで行きたい人、英検1級や TOEIC 満点の先へ行きたい人、中学生、小学生、大人になってからやり直す人。どのレベルでも、その人に合わせて作る。できすぎて頼めない、できなさすぎて頼めない、ということは無い。' },
    { q: 'AI を使ったことがない', a: '大丈夫。3歩目のボタンで開いて、4歩目の文を貼って、送る。あとは向こうが1つずつ聞いてくる。登録が要る AI もあるけど、どれも無料の分で足りる。' },
    { q: '英語がまったくできない', a: '聞き取りは全部、日本語。英語は1文字も打たなくていい。' },
    { q: '英語を話す予定は無い', a: 'それでいい。聞き取りたい、読みたい、試験に受かりたい、映画や歌をそのまま楽しみたい、まだ決まっていない。どれでも作る。最初の質問で、近いものを選ぶだけ。' },
    { q: '打つのが面倒', a: '打たなくていい。マイクの印を押してしゃべれば文字になる。青い丸を押せば、電話みたいに声だけで話せる。5歩目に絵で書いてある。' },
    { q: '声で話したら、記録は残るか', a: '残る。声の会話を終えると、話したことが同じ画面に文字で並ぶ。そのあと「シートを出して」と打てば、まとめが出る。' },
    { q: '画面を閉じてしまった', a: '消えていない。AI を開き直すと、左(スマホは左上の三本線)に、これまでの会話が並んでいる。いちばん上を押せば、続きから話せる。' },
    { q: '30分も続けて取れない', a: '途中で「続きはあとで」と打てば、そこまでのシートが出る。あとで同じ画面に戻って「続きを」と打てば、続きから聞いてくる。' },
    { q: '答えにくいことを聞かれたら', a: '「わからない」「言いたくない」でいい。そのまま次へ進む。本名、住所、勤め先の名前は聞かれない。' },
    { q: 'お金はかかるか', a: 'かからない。あとから何かを売ることもしない。お試しなので、俺のほうも何も保証しない。お互い、気楽に。' },
    { q: '顔を出したり、通話したりするか', a: 'しない。顔も声も出さなくていい。俺と直接話すこともない。やりとりは、note のメッセージだけ。' },
    { q: '送った記録は、どう使われるか', a: 'あなたのアプリを作るためだけに使う。外には出さない。note に何か書くときも、名前は出さない。' },
    { q: 'アプリはどこで使うか', a: '送られてきた住所を開くだけ。入れる物も、登録も無い。スマホでもパソコンでも開く。' },
    { q: '途中でやめたくなったら', a: 'やめていい。連絡も要らない。' },
];

export default function StartGuide() {
    const [done, setDone] = useState<number[]>([]);
    const [copied, setCopied] = useState(false);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(v)) setDone(v); } catch { /* noop */ }
    }, []);
    const toggle = (n: number) => setDone(prev => {
        const next = prev.includes(n) ? prev.filter(x => x !== n) : [...prev, n];
        try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* noop */ }
        return next;
    });
    const copy = async () => {
        try { await navigator.clipboard.writeText(HEARING_BRIEF); }
        catch {
            const ta = document.createElement('textarea');
            ta.value = HEARING_BRIEF; document.body.appendChild(ta); ta.select();
            try { document.execCommand('copy'); } catch { /* noop */ }
            document.body.removeChild(ta);
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 4000);
    };

    const btn = (primary: boolean) => ({
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: 50, padding: '0 22px', borderRadius: 12,
        fontFamily: JA, fontSize: 16, fontWeight: 800, letterSpacing: '0.08em', cursor: 'pointer', textDecoration: 'none',
        background: primary ? C.red : C.white, color: primary ? C.white : C.ink, border: `1px solid ${primary ? C.red : C.line}`,
        boxShadow: primary ? '0 8px 20px rgba(181,51,42,.28)' : '0 3px 10px rgba(27,42,65,.08)',
    } as const);

    const Step = ({ n, title, time, children }: { n: number; title: string; time: string; children: ReactNode }) => {
        const ok = done.includes(n);
        return (
            <section id={`step-${n}`} style={{ position: 'relative', background: C.white, border: `1px solid ${ok ? C.gold : C.line}`, borderRadius: 18, padding: '22px 20px 20px', boxShadow: '0 8px 22px rgba(27,42,65,.09)', scrollMarginTop: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
                    <span style={{ flex: '0 0 auto', width: 46, height: 46, borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: ok ? C.gold : C.indigo, color: C.white, fontFamily: EN, fontSize: 24, fontWeight: 700 }}>{n}</span>
                    <div style={{ minWidth: 0 }}>
                        <h2 style={{ margin: 0, fontSize: 21, fontWeight: 800, letterSpacing: '0.05em', lineHeight: 1.4 }}>{title}</h2>
                        <div style={{ fontSize: 13, color: C.red, fontWeight: 700, letterSpacing: '0.1em', marginTop: 2 }}>{time}</div>
                    </div>
                </div>
                <div style={{ fontSize: 16, lineHeight: 2, color: C.ink }}>{children}</div>
                <button type="button" onClick={() => toggle(n)} aria-pressed={ok}
                    style={{ marginTop: 16, width: '100%', minHeight: 44, borderRadius: 10, border: `1px dashed ${ok ? C.gold : C.line}`, background: ok ? '#FBF5E2' : 'transparent', color: ok ? C.gold : C.sub, fontFamily: JA, fontSize: 14, fontWeight: 700, letterSpacing: '0.1em', cursor: 'pointer' }}>
                    {ok ? 'ここまで済んだ' : '済んだら、ここを押す'}
                </button>
            </section>
        );
    };
    const Note = ({ children }: { children: ReactNode }) => (
        <div style={{ marginTop: 12, padding: '10px 14px', background: C.paper, borderLeft: `4px solid ${C.gold}`, borderRadius: '0 10px 10px 0', fontSize: 14.5, lineHeight: 1.9, color: C.sub }}>{children}</div>
    );
    const Arrow = () => <div aria-hidden style={{ textAlign: 'center', color: C.gold, fontSize: 22, lineHeight: 1, margin: '10px 0' }}>↓</div>;

    return (
        <div style={{ minHeight: '100vh', background: C.paper, color: C.ink, fontFamily: JA, backgroundImage: 'radial-gradient(circle at 50% 100%, transparent 62%, rgba(31,58,95,.07) 63%, transparent 66%)', backgroundSize: '44px 22px' }}>
            <header style={{ maxWidth: 680, margin: '0 auto', padding: '44px 20px 8px' }}>
                <div style={{ fontFamily: EN, fontSize: 13, letterSpacing: '0.4em', color: C.gold, fontWeight: 700 }}>HOW IT WORKS</div>
                <h1 style={{ margin: '8px 0 14px', fontSize: 'clamp(17px, 6.5vw, 44px)', fontWeight: 800, letterSpacing: '0.04em', lineHeight: 1.35 }}>あなた専用の英語アプリが<br />できるまで</h1>
                <p style={{ margin: 0, fontSize: 16.5, lineHeight: 2, color: C.sub }}>
                    上から順に、6歩。あなたがやるのは、見る、一言書く、AI としゃべる、送る。むずかしい所は無い。迷いそうな所は、全部ここに書いた。
                </p>
                <div style={{ marginTop: 18, padding: '14px 16px', background: C.white, border: "1px solid #DDD2BC", borderRadius: 14 }}>
                    <div style={{ fontSize: 13, color: C.red, fontWeight: 800, letterSpacing: '0.14em', marginBottom: 6 }}>気楽にどうぞ</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {['どのレベルでも', '無料', '顔出しなし', '通話なし', '勧誘なし', '期限なし', 'いつやめてもいい'].map(t => (
                            <span key={t} style={{ padding: '4px 12px', borderRadius: 999, background: C.paper, border: "1px solid #DDD2BC", fontSize: 14, fontWeight: 700 }}>{t}</span>
                        ))}
                    </div>
                    <div style={{ marginTop: 8, fontSize: 14, lineHeight: 1.9, color: C.sub }}>お試しで作っているものなので、俺のほうも何も保証しない。やりとりは note のメッセージだけ。合わなかったら、黙ってやめていい。</div>
                </div>
                <nav aria-label="6歩の一覧" style={{ marginTop: 22, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
                    {[['見本を触る', '3分'], ['手を挙げる', '1分'], ['AI を開く', '1分'], ['文を貼る', '1分'], ['しゃべる', '30分'], ['送る', '1分']].map(([t, m], i) => (
                        <a key={t} href={`#step-${i + 1}`} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: C.white, border: `1px solid ${done.includes(i + 1) ? C.gold : C.line}`, borderRadius: 12, textDecoration: 'none', color: C.ink }}>
                            <span style={{ fontFamily: EN, fontSize: 20, fontWeight: 700, color: done.includes(i + 1) ? C.gold : C.indigo }}>{i + 1}</span>
                            <span style={{ fontSize: 14.5, fontWeight: 700 }}>{t}</span>
                            <span style={{ marginLeft: 'auto', fontSize: 12, color: C.faint }}>{m}</span>
                        </a>
                    ))}
                </nav>
            </header>

            <main style={{ maxWidth: 680, margin: '0 auto', padding: '22px 20px 80px' }}>
                <Step n={1} title="見本を触る" time="3分">
                    何ができあがるのかを、先に見てほしい。架空の寿司屋の大将のために作ったアプリを置いてある。カードを押すと声が出る。ゲームもできる。
                    <div style={{ marginTop: 14 }}><Link href="/mine/taisho" style={btn(true)}>大将のアプリを開く</Link></div>
                    <div style={{ marginTop: 10 }}><a href="/mine" style={{ color: C.red, fontSize: 15, fontWeight: 800 }}>ほかの見本も見る(子ども向けのかるた、ゲーム)</a></div>
                    <Note>下に並んだ「聞き取り」を押すと、大将が AI と話した記録が読める。あなたが5歩目でやるのは、あれと同じこと。</Note>
                    <Note>大将のは、この募集のために作った見本。俺が11か月、毎日使ってきた本物のほうは <a href="/english/home" style={{ color: C.red, fontWeight: 800 }}>ここに並べてある</a>。カレンダー、英会話の直し、映画の声。画面は200以上ある。</Note>
                </Step>
                <Arrow />

                <Step n={2} title="手を挙げる" time="1分">
                    募集している note の記事に、コメントを書く。書くのは2つだけ。
                    <ul style={{ listStyleType: 'disc', margin: '8px 0 0', paddingLeft: 22 }}>
                        <li>作ってほしい、の一言</li>
                        <li>いま英語で何に困っているか、一言</li>
                    </ul>
                    <div style={{ marginTop: 12, padding: '12px 14px', background: C.paper, border: `1px solid ${C.line}`, borderRadius: 12, fontSize: 15, lineHeight: 1.9 }}>
                        <div style={{ fontSize: 12, color: C.faint, letterSpacing: '0.12em', marginBottom: 2 }}>書き方の例</div>
                        作ってほしいです。駅で道を聞かれると、毎回固まります。<br />
                        作ってほしいです。海外ドラマを、字幕なしで見たいです。<br />
                        作ってほしいです。何から始めればいいか、分かりません。
                    </div>
                    <Note>うまく書かなくていい。長く書かなくていい。くわしい話は、5歩目で AI が聞く。俺がコメントに返事をしたら、3歩目へ。そのあとのやりとりは、note のメッセージでやる。</Note>
                </Step>
                <Arrow />

                <Step n={3} title="AI を開く" time="1分">
                    ふだん使っている AI があれば、それでいい。無ければ、下のどれか1つを開く。どれでも同じようにできる。無料の分で足りる。
                    <div style={{ marginTop: 14, display: 'grid', gap: 8 }}>
                        {AIS.map(a => (
                            <a key={a.name} href={a.href} target="_blank" rel="noopener noreferrer" style={{ ...btn(false), justifyContent: 'space-between' }}>
                                <span style={{ fontFamily: EN, fontSize: 20, letterSpacing: '0.04em' }}>{a.name}</span>
                                <span style={{ fontSize: 13, color: C.sub, fontWeight: 500 }}>新しい画面で開く</span>
                            </a>
                        ))}
                    </div>
                    <Note>迷ったら ChatGPT。この先の絵は、ChatGPT の画面で描いてある。声で話したい人も、ChatGPT なら青い丸を押すだけ。</Note>
                    <Note>はじめての人は、メールアドレスなどで登録する画面が出る。済ませると、文字を打つらんが1つだけある画面になる。そこまで行けば、この歩は終わり。</Note>
                </Step>
                <Arrow />

                <Step n={4} title="聞き取りの文を、貼る" time="1分">
                    下のボタンを押すと、AI に渡す文がまるごとコピーされる。AI の画面に戻って、打つらんを長押し(パソコンなら右クリック)して、貼り付け。そのまま送る。
                    <div style={{ marginTop: 14 }}>
                        <button type="button" onClick={copy} style={{ ...btn(true), width: '100%', background: copied ? C.indigo : C.red, borderColor: copied ? C.indigo : C.red }}>
                            {copied ? 'コピーした。AI の画面に貼る' : '聞き取りの文をコピーする'}
                        </button>
                    </div>
                    <div aria-live="polite" style={{ minHeight: 22, marginTop: 6, fontSize: 13.5, color: C.indigo, fontWeight: 700 }}>{copied ? 'いま、あなたの端末にコピーされている。' : ''}</div>
                    <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open}
                        style={{ marginTop: 4, background: 'none', border: 'none', padding: 0, color: C.sub, fontFamily: JA, fontSize: 14, textDecoration: 'underline', cursor: 'pointer' }}>
                        {open ? '文を閉じる' : '何を貼るのか、先に読む'}
                    </button>
                    {open && (
                        <pre style={{ margin: '10px 0 0', padding: '14px 14px', maxHeight: 360, overflow: 'auto', background: C.paper, border: `1px solid ${C.line}`, borderRadius: 12, fontFamily: JA, fontSize: 13.5, lineHeight: 1.85, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{HEARING_BRIEF}</pre>
                    )}
                    <InputBarPicture focus={1} />
                    <ul style={{ listStyleType: 'disc', margin: '10px 0 0', paddingLeft: 22, fontSize: 15.5 }}>
                        <li>貼る場所は、絵の 1 の所。画面のいちばん下にある。</li>
                        <li>貼ると、右はしの丸が矢印に変わる。それを押すと送られる。パソコンは Enter でもいい。</li>
                        <li>送ると、長い文が色のついた箱に入って、短くたたまれる。それで合っている。</li>
                        <li>数秒で、AI が最初の質問を返してくる。</li>
                    </ul>
                    <Note>長い文だけど、読まなくていい。AI への頼みごとが書いてあるだけ。あなたが書き足すものは無い。</Note>
                </Step>
                <Arrow />

                <Step n={5} title="聞かれたことに、答える" time="30分くらい">
                    文を送ると、AI が1つずつ聞いてくる。日本語で、短く答えればいい。こんなふうに始まる。
                    <div style={{ marginTop: 12, display: 'grid', gap: 8 }}>
                        {SAMPLE_TALK.map((t, i) => (
                            <div key={i} style={{ justifySelf: t.who === 'AI' ? 'start' : 'end', maxWidth: '88%', padding: '9px 14px', borderRadius: t.who === 'AI' ? '4px 14px 14px 14px' : '14px 4px 14px 14px', background: t.who === 'AI' ? C.paper : C.indigo, color: t.who === 'AI' ? C.ink : C.white, border: t.who === 'AI' ? `1px solid ${C.line}` : 'none', fontSize: 15, lineHeight: 1.8 }}>
                                <span style={{ display: 'block', fontSize: 11, letterSpacing: '0.14em', opacity: 0.7 }}>{t.who === 'AI' ? 'AI' : 'あなた'}</span>
                                {t.text}
                            </div>
                        ))}
                    </div>
                    <div style={{ marginTop: 20, fontSize: 14, color: C.sub, letterSpacing: '0.08em', fontWeight: 700 }}>答え方は3つ。好きなのでいい</div>
                    <InputBarPicture focus={0} />
                    <div style={{ marginTop: 10, display: 'grid', gap: 8 }}>
                        {WAYS.map(w => (
                            <div key={w.n} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '10px 12px', background: w.n === '3' ? '#EEF3FB' : C.paper, border: `1px solid ${w.n === '3' ? '#BFD0EC' : C.line}`, borderRadius: 12 }}>
                                <span style={{ flex: '0 0 auto', width: 22, height: 22, marginTop: 4, borderRadius: '50%', background: C.red, color: C.white, fontFamily: EN, fontSize: 14, fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{w.n}</span>
                                <div>
                                    <div style={{ fontSize: 16, fontWeight: 800 }}>{w.title}{w.n === '3' && <span style={{ marginLeft: 8, whiteSpace: 'nowrap', fontSize: 12, color: '#2F6BD8', letterSpacing: '0.08em' }}>いちばん楽</span>}</div>
                                    <div style={{ fontSize: 14.5, lineHeight: 1.8, color: C.sub }}>{w.text}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <Note>
                        声で会話するときは、終わったら × か「終了」を押す。話したことは、同じ画面に文字で残る。<br />
                        声の会話は、無料だと1日に使える時間が決まっている。切れたら、マイクか、打つほうに変えれば続けられる。
                    </Note>
                    <div style={{ marginTop: 16, fontSize: 14, color: C.sub, letterSpacing: '0.08em', fontWeight: 700 }}>聞かれること</div>
                    <ol style={{ listStyleType: 'decimal', margin: '4px 0 0', paddingLeft: 24, fontSize: 15.5 }}>
                        {ASKED.map(a => <li key={a}>{a}</li>)}
                    </ol>
                    <Note>
                        正しい答えは無い。思いついたまま言う。わからないは、わからないでいい。<br />
                        途中でやめるときは「続きはあとで」と打つ。早く終わらせたいときは「シートを出して」と打つ。
                    </Note>
                </Step>
                <Arrow />

                <Step n={6} title="出てきたシートを、送る" time="1分">
                    最後に AI が「聞き取りシート」という見出しのまとめを出す。それをまるごとコピーして、俺に送る。
                    <CopyIconPicture />
                    <ul style={{ listStyleType: 'disc', margin: '10px 0 0', paddingLeft: 22, fontSize: 15.5 }}>
                        <li>印が見つからないときは、シートの文を長押しして「コピー」を選ぶ。</li>
                        <li>シートが出てこないときは「シートを出して」と打つ。</li>
                        <li>声で話していた人は、声の会話を終えてから「シートを出して」と打つ。</li>
                    </ul>
                    <div style={{ marginTop: 12, padding: '12px 14px', background: C.paper, border: `1px solid ${C.line}`, borderRadius: 12, fontSize: 15, lineHeight: 1.9 }}>
                        <div style={{ fontSize: 12, color: C.faint, letterSpacing: '0.12em', marginBottom: 2 }}>送り先</div>
                        note のメッセージで送る。下のボタンを押すと、俺あてのメッセージの画面が開く。そこに貼り付けて、送信。
                        <div style={{ marginTop: 10 }}><a href={SEND_TO.href} target="_blank" rel="noopener noreferrer" style={btn(true)}>{SEND_TO.label}</a></div>
                        <div style={{ marginTop: 8, fontSize: 13.5, color: C.sub, lineHeight: 1.8 }}>note に入っていない人は、先に note の登録(無料)が要る。俺の note のページのいちばん下にある「クリエイターへのお問い合わせ」からも、同じ画面に行ける。</div>
                    </div>
                    <Note>直さなくていい。AI が出したままで送ってほしい。書き足したいことがあれば、下に1行足すだけでいい。</Note>
                </Step>

                <section style={{ marginTop: 40 }}>
                    <div style={{ fontFamily: EN, fontSize: 13, letterSpacing: '0.4em', color: C.gold, fontWeight: 700 }}>AFTER THAT</div>
                    <h2 style={{ margin: '6px 0 14px', fontSize: 25, fontWeight: 800, letterSpacing: '0.05em' }}>送ったあと</h2>
                    <div style={{ display: 'grid', gap: 10 }}>
                        {[
                            ['俺が作る', 'シートを読んで、カードの中身、絵、声、ゲームの形を決めて、作る。あなたは待つだけ。'],
                            ['アプリが届く', 'できたら、アプリの住所を送る。押せば開く。入れる物も、登録も無い。'],
                            ['好きに使う', '毎日でなくていい。気が向いたときに開く。合わなかったら、そのまま閉じていい。'],
                            ['気が向いたら、一言', 'ここが良い、ここが変、これが欲しい。思ったときに、note のメッセージで一言くれたら嬉しい。その都度、直す。期限は無い。'],
                        ].map(([t, d], i) => (
                            <div key={t} style={{ display: 'flex', gap: 14, alignItems: 'flex-start', background: C.white, border: `1px solid ${C.line}`, borderRadius: 14, padding: '14px 16px' }}>
                                <span style={{ flex: '0 0 auto', fontFamily: EN, fontSize: 22, fontWeight: 700, color: C.gold, lineHeight: 1.3 }}>{i + 7}</span>
                                <div>
                                    <div style={{ fontSize: 17, fontWeight: 800, letterSpacing: '0.05em' }}>{t}</div>
                                    <div style={{ fontSize: 15, lineHeight: 1.9, color: C.sub }}>{d}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <section style={{ marginTop: 40 }}>
                    <div style={{ fontFamily: EN, fontSize: 13, letterSpacing: '0.4em', color: C.gold, fontWeight: 700 }}>IN CASE</div>
                    <h2 style={{ margin: '6px 0 14px', fontSize: 25, fontWeight: 800, letterSpacing: '0.05em' }}>つまずきそうな所</h2>
                    <div style={{ display: 'grid', gap: 8 }}>
                        {FAQ.map(f => (
                            <details key={f.q} style={{ background: C.white, border: `1px solid ${C.line}`, borderRadius: 12, padding: '12px 16px' }}>
                                <summary style={{ cursor: 'pointer', fontSize: 16, fontWeight: 800, letterSpacing: '0.03em' }}>{f.q}</summary>
                                <div style={{ marginTop: 8, fontSize: 15, lineHeight: 1.95, color: C.sub }}>{f.a}</div>
                            </details>
                        ))}
                    </div>
                </section>

                <div style={{ marginTop: 36, textAlign: 'center' }}>
                    <a href="#step-1" style={btn(false)}>1歩目に戻る</a>
                </div>
            </main>
        </div>
    );
}
