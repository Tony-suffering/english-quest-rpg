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
    { name: 'ChatGPT', href: 'https://chatgpt.com/', how: '開いたら、下の入力欄に貼ります。' },
    { name: 'Claude', href: 'https://claude.ai/', how: '開いたら、下の入力欄に貼ります。' },
    { name: 'Gemini', href: 'https://gemini.google.com/', how: '開いたら、下の入力欄に貼ります。' },
];

const SAMPLE_TALK: { who: 'AI' | 'you'; text: string }[] = [
    { who: 'AI', text: 'まず、英語でいちばんやりたいことは、次のどれが近いですか。話す、聞き取る、読む、書く、試験、映画やドラマや歌をそのまま楽しむ、仕事で使う、まだ決まっていない。' },
    { who: 'you', text: '聞き取る、かな。海外ドラマが好きで。' },
    { who: 'AI', text: '最近、英語ができたらなと思ったのは、どんなときでしたか。' },
    { who: 'you', text: '字幕を消したら、何も分からなかったとき。' },
];

const ASKED = [
    '英語で何がしたいか(話す、聞く、読む、書く、試験、作品を楽しむ、仕事、まだ決まっていない)',
    '30日後と1年後に、どうなっていたいか',
    'ふだんの過ごし方と、いま夢中なこと',
    'これまでの英語学習で、合ったもの・合わなかったもの',
    '1日のいつ、何分くらい空いているか',
    '好きな絵、映画、音楽、ゲーム、遊び方',
    'どんな英語がいいか、どんな声がいいか',
    'アプリに入れたいもの(日本語のまま)',
];

const WAYS: { n: string; title: string; text: string }[] = [
    { n: '1', title: '打つ', text: '文字で答えます。電車の中でもできます。' },
    { n: '2', title: 'マイクで文字入力', text: 'マイクの印を押して話します。話した言葉が文字で入るので、打たなくて大丈夫です。' },
    { n: '3', title: '声でそのまま会話', text: '青い丸を押すと、電話みたいに話せます。AI も声で質問します。家事をしながらでも、歩きながらでも使えます。' },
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
            <div style={{ marginTop: 6, fontSize: 12.5, lineHeight: 1.7, color: C.faint }}>ChatGPT の画面のいちばん下です。まねて描いた絵なので、色や形が少し違うことがあります。ほかの AI にも、同じあたりにマイクの印があります。</div>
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
                    <span style={{ fontSize: 13, fontWeight: 800, color: C.red, letterSpacing: '0.06em', fontFamily: JA }}>← いちばん左がコピー</span>
                </div>
            </div>
            <div style={{ marginTop: 6, fontSize: 12.5, lineHeight: 1.7, color: C.faint }}>AI の答えのすぐ下に、小さな印が並んでいます。四角が2枚重なった印を押すと、答えがまるごとコピーされます。</div>
        </div>
    );
}

const FAQ: { q: string; a: string }[] = [
    { q: '自分のレベルでも頼めますか？', a: '大丈夫です。ネイティブと同じレベルを目指す人も、英検1級や TOEIC 満点の先を目指す人も。中学生や小学生、大人になってからやり直す人も、レベルに合わせて作ります。できすぎても、まだできなくても、気にしなくて大丈夫です。' },
    { q: 'AI を使ったことがない', a: '大丈夫です。ステップ3のボタンで開いて、ステップ4の文を貼って送ります。あとは AI が1つずつ質問します。登録が必要な AI もありますが、どれも無料で使える範囲で足ります。' },
    { q: '英語がまったくできない', a: '質問は全部、日本語です。英語は1文字も打たなくて大丈夫です。' },
    { q: '英語を話す予定がない', a: 'それで大丈夫です。聞き取りたい、読みたい、試験に受かりたい、映画や歌をそのまま楽しみたい、まだ決まっていない。どれでも作れます。最初の質問で、近いものを選ぶだけです。' },
    { q: '打つのが面倒', a: '打たなくて大丈夫です。マイクの印を押して話すと、文字になります。青い丸を押すと、電話みたいに声だけで話せます。ステップ5に絵で載せています。' },
    { q: '声で話したら、記録は残りますか？', a: '残ります。声での会話を終えると、話した内容が同じ画面に文字で残ります。そのあと「シートを出して」と打つと、まとめが出ます。' },
    { q: '画面を閉じてしまった', a: '会話は消えていません。AI を開き直すと、左側(スマホでは左上の三本線を押すと開くメニュー)に、これまでの会話が並びます。いちばん上を押すと、続きから話せます。' },
    { q: '30分も続けて取れない', a: '途中で「続きはあとで」と打つと、そこまでのシートが出ます。あとで同じ画面に戻って「続きを」と打つと、続きから質問してくれます。' },
    { q: '答えにくいことを聞かれたら', a: '「わからない」「言いたくない」で大丈夫です。そのまま次へ進めます。本名や住所、勤め先の名前は聞かれません。' },
    { q: 'お金はかかりますか？', a: '無料です。あとから何かを売ることもありません。お試しなので、俺のほうでも何も保証はできませんが、お互い気楽にいきましょう。' },
    { q: '顔を出したり、通話したりしますか？', a: '顔も声も出さなくて大丈夫です。俺と直接話すこともありません。やりとりは note のメッセージだけです。' },
    { q: '送った記録はどう使われますか？', a: 'あなたのアプリを作るためだけに使います。外には出さず、note に何か書くときも、名前は出しません。' },
    { q: 'アプリはどこで使えますか？', a: '届いたリンクを開くだけです。インストールも登録もいりません。スマホでもパソコンでも開けます。' },
    { q: '途中でやめたくなったら', a: 'やめても大丈夫です。連絡もいりません。' },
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
                    上から順に、6ステップです。やることは、見る、一言書く、AI としゃべる、送る、です。むずかしいところはありません。迷いそうなところは、全部ここに書きました。
                </p>
                <div style={{ marginTop: 18, padding: '14px 16px', background: C.white, border: "1px solid #DDD2BC", borderRadius: 14 }}>
                    <div style={{ fontSize: 13, color: C.red, fontWeight: 800, letterSpacing: '0.14em', marginBottom: 6 }}>気楽にどうぞ</div>
                    <div style={{ marginBottom: 8, fontSize: 14.5, lineHeight: 1.9, color: C.ink }}>俺は、みなさんと一緒に英語をやりたいだけの小心者です。こわい話は何もありません。</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {['どのレベルでも', '無料', '顔出しなし', '通話なし', '勧誘なし', '期限なし', 'いつやめても大丈夫'].map(t => (
                            <span key={t} style={{ padding: '4px 12px', borderRadius: 999, background: C.paper, border: "1px solid #DDD2BC", fontSize: 14, fontWeight: 700 }}>{t}</span>
                        ))}
                    </div>
                    <div style={{ marginTop: 8, fontSize: 14, lineHeight: 1.9, color: C.sub }}>お試しで作っているので、俺のほうで何かを保証できるわけではありません。やりとりは note のメッセージだけです。合わなければ、何も言わずにやめて大丈夫です。</div>
                </div>
                <nav aria-label="6ステップの一覧" style={{ marginTop: 22, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
                    {[['見本を試す', '3分'], ['手を挙げる', '1分'], ['AI を開く', '1分'], ['文を貼る', '1分'], ['しゃべる', '30分'], ['送る', '1分']].map(([t, m], i) => (
                        <a key={t} href={`#step-${i + 1}`} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: C.white, border: `1px solid ${done.includes(i + 1) ? C.gold : C.line}`, borderRadius: 12, textDecoration: 'none', color: C.ink }}>
                            <span style={{ fontFamily: EN, fontSize: 20, fontWeight: 700, color: done.includes(i + 1) ? C.gold : C.indigo }}>{i + 1}</span>
                            <span style={{ fontSize: 14.5, fontWeight: 700 }}>{t}</span>
                            <span style={{ marginLeft: 'auto', fontSize: 12, color: C.faint }}>{m}</span>
                        </a>
                    ))}
                </nav>
            </header>

            <main style={{ maxWidth: 680, margin: '0 auto', padding: '22px 20px 80px' }}>
                <Step n={1} title="見本を試す" time="3分">
                    まずは、どんなアプリができるか見てみてください。架空の寿司屋の大将のために作ったアプリを置いています。カードを押すと声が出ます。ゲームもできます。
                    <div style={{ marginTop: 14 }}><Link href="/mine/taisho" style={btn(true)}>大将のアプリを開く</Link></div>
                    <div style={{ marginTop: 10 }}><a href="/mine" style={{ color: C.red, fontSize: 15, fontWeight: 800 }}>ほかの見本も見る(子ども向けのかるた、ゲーム)</a></div>
                    <Note>下に並んだ「聞き取り」を押すと、大将が AI と話した記録が読めます。ステップ5では、これと同じことをします。</Note>
                    <Note>大将のアプリは、この募集のために作った見本です。俺が11か月、毎日使ってきた本物のほうは <a href="/english/home" style={{ color: C.red, fontWeight: 800 }}>ここに並べています</a>。カレンダー、英会話の添削、映画の声。画面は200以上あります。</Note>
                </Step>
                <Arrow />

                <Step n={2} title="手を挙げる" time="1分">
                    募集している note の記事にコメントを書きます。書くことは2つだけです。
                    <ul style={{ listStyleType: 'disc', margin: '8px 0 0', paddingLeft: 22 }}>
                        <li>作ってほしい、という一言</li>
                        <li>いま英語で困っていることを一言</li>
                    </ul>
                    <div style={{ marginTop: 12, padding: '12px 14px', background: C.paper, border: `1px solid ${C.line}`, borderRadius: 12, fontSize: 15, lineHeight: 1.9 }}>
                        <div style={{ fontSize: 12, color: C.faint, letterSpacing: '0.12em', marginBottom: 2 }}>書き方の例</div>
                        作ってほしいです。駅で道を聞かれると、毎回固まります。<br />
                        作ってほしいです。海外ドラマを、字幕なしで見たいです。<br />
                        作ってほしいです。何から始めればいいか、分かりません。
                    </div>
                    <Note>うまく書こうとしなくて大丈夫です。短くて大丈夫です。くわしい話は、ステップ5で AI が聞きます。俺から返事が来たら、ステップ3へ進みます。そのあとは note のメッセージでやりとりします。</Note>
                </Step>
                <Arrow />

                <Step n={3} title="AI を開く" time="1分">
                    ふだん使っている AI があれば、それで大丈夫です。なければ、下のどれか1つを開きます。どれでも同じように進められます。無料で使える範囲で足ります。
                    <div style={{ marginTop: 14, display: 'grid', gap: 8 }}>
                        {AIS.map(a => (
                            <a key={a.name} href={a.href} target="_blank" rel="noopener noreferrer" style={{ ...btn(false), justifyContent: 'space-between' }}>
                                <span style={{ fontFamily: EN, fontSize: 20, letterSpacing: '0.04em' }}>{a.name}</span>
                                <span style={{ fontSize: 13, color: C.sub, fontWeight: 500 }}>新しい画面で開く</span>
                            </a>
                        ))}
                    </div>
                    <Note>迷ったら ChatGPT で大丈夫です。この先の絵は、ChatGPT の画面をもとに描いています。声で話したいときも、ChatGPT なら青い丸を押すだけです。</Note>
                    <Note>はじめて使うときは、メールアドレスなどで登録する画面が出ます。登録が済むと、入力欄が1つだけある画面になります。そこまで進めば、このステップは終わりです。</Note>
                </Step>
                <Arrow />

                <Step n={4} title="聞き取りの文を貼る" time="1分">
                    下のボタンを押すと、AI に渡す文がまるごとコピーされます。AI の画面に戻って、入力欄を長押し(パソコンなら右クリック)して貼り付けます。そのまま送ります。
                    <div style={{ marginTop: 14 }}>
                        <button type="button" onClick={copy} style={{ ...btn(true), width: '100%', background: copied ? C.indigo : C.red, borderColor: copied ? C.indigo : C.red }}>
                            {copied ? 'コピーしました。AI の画面に貼る' : '聞き取りの文をコピーする'}
                        </button>
                    </div>
                    <div aria-live="polite" style={{ minHeight: 22, marginTop: 6, fontSize: 13.5, color: C.indigo, fontWeight: 700 }}>{copied ? 'いま、あなたの端末にコピーされています。' : ''}</div>
                    <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open}
                        style={{ marginTop: 4, background: 'none', border: 'none', padding: 0, color: C.sub, fontFamily: JA, fontSize: 14, textDecoration: 'underline', cursor: 'pointer' }}>
                        {open ? '文を閉じる' : '貼る文を先に読む'}
                    </button>
                    {open && (
                        <pre style={{ margin: '10px 0 0', padding: '14px 14px', maxHeight: 360, overflow: 'auto', background: C.paper, border: `1px solid ${C.line}`, borderRadius: 12, fontFamily: JA, fontSize: 13.5, lineHeight: 1.85, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{HEARING_BRIEF}</pre>
                    )}
                    <InputBarPicture focus={1} />
                    <ul style={{ listStyleType: 'disc', margin: '10px 0 0', paddingLeft: 22, fontSize: 15.5 }}>
                        <li>貼る場所は、絵の 1 のところです。画面のいちばん下にあります。</li>
                        <li>貼ると、右端の丸が矢印に変わります。それを押すと送れます。パソコンなら Enter でも送れます。</li>
                        <li>送ると、長い文が色つきの枠に入り、折りたたまれて短く表示されます。その表示で合っています。</li>
                        <li>数秒で、AI から最初の質問が届きます。</li>
                    </ul>
                    <Note>長い文ですが、読まなくても大丈夫です。AI への頼みごとが書いてあるだけです。書き足すこともありません。</Note>
                </Step>
                <Arrow />

                <Step n={5} title="聞かれたことに答える" time="30分くらい">
                    文を送ると、AI が1つずつ質問します。日本語で短く答えれば大丈夫です。こんなふうに始まります。
                    <div style={{ marginTop: 12, display: 'grid', gap: 8 }}>
                        {SAMPLE_TALK.map((t, i) => (
                            <div key={i} style={{ justifySelf: t.who === 'AI' ? 'start' : 'end', maxWidth: '88%', padding: '9px 14px', borderRadius: t.who === 'AI' ? '4px 14px 14px 14px' : '14px 4px 14px 14px', background: t.who === 'AI' ? C.paper : C.indigo, color: t.who === 'AI' ? C.ink : C.white, border: t.who === 'AI' ? `1px solid ${C.line}` : 'none', fontSize: 15, lineHeight: 1.8 }}>
                                <span style={{ display: 'block', fontSize: 11, letterSpacing: '0.14em', opacity: 0.7 }}>{t.who === 'AI' ? 'AI' : 'あなた'}</span>
                                {t.text}
                            </div>
                        ))}
                    </div>
                    <div style={{ marginTop: 20, fontSize: 14, color: C.sub, letterSpacing: '0.08em', fontWeight: 700 }}>答え方は3つ。お好きな方法で</div>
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
                        声での会話が終わったら、× か「終了」を押します。話したことは、同じ画面に文字で残ります。<br />
                        無料で声の会話ができる時間は、1日ごとに決まっています。時間が切れたら、マイク入力か文字入力に切り替えて続けられます。
                    </Note>
                    <div style={{ marginTop: 16, fontSize: 14, color: C.sub, letterSpacing: '0.08em', fontWeight: 700 }}>聞かれること</div>
                    <ol style={{ listStyleType: 'decimal', margin: '4px 0 0', paddingLeft: 24, fontSize: 15.5 }}>
                        {ASKED.map(a => <li key={a}>{a}</li>)}
                    </ol>
                    <Note>
                        正解はありません。思いついたまま話してみてください。わからないときは、わからないで大丈夫です。<br />
                        途中でやめるときは「続きはあとで」と入力してください。早めに終えたいときは「シートを出して」と入力してください。
                    </Note>
                </Step>
                <Arrow />

                <Step n={6} title="出てきたシートを送る" time="1分">
                    最後に AI が「聞き取りシート」という見出しでまとめを出します。それをまるごとコピーして、俺に送ってください。
                    <CopyIconPicture />
                    <ul style={{ listStyleType: 'disc', margin: '10px 0 0', paddingLeft: 22, fontSize: 15.5 }}>
                        <li>印が見つからないときは、シートの文を長押しして「コピー」を選んでください。</li>
                        <li>シートが出てこないときは「シートを出して」と入力してください。</li>
                        <li>声で話していた方は、音声での会話を終えてから「シートを出して」と入力してください。</li>
                    </ul>
                    <div style={{ marginTop: 12, padding: '12px 14px', background: C.paper, border: `1px solid ${C.line}`, borderRadius: 12, fontSize: 15, lineHeight: 1.9 }}>
                        <div style={{ fontSize: 12, color: C.faint, letterSpacing: '0.12em', marginBottom: 2 }}>送り先</div>
                        note のメッセージで送ってください。下のボタンを押すと、俺宛てのメッセージ画面が開きます。そこに貼り付けて送信してください。
                        <div style={{ marginTop: 10 }}><a href={SEND_TO.href} target="_blank" rel="noopener noreferrer" style={btn(true)}>{SEND_TO.label}</a></div>
                        <div style={{ marginTop: 8, fontSize: 13.5, color: C.sub, lineHeight: 1.8 }}>note に登録していない方は、先に無料登録が必要です。俺の note のページのいちばん下にある「クリエイターへのお問い合わせ」からも、同じ画面を開けます。</div>
                    </div>
                    <Note>直さなくて大丈夫です。AI が出したまま送ってもらえると助かります。書き足したいことがあれば、下に1行足すだけで大丈夫です。</Note>
                </Step>

                <section style={{ marginTop: 40 }}>
                    <div style={{ fontFamily: EN, fontSize: 13, letterSpacing: '0.4em', color: C.gold, fontWeight: 700 }}>AFTER THAT</div>
                    <h2 style={{ margin: '6px 0 14px', fontSize: 25, fontWeight: 800, letterSpacing: '0.05em' }}>送ったあと</h2>
                    <div style={{ display: 'grid', gap: 10 }}>
                        {[
                            ['俺が作る', 'シートを読んで、カードの中身や絵、声、ゲームの形を決めて作ります。あとは待ってもらうだけです。'],
                            ['アプリが届く', 'できたら、アプリのリンクを送ります。押すと開きます。インストールも登録もいりません。'],
                            ['好きに使う', '毎日じゃなくても大丈夫です。気が向いたときに開いてみてください。合わなければ、そのまま閉じて大丈夫です。'],
                            ['気が向いたら、一言', 'ここが良い、ここが変、これが欲しい。そう思ったときに、note のメッセージで一言もらえたら嬉しいです。その都度、直します。期限はありません。'],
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
                    <a href="#step-1" style={btn(false)}>ステップ1に戻る</a>
                </div>
            </main>
        </div>
    );
}
