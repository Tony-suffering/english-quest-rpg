'use client';

import { useEffect, useRef, useState } from 'react';
import type { CardSpec } from '@/lib/duel';
import { DuelCard, DUEL_CSS, primeDuelArt } from '@/app/english/duel/DuelGame';

/**
 * WORD DUEL の旅のはじまり。TOEIC の単語RPGの、開いてから最初の3分。
 *   題 → 相棒を1体えらぶ → 野生との1戦(=レベル判定) → 相棒の必殺技(Part 5 形式の詠唱) → 出発点の土地と最初のデッキ
 * 主役は相棒(モンスター)。単語の札は、相棒が使う武器。
 * 判定: 野生が 500 の札から順に出す。点数帯ごとに2枚。2枚とも見切れたら上の帯へ。1枚でも外した帯が出発点。
 * 札の絵は本編の DuelCard をそのまま使う。相棒の絵は /study-monster の絵。
 * 記録: duel:quest:v1(相棒・出発点・見切った札・外した札)。本編へ行くときに duel:progress:v1:toeic-500 にデッキと出発点を書く。
 */
export type QC = { id: string; word: string; ja: string; line: string; lineJa: string; band: number; choices: string[]; spec: CardSpec };
type El = 'fire' | 'water' | 'grass';
type P5 = { k: string; s: string; c: string[]; a: number; tag?: string; n: string };
type Save = { el: El; start: number; ok: string[]; miss: string[]; at: number; spell?: boolean; party?: string[]; caughtAt?: number };
type Caught = { key: string; win: boolean; at: number };

const KEY = 'duel:quest:v1';
const PROG = 'duel:progress:v1:toeic-500';
const BANDS = [500, 600, 700, 800, 900];
const GOLD = '#F6C85F';
const serif = '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif';
const wait = (ms: number) => new Promise<void>(r => window.setTimeout(r, ms));
const mix = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** 相棒。型は本編の「十の型」の名前。名前と口上は下書き(別のAIに通す前) */
const PARTNERS: Record<El, { name: string; el: string; cls: string; en: string; say: string; color: string }> = {
    fire: { name: 'ヒダネ', el: '炎', cls: '竜脈', en: 'DRAGON', say: 'ためて、大きく焼く', color: '#EF4444' },
    water: { name: 'シズク', el: '水', cls: '軍勢', en: 'LEGION', say: '小さな札を並べて押し切る', color: '#3B82F6' },
    grass: { name: 'フタバ', el: '草', cls: '城壁', en: 'BASTION', say: '守りぬいて、最後に勝つ', color: '#22C55E' },
};
const WILD = { name: 'ピリ', img: '/study-monster/thunder-1.webp' };
const mon = (el: El) => `/study-monster/${el}-1.webp`;
/** 15体の名前(/study-monster と同じ。下書き)。key = <系統>-<段> */
const MON: Record<string, { n: string; el: string; c: string }> = {
    'fire-1': { n: 'ヒダネ', el: '炎', c: '#EF4444' }, 'fire-2': { n: 'ホムラ', el: '炎', c: '#EF4444' }, 'fire-3': { n: 'グレン', el: '炎', c: '#EF4444' },
    'water-1': { n: 'シズク', el: '水', c: '#3B82F6' }, 'water-2': { n: 'ナミカゼ', el: '水', c: '#3B82F6' }, 'water-3': { n: 'ワダツミ', el: '水', c: '#3B82F6' },
    'grass-1': { n: 'フタバ', el: '草', c: '#22C55E' }, 'grass-2': { n: 'ワカバジカ', el: '草', c: '#22C55E' }, 'grass-3': { n: 'タイジュ', el: '草', c: '#22C55E' },
    'thunder-1': { n: 'ピリ', el: '雷', c: '#EAB308' }, 'thunder-2': { n: 'ライハ', el: '雷', c: '#EAB308' }, 'thunder-3': { n: 'ゴウライ', el: '雷', c: '#EAB308' },
    'dark-1': { n: 'ヨツユ', el: '闇', c: '#8B5CF6' }, 'dark-2': { n: 'タソガレ', el: '闇', c: '#8B5CF6' }, 'dark-3': { n: 'ゲッショク', el: '闇', c: '#8B5CF6' },
};
const monImg = (k: string) => `/study-monster/${k}.webp`;
/** 土地ごとに出る野生(上の土地ほど育った姿) */
const WILDS: Record<number, string[]> = {
    500: ['dark-1', 'water-1', 'grass-1'], 600: ['fire-1', 'dark-1', 'thunder-2'], 700: ['water-2', 'dark-2', 'fire-2'],
    800: ['grass-2', 'thunder-2', 'dark-2'], 900: ['fire-3', 'water-3', 'dark-3'],
};
/** 土地 = 点数帯。名前は下書き */
const LANDS: { b: number; name: string }[] = [
    { b: 500, name: 'はじまりの森' }, { b: 600, name: '港町' }, { b: 700, name: '時計塔' }, { b: 800, name: '雪の峠' }, { b: 900, name: '王城' },
];
/** この旅で出会うもの。いま遊べる物だけ href を付ける */
const ROAD: { t: string; d: string; href?: string; now?: string }[] = [
    { t: '単語の対戦', d: 'デッキの20枚で戦う。見切った札は殿堂へ、空いた所に次の語', href: '/english/duel' },
    { t: 'Part 5 の詠唱', d: '相棒の必殺技。短文の穴埋めを当てると2倍。いまの1戦で使ったもの', now: 'いま使った' },
    { t: 'Part 6・7 の封書', d: '土地の住人からの手紙やメール。読み切ると報酬' },
    { t: 'ボス = ミニ模試', d: '土地の最後。Part 1〜7 から数問ずつ' },
    { t: '王城 = 本番形式の模試 200問', d: '2時間、L&R の全7パート', href: '/english/scorepass/10' },
];

const CSS = `
body > .particles-container, .particles-container { display: none !important; }
@keyframes q-in { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
@keyframes q-drop { 0% { opacity: 0; transform: translateY(-90px) scale(1.25) rotate(-6deg); } 70% { opacity: 1; transform: translateY(6px) scale(1) rotate(1deg); } 100% { transform: none; } }
@keyframes q-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }
@keyframes q-shake { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-10px); } 40% { transform: translateX(8px); } 60% { transform: translateX(-6px); } 80% { transform: translateX(3px); } }
@keyframes q-slash { 0% { opacity: 0; transform: translate(-60%, -50%) rotate(-28deg) scaleX(.1); } 30% { opacity: 1; transform: translate(-50%, -50%) rotate(-28deg) scaleX(1); } 100% { opacity: 0; transform: translate(-40%, -50%) rotate(-28deg) scaleX(1.1); } }
@keyframes q-break { 0% { transform: none; opacity: 1; } 100% { transform: scale(.7) rotate(12deg) translateY(40px); opacity: 0; } }
@keyframes q-charge { 0% { transform: translateY(0) scale(1); } 100% { transform: translateY(-160px) scale(.35); opacity: 0; } }
@keyframes q-flash { 0% { opacity: 0; } 12% { opacity: .95; } 100% { opacity: 0; } }
@keyframes q-pop { 0% { opacity: 0; transform: scale(.5); } 25% { opacity: 1; transform: scale(1.2); } 100% { opacity: 0; transform: translateY(-40px) scale(1); } }
@keyframes q-glow { 0%,100% { box-shadow: 0 0 0 2px rgba(246,200,95,.5), 0 0 18px rgba(246,200,95,.25); } 50% { box-shadow: 0 0 0 3px rgba(246,200,95,.95), 0 0 34px rgba(246,200,95,.6); } }
@keyframes q-banner { 0% { opacity: 0; transform: scaleX(.3); } 20% { opacity: 1; transform: none; } 80% { opacity: 1; } 100% { opacity: 0; } }
.q-btn { display: block; width: 100%; box-sizing: border-box; border: 2px solid rgba(212,175,55,.75); background: rgba(20,16,10,.9); color: #FFF8E2; font-weight: 800; font-size: 16px; border-radius: 12px; padding: 13px 12px; cursor: pointer; text-align: center; font-family: inherit; transition: transform .1s, border-color .2s; }
.q-btn:active { transform: scale(.97); }
.q-btn:hover { border-color: ${GOLD}; }
.q-cta { display: block; width: 100%; box-sizing: border-box; border: 2px solid #FFF6C8; background: linear-gradient(180deg, #F6C85F, #B8941E); color: #2A1F08; font-weight: 900; font-size: 18px; letter-spacing: 2px; border-radius: 14px; padding: 15px 20px; text-decoration: none; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,.55); cursor: pointer; font-family: inherit; }
.q-cta:active { transform: scale(.97); }
.q-ghost { display: block; width: 100%; box-sizing: border-box; border: 1px solid rgba(255,246,200,.4); background: rgba(255,255,255,.04); color: #E8D9A8; font-weight: 700; font-size: 14px; border-radius: 12px; padding: 11px 14px; cursor: pointer; text-align: center; text-decoration: none; font-family: inherit; }
.q-lbl { font-family: Arial, sans-serif; font-size: 11px; font-weight: 800; letter-spacing: .24em; color: ${GOLD}; }
`;

function Bar({ v, max, color, label }: { v: number; max: number; color: string; label: string }) {
    return (
        <div style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 800, color: '#FFF6C8', letterSpacing: 1, marginBottom: 3, textShadow: '0 1px 3px #000' }}><span>{label}</span><span>{v} / {max}</span></div>
            <div style={{ height: 8, borderRadius: 99, background: 'rgba(0,0,0,.55)', border: '1px solid rgba(255,246,200,.35)', overflow: 'hidden' }}>
                <div style={{ width: `${Math.max(0, v / max) * 100}%`, height: '100%', background: `linear-gradient(90deg, ${color}, #FFF6C8)`, transition: 'width .45s ease' }} />
            </div>
        </div>
    );
}

export default function Quest({ judge, ids }: { judge: QC[][]; ids: Record<number, string[]> }) {
    primeDuelArt(['card-back', ...judge.flat().map(c => `card-${c.id}`)]);
    const all = judge.flat();
    const byId = (id: string) => all.find(c => c.id === id);

    const [view, setView] = useState<'title' | 'pick' | 'battle' | 'result' | 'field' | 'catch'>('title');
    const [caught, setCaught] = useState<Caught | null>(null);
    const [fled, setFled] = useState<string | null>(null);
    const [el, setEl] = useState<El | null>(null);
    const [save, setSave] = useState<Save | null>(null);
    // 判定の1戦
    const [bi, setBi] = useState(0);             // いまの点数帯(0〜4)
    const [ci, setCi] = useState(0);             // その帯の何枚目(0,1)
    const [phase, setPhase] = useState<'appear' | 'ask' | 'quiz' | 'hit' | 'miss' | 'turn' | 'spell' | 'spellres' | 'win'>('appear');
    const [order, setOrder] = useState<string[]>([]);
    const [pick, setPick] = useState<string | null>(null);
    const [ok, setOk] = useState<string[]>([]);
    const [miss, setMiss] = useState<string[]>([]);
    const [wildHp, setWildHp] = useState(10);
    const [myHp, setMyHp] = useState(20);
    const [hitMe, setHitMe] = useState(0);
    const [banner, setBanner] = useState<{ t: string; k: number } | null>(null);
    const [flash, setFlash] = useState(0);
    const [p5, setP5] = useState<P5 | null>(null);
    const [p5pick, setP5pick] = useState<number | null>(null);
    const [mute, setMute] = useState(false);
    const audio = useRef<HTMLAudioElement | null>(null);
    const started = useRef(0);

    // 前に判定を済ませていれば、出発点の画面から
    useEffect(() => {
        try {
            if (/[?&]reset\b/.test(window.location.search)) { localStorage.removeItem(KEY); return; }
            const s = JSON.parse(localStorage.getItem(KEY) || 'null') as Save | null;
            if (s && s.el && s.start) {
                setSave(s); setEl(s.el); setView('result');
                const c = JSON.parse(localStorage.getItem('duel:quest:caught:v1') || 'null') as Caught | null;
                if (c && MON[c.key] && c.at > (s.caughtAt || 0)) {
                    const party = s.party || [`${s.el}-1`, 'thunder-1'];
                    const n: Save = { ...s, caughtAt: c.at, party: c.win && !party.includes(c.key) ? [...party, c.key] : party };
                    localStorage.setItem(KEY, JSON.stringify(n)); setSave(n);
                    if (c.win) { setCaught(c); setView('catch'); } else { setFled(c.key); setView('field'); }
                } else if (/[?&]back\b/.test(window.location.search)) setView('field');
                if (/[?&]back\b/.test(window.location.search)) window.history.replaceState(null, '', window.location.pathname);
            }
            setMute(localStorage.getItem('duel:quest:mute:v1') === '1');
        } catch { /* 無ければ最初から */ }
    }, []);
    // 必殺技の詠唱に使う Part 5(自作模試8回分の240問から1問)
    useEffect(() => {
        if (view !== 'battle' || p5) return;
        fetch('/duel/reading.json').then(r => r.json()).then((d: { p5: P5[] }) => { const list = (d.p5 || []).filter(q => q.s.length < 170); if (list.length) setP5(list[Math.floor(Math.random() * list.length)]); }).catch(() => { /* 読めなければ詠唱なしで押し切る */ });
    }, [view, p5]);

    const say = (id: string) => {
        if (mute) return;
        try { audio.current?.pause(); const a = new Audio(`/duel/voice/w-${id}.mp3`); a.volume = .9; audio.current = a; a.play().catch(() => { /* 鳴らなくても進む */ }); } catch { /* 同上 */ }
    };
    const show = (t: string) => setBanner({ t, k: Date.now() });
    const card = judge[bi]?.[ci];

    // 札が出る
    useEffect(() => {
        if (view !== 'battle' || phase !== 'appear' || !card) return;
        say(card.id);
        const t = window.setTimeout(() => setPhase('ask'), 650);
        return () => window.clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [view, phase, bi, ci]);

    const begin = (e: El) => {
        setEl(e); setView('battle'); setBi(0); setCi(0); setOk([]); setMiss([]); setWildHp(10); setMyHp(20); setPhase('appear'); setP5pick(null);
        started.current = Date.now();
        window.setTimeout(() => show(`野生の${WILD.name}が あらわれた`), 50);
    };
    const know = () => { if (!card) return; setOrder(mix(card.choices)); setPick(null); setPhase('quiz'); };
    const dontKnow = () => { if (!card) return; setPick(null); landMiss(); };
    const answer = (c: string) => {
        if (!card || pick) return;
        setPick(c);
        if (c === card.ja) { setOk(o => [...o, card.id]); setWildHp(h => Math.max(1, h - 1)); setPhase('hit'); window.setTimeout(next, 1250); }
        else window.setTimeout(landMiss, 700);
    };
    function landMiss() {
        if (!card) return;
        setMiss(m => [...m, card.id]); setMyHp(h => Math.max(4, h - 2)); setHitMe(k => k + 1); setPhase('miss');
    }
    /** 次の札へ。帯の2枚目を終えたら、2枚とも見切れていれば上の帯へ。ちがえば判定はここまで */
    function next() {
        setPick(null);
        if (ci === 0) { setCi(1); setPhase('appear'); return; }
        // 外した札は miss に入っている(見切った札の流れでは miss は変わらない)
        const clear = !judge[bi].some(c => miss.includes(c.id));
        if (clear && bi < BANDS.length - 1) { setBi(bi + 1); setCi(0); setPhase('appear'); window.setTimeout(() => show(`${BANDS[bi + 1]} の札が来る`), 30); }
        else { setPhase('turn'); window.setTimeout(() => show(`${el ? PARTNERS[el].name : '相棒'}の番`), 30); }
    }
    const startBand = () => {
        // 1枚でも外した最初の帯。全部見切れたら 900
        for (let i = 0; i < BANDS.length; i++) if (judge[i].some(c => miss.includes(c.id))) return BANDS[i];
        return BANDS[Math.min(bi, BANDS.length - 1)];
    };
    const toSpell = () => { if (p5) setPhase('spell'); else finish(false); };
    const castSpell = (i: number) => {
        if (p5pick !== null || !p5) return;
        setP5pick(i);
        setPhase('spellres');
    };
    function finish(spell: boolean) {
        setFlash(k => k + 1); setWildHp(0); setPhase('win');
        const s: Save = { el: el as El, start: startBand(), ok, miss, at: Date.now(), spell, party: [`${el}-1`, 'thunder-1'], caughtAt: Date.now() };
        try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* 保存できなくても続く */ }
        setSave(s);
        show(spell ? '必殺 ・ 詠唱成功' : '押し切った');
    }

    /** デッキ20枚: 外した札が先、残りは出発点の帯から */
    const bag = (s: Save) => {
        const out = s.miss.filter(id => byId(id));
        for (const id of ids[s.start] || []) { if (out.length >= 20) break; if (!out.includes(id) && !s.ok.includes(id)) out.push(id); }
        return out.slice(0, 20);
    };
    /** 本編へ: デッキと出発点を本編の記録に書く。見切った札は殿堂(糸)に。幕開けと練習は済んだ扱い */
    const writeProg = () => {
        if (!save) return;
        try {
            const p = JSON.parse(localStorage.getItem(PROG) || 'null') || { words: {}, placed: false, start: 0, bosses: [], deck: [], bench: [], loot: [] };
            for (const id of save.ok) { const o = p.words[id]; if (!o || !(o.ok || []).length) p.words[id] = { seen: (o?.seen || 0) + 1, ok: ['q0'], miss: o?.miss || 0 }; }
            const mine = bag(save);
            p.deck = [...mine, ...((p.deck || []) as string[]).filter(id => !mine.includes(id))].filter((id, i, a) => a.indexOf(id) === i && !save.ok.includes(id)).slice(0, 20);
            p.placed = true; p.start = Math.max(0, BANDS.indexOf(save.start));
            localStorage.setItem(PROG, JSON.stringify(p));
            localStorage.setItem('duel:demo:seen:v1', '1'); localStorage.setItem('duel:tutor:done:v1', '1');
        } catch { /* 書けなくても本編は開く */ }
    };
    const go = () => { writeProg(); window.location.href = '/english/duel'; };
    /** 野生に挑む: 本編のカードバトルへ。相棒が自分のリーダー、野生が相手のリーダー */
    const fight = (k: string) => { writeProg(); window.location.href = `/english/duel?from=quest&wild=${k}`; };
    const again = () => { try { localStorage.removeItem(KEY); } catch { /* 同上 */ } setSave(null); setView('pick'); };
    const toggleMute = () => { const m = !mute; setMute(m); try { localStorage.setItem('duel:quest:mute:v1', m ? '1' : '0'); } catch { /* 同上 */ } };

    const P = el ? PARTNERS[el] : null;
    const shell: React.CSSProperties = { position: 'fixed', inset: 0, overflow: 'auto', background: '#0B0907', color: '#FFF8E2', fontFamily: '"Hiragino Sans", "Yu Gothic", "Noto Sans JP", sans-serif', zIndex: 50 };
    const col: React.CSSProperties = { position: 'relative', maxWidth: 460, margin: '0 auto', minHeight: '100%', padding: '18px 18px 28px', boxSizing: 'border-box' };
    const bg = (src: string, dim = .55): React.CSSProperties => ({ position: 'fixed', inset: 0, backgroundImage: `linear-gradient(rgba(11,9,7,${dim}), rgba(11,9,7,${dim + .2})), url(${src})`, backgroundSize: 'cover', backgroundPosition: '50% 40%', zIndex: -1 });

    return (
        <div id="duel-quest" style={shell}>
            <style>{DUEL_CSS}</style>
            <style>{CSS}</style>
            {banner && <div key={banner.k} style={{ position: 'fixed', top: '30%', left: 0, right: 0, zIndex: 80, pointerEvents: 'none', textAlign: 'center', animation: 'q-banner 1.6s forwards' }}><div style={{ display: 'inline-block', padding: '10px 34px', background: 'linear-gradient(90deg, transparent, rgba(11,9,7,.92) 15%, rgba(11,9,7,.92) 85%, transparent)', borderTop: `1px solid ${GOLD}`, borderBottom: `1px solid ${GOLD}`, fontFamily: serif, fontWeight: 800, fontSize: 22, letterSpacing: 3, color: '#FFF6C8' }}>{banner.t}</div></div>}
            {flash > 0 && <div key={flash} style={{ position: 'fixed', inset: 0, background: '#FFF6C8', zIndex: 79, pointerEvents: 'none', animation: 'q-flash .9s forwards' }} />}

            {/* ── 題 ── */}
            {view === 'title' && (
                <div style={{ ...col, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', minHeight: '100vh' }}>
                    <div style={bg('/duel/official/hero-tall.webp', .1)} />
                    <div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, height: '58%', background: 'linear-gradient(180deg, transparent, rgba(11,9,7,.72) 45%, rgba(11,9,7,.92))', zIndex: -1 }} />
                    <div style={{ animation: 'q-in .7s both' }}>
                        <div className="q-lbl">TOEIC&reg; L&amp;R 頻出990語の単語RPG</div>
                        <h1 style={{ fontFamily: serif, fontWeight: 900, fontSize: 52, lineHeight: 1.05, letterSpacing: 3, margin: '10px 0 10px', textShadow: '0 4px 24px rgba(0,0,0,.8)' }}>WORD<br />DUEL</h1>
                        <p style={{ fontSize: 15, lineHeight: 1.9, margin: '0 0 22px', textShadow: '0 1px 6px #000' }}>相棒と、単語の旅に出る。<br />最初の1戦で、あなたの点数帯が決まる。</p>
                        <button className="q-cta" onClick={() => setView('pick')}>はじめる</button>
                        <p style={{ fontSize: 10, color: 'rgba(255,246,200,.55)', lineHeight: 1.6, margin: '16px 0 0' }}>TOEIC is a registered trademark of ETS. This product is not endorsed or approved by ETS.</p>
                    </div>
                </div>
            )}

            {/* ── 相棒えらび ── */}
            {view === 'pick' && (
                <div style={col}>
                    <div style={bg('/study-monster/map.webp', .5)} />
                    <div style={{ textAlign: 'center', margin: '16px 0 18px', animation: 'q-in .5s both' }}>
                        <div className="q-lbl">PARTNER</div>
                        <h2 style={{ fontFamily: serif, fontWeight: 900, fontSize: 26, letterSpacing: 2, margin: '8px 0 6px' }}>相棒をえらぶ</h2>
                        <p style={{ fontSize: 13, color: '#E8D9A8', margin: 0 }}>単語の札を使って戦うのは、この子。</p>
                    </div>
                    <div style={{ display: 'grid', gap: 12 }}>
                        {(Object.keys(PARTNERS) as El[]).map((e, k) => {
                            const p = PARTNERS[e];
                            return (
                                <button key={e} onClick={() => begin(e)} data-partner={e} style={{ display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left', padding: '12px 14px', borderRadius: 16, border: `2px solid ${p.color}`, background: `linear-gradient(110deg, ${p.color}33, rgba(11,9,7,.88) 55%)`, color: '#FFF8E2', cursor: 'pointer', fontFamily: 'inherit', animation: `q-in .5s ${.1 + k * .1}s both` }}>
                                    <img src={mon(e)} alt="" width={96} height={96} style={{ width: 96, height: 96, objectFit: 'contain', flex: 'none', filter: 'drop-shadow(0 6px 12px rgba(0,0,0,.6))', animation: `q-float ${2.4 + k * .3}s ease-in-out infinite` }} />
                                    <span style={{ display: 'block' }}>
                                        <span style={{ display: 'block', fontSize: 11, fontWeight: 800, letterSpacing: 2, color: p.color }}>{p.el} ・ {p.cls}の型 {p.en}</span>
                                        <span style={{ display: 'block', fontFamily: serif, fontWeight: 900, fontSize: 24, letterSpacing: 2, margin: '2px 0' }}>{p.name}</span>
                                        <span style={{ display: 'block', fontSize: 13, color: '#E8D9A8' }}>{p.say}</span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* ── 野生との1戦(レベル判定) ── */}
            {view === 'battle' && P && el && (
                <div style={{ ...col, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
                    <div style={bg('/study-monster/battle.webp', .25)} />
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ flex: 1 }}><Bar v={wildHp} max={10} color="#EAB308" label={`野生の${WILD.name}`} /></div>
                        <button onClick={toggleMute} className="q-ghost" style={{ width: 'auto', padding: '5px 10px', fontSize: 11 }}>{mute ? '音 OFF' : '音 ON'}</button>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
                        <img src={WILD.img} alt="" width={120} height={120} style={{ width: 120, height: 120, objectFit: 'contain', filter: 'drop-shadow(0 8px 14px rgba(0,0,0,.7))', animation: phase === 'win' ? 'q-break .8s forwards' : 'q-float 2.6s ease-in-out infinite' }} />
                    </div>

                    {/* 判定の段 */}
                    <div style={{ display: 'flex', gap: 4, justifyContent: 'center', margin: '0 0 8px' }}>
                        {BANDS.map((b, i) => {
                            const done = i < bi || (i === bi && ['turn', 'spell', 'spellres', 'win'].includes(phase));
                            const bad = judge[i].some(c => miss.includes(c.id));
                            return <span key={b} style={{ fontSize: 11, fontWeight: 800, padding: '3px 9px', borderRadius: 99, border: `1px solid ${i === bi && !done ? GOLD : 'rgba(255,246,200,.3)'}`, background: done ? (bad ? 'rgba(239,68,68,.35)' : 'rgba(34,197,94,.3)') : i === bi ? 'rgba(246,200,95,.2)' : 'rgba(0,0,0,.4)', color: '#FFF6C8' }}>{b}</span>;
                        })}
                    </div>

                    {/* 札 */}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 250, position: 'relative' }}>
                        {card && ['appear', 'ask', 'quiz', 'hit', 'miss'].includes(phase) && (
                            <div key={card.id} data-answer={process.env.NODE_ENV !== 'production' ? card.ja : undefined} style={{ position: 'relative', animation: phase === 'hit' ? 'q-break .7s .45s forwards' : 'q-drop .55s cubic-bezier(.2,1.2,.4,1) both' }}>
                                <div onClick={() => say(card.id)} style={{ cursor: 'pointer' }}><DuelCard spec={{ ...card.spec, ability: 'NONE', spell: undefined, ja: phase === 'miss' || phase === 'hit' ? card.spec.ja : '' }} w={168} noCost /></div>
                                {phase === 'hit' && <>
                                    <div style={{ position: 'absolute', left: '50%', top: '50%', width: 260, height: 5, background: 'linear-gradient(90deg, transparent, #FFF6C8, #fff, #FFF6C8, transparent)', boxShadow: `0 0 18px ${GOLD}`, animation: 'q-slash .5s forwards' }} />
                                    <div style={{ position: 'absolute', left: 0, right: 0, top: '38%', textAlign: 'center', fontFamily: serif, fontWeight: 900, fontSize: 40, color: '#FFF6C8', textShadow: `0 0 18px ${GOLD}, 0 2px 0 #000`, animation: 'q-pop 1.1s forwards' }}>一撃</div>
                                </>}
                            </div>
                        )}
                        {phase === 'turn' && (
                            <div style={{ textAlign: 'center', animation: 'q-in .5s both' }}>
                                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10, minHeight: 90 }}>
                                    {ok.slice(0, 8).map((id, k) => { const c = byId(id); return c ? <div key={id} style={{ marginLeft: k ? -44 : 0, transform: `rotate(${(k - (Math.min(ok.length, 8) - 1) / 2) * 7}deg)`, animation: `q-charge .7s ${1.1 + k * .08}s forwards` }}><DuelCard spec={{ ...c.spec, ability: 'NONE', spell: undefined }} w={64} noCost /></div> : null; })}
                                </div>
                                <p style={{ fontSize: 15, lineHeight: 1.8, margin: 0, textShadow: '0 1px 4px #000' }}>
                                    {ok.length ? <>{P.name}が、見切った札 <b style={{ color: GOLD }}>{ok.length}枚</b> の力をためる。</> : <>{P.name}が、力をためる。</>}
                                </p>
                            </div>
                        )}
                        {(phase === 'spell' || phase === 'spellres') && p5 && (
                            <div style={{ width: '100%', animation: 'q-in .45s both' }}>
                                <div className="q-lbl" style={{ textAlign: 'center' }}>必殺技の詠唱 ・ Part 5 形式</div>
                                <div style={{ margin: '10px 0 0', padding: '16px 16px', borderRadius: 12, background: 'linear-gradient(180deg, #F7EED6, #E9DCB8)', color: '#2A1F08', border: `2px solid ${GOLD}`, fontFamily: 'Georgia, serif', fontSize: 15.5, lineHeight: 1.65, animation: 'q-glow 2.4s ease-in-out infinite' }}>{p5.s}</div>
                            </div>
                        )}
                        {phase === 'win' && (
                            <div style={{ textAlign: 'center', animation: 'q-in .6s .5s both' }}>
                                <img src={WILD.img} alt="" width={110} height={110} style={{ width: 110, height: 110, objectFit: 'contain', filter: 'drop-shadow(0 0 18px rgba(246,200,95,.7))' }} />
                                <p style={{ fontFamily: serif, fontWeight: 900, fontSize: 22, letterSpacing: 2, margin: '6px 0 4px' }}>{WILD.name}が 仲間になった</p>
                                <p style={{ fontSize: 13, color: '#E8D9A8', margin: 0 }}>見切った札 {ok.length}枚 ・ デッキに入った札 {miss.length}枚</p>
                            </div>
                        )}
                    </div>

                    {/* 相棒 */}
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, margin: '6px 0 12px' }}>
                        <img key={hitMe} src={mon(el)} alt="" width={96} height={96} style={{ width: 96, height: 96, objectFit: 'contain', flex: 'none', filter: 'drop-shadow(0 8px 14px rgba(0,0,0,.7))', transform: 'scaleX(-1)', animation: hitMe ? 'q-shake .4s' : undefined }} />
                        <div style={{ flex: 1, paddingBottom: 10 }}><Bar v={myHp} max={20} color={P.color} label={`${P.name} ・ ${P.cls}`} /></div>
                    </div>

                    {/* 操作 */}
                    <div style={{ minHeight: 150 }}>
                        {phase === 'ask' && card && (
                            <div style={{ animation: 'q-in .3s both' }}>
                                <p style={{ textAlign: 'center', fontSize: 14, margin: '0 0 10px', textShadow: '0 1px 4px #000' }}>{WILD.name}が <b style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 17, color: GOLD }}>{card.word}</b> を放った。</p>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                    <button className="q-btn" onClick={know} style={{ borderColor: GOLD }}>知ってる</button>
                                    <button className="q-btn" onClick={dontKnow}>知らない</button>
                                </div>
                            </div>
                        )}
                        {phase === 'quiz' && card && (
                            <div style={{ display: 'grid', gap: 8, animation: 'q-in .25s both' }}>
                                <p style={{ textAlign: 'center', fontSize: 13, color: '#E8D9A8', margin: '0 0 2px' }}>意味はどれ?</p>
                                {order.map(c => {
                                    const right = pick && c === card.ja, wrong = pick === c && c !== card.ja;
                                    return <button key={c} className="q-btn" onClick={() => answer(c)} style={{ borderColor: right ? '#22C55E' : wrong ? '#EF4444' : undefined, background: right ? 'rgba(34,197,94,.3)' : wrong ? 'rgba(239,68,68,.3)' : undefined }}>{c}</button>;
                                })}
                            </div>
                        )}
                        {phase === 'miss' && card && (
                            <div style={{ animation: 'q-in .3s both' }}>
                                <div style={{ padding: '12px 14px', borderRadius: 12, background: 'rgba(11,9,7,.85)', border: '1px solid rgba(255,246,200,.3)', marginBottom: 10 }}>
                                    <div style={{ fontSize: 15, fontWeight: 800 }}><span style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', color: GOLD }}>{card.word}</span> = {card.ja}</div>
                                    <div style={{ fontFamily: 'Georgia, serif', fontSize: 13.5, lineHeight: 1.55, marginTop: 6, color: '#FFF6C8' }}>{card.line}</div>
                                    <div style={{ fontSize: 12, lineHeight: 1.6, marginTop: 3, color: '#C9BB94' }}>{card.lineJa}</div>
                                </div>
                                <button className="q-btn" onClick={next}>デッキに入れて、次へ</button>
                            </div>
                        )}
                        {phase === 'turn' && <button className="q-cta" onClick={toSpell} style={{ animation: 'q-in .4s 1.6s both' }}>必殺技を放つ</button>}
                        {phase === 'spell' && p5 && (
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, animation: 'q-in .3s both' }}>
                                {p5.c.map((c, i) => <button key={c} className="q-btn" onClick={() => castSpell(i)} style={{ fontFamily: 'Georgia, serif', fontSize: 15 }}>{c}</button>)}
                            </div>
                        )}
                        {phase === 'spellres' && p5 && p5pick !== null && (
                            <div style={{ animation: 'q-in .3s both' }}>
                                <div style={{ padding: '12px 14px', borderRadius: 12, background: 'rgba(11,9,7,.88)', border: `1px solid ${p5pick === p5.a ? '#22C55E' : '#EF4444'}`, marginBottom: 10 }}>
                                    <div style={{ fontWeight: 900, fontSize: 15, color: p5pick === p5.a ? '#86EFAC' : '#FCA5A5' }}>{p5pick === p5.a ? '詠唱成功 ・ 2倍' : `正解は ${p5.c[p5.a]}`}{p5.tag ? <span style={{ fontSize: 11, color: '#C9BB94', marginLeft: 8 }}>{p5.tag}</span> : null}</div>
                                    <div style={{ fontSize: 12.5, lineHeight: 1.7, marginTop: 6, color: '#E8D9A8' }}>{p5.n}</div>
                                </div>
                                <button className="q-cta" onClick={() => finish(p5pick === p5.a)}>{p5pick === p5.a ? '必殺' : 'それでも押し切る'}</button>
                            </div>
                        )}
                        {phase === 'win' && <button className="q-cta" onClick={() => setView('result')} style={{ animation: 'q-in .4s 1.2s both' }}>出発点を見る</button>}
                    </div>
                </div>
            )}

            {/* ── 野原: 野生と出会う。押すとカードバトル ── */}
            {view === 'field' && save && (() => {
                const si = Math.max(0, BANDS.indexOf(save.start));
                const land = LANDS[si];
                const party = save.party || [`${save.el}-1`, 'thunder-1'];
                const spots = [{ x: 24, y: 34 }, { x: 70, y: 42 }, { x: 46, y: 16 }];
                return (
                    <div style={{ ...col, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
                        <div style={bg('/study-monster/map.webp', .05)} />
                        <div style={{ textAlign: 'center', margin: '6px 0 0', animation: 'q-in .4s both' }}>
                            <div className="q-lbl">{save.start} ・ FIELD</div>
                            <h2 style={{ fontFamily: serif, fontWeight: 900, fontSize: 26, letterSpacing: 3, margin: '4px 0 0', textShadow: '0 2px 12px #000' }}>{land.name}の野原</h2>
                        </div>
                        <div style={{ position: 'relative', flex: 1, minHeight: 380 }}>
                            {[...(WILDS[save.start] || WILDS[500]).filter(k => !party.includes(k)), ...Object.keys(MON).filter(k => !party.includes(k) && k.endsWith(save.start >= 900 ? '-3' : save.start >= 700 ? '-2' : '-1'))].filter((k, i, a) => a.indexOf(k) === i).slice(0, 3).map((k, i) => {
                                const m = MON[k]; const sp = spots[i];
                                const have = party.includes(k);
                                return (
                                    <button key={k} onClick={() => fight(k)} data-wild={k} style={{ position: 'absolute', left: `${sp.x}%`, top: `${sp.y}%`, transform: 'translate(-50%, 0)', border: 'none', background: 'none', cursor: 'pointer', textAlign: 'center', padding: 0, fontFamily: 'inherit', color: '#FFF8E2' }}>
                                        <div style={{ position: 'relative', width: 104, height: 104 }}>
                                            <div style={{ position: 'absolute', left: 10, right: 10, bottom: 0, height: 18, borderRadius: '50%', background: 'radial-gradient(rgba(0,0,0,.55), transparent 70%)' }} />
                                            <img src={monImg(k)} alt="" width={104} height={104} style={{ width: 104, height: 104, objectFit: 'contain', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,.6))', animation: `q-float ${2.2 + i * .4}s ease-in-out infinite` }} />
                                        </div>
                                        <div style={{ display: 'inline-block', marginTop: 2, padding: '3px 12px', borderRadius: 99, background: 'rgba(11,9,7,.82)', border: `1px solid ${m.c}`, fontSize: 12.5, fontWeight: 800, whiteSpace: 'nowrap' }}>{have ? '仲間 ・ ' : '野生の'}{m.n} <span style={{ color: m.c }}>{m.el}</span></div>
                                    </button>
                                );
                            })}
                        </div>
                        {fled && MON[fled] && <p style={{ textAlign: 'center', fontSize: 13.5, margin: '0 0 10px', padding: '8px 12px', borderRadius: 10, background: 'rgba(11,9,7,.85)', border: '1px solid rgba(239,68,68,.6)' }}>{MON[fled].n}に逃げられた。デッキを見直して、もう一度。</p>}
                        <div style={{ padding: '12px 14px', borderRadius: 14, background: 'rgba(11,9,7,.86)', border: '1px solid rgba(255,246,200,.25)', marginBottom: 10 }}>
                            <div style={{ fontSize: 13, lineHeight: 1.75, color: '#E8D9A8' }}>野生を押すと、カードバトル。<b style={{ color: '#FFF6C8' }}>相棒がデッキの単語で戦う。</b>勝てば、その野生が仲間になる。相手が出した札の意味が分かれば、一撃で倒せる。</div>
                            <div style={{ display: 'flex', gap: 6, marginTop: 10, alignItems: 'center' }}>
                                <span style={{ fontSize: 11, fontWeight: 800, color: GOLD, letterSpacing: 2 }}>隊</span>
                                {party.map(k => <img key={k} src={monImg(k)} alt={MON[k]?.n} title={MON[k]?.n} width={38} height={38} style={{ width: 38, height: 38, objectFit: 'contain', borderRadius: '50%', background: 'rgba(255,255,255,.08)', border: `1px solid ${MON[k]?.c || GOLD}` }} />)}
                                <span style={{ fontSize: 11, color: '#C9BB94', marginLeft: 'auto' }}>{party.length} / 15</span>
                            </div>
                        </div>
                        <button className="q-ghost" onClick={() => setView('result')}>出発点の画面へ</button>
                    </div>
                );
            })()}

            {view === 'catch' && caught && MON[caught.key] && (
                <div style={{ ...col, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', textAlign: 'center' }}>
                    <div style={bg('/study-monster/battle.webp', .35)} />
                    <div style={{ position: 'relative', width: 220, height: 220 }}>
                        <img src={monImg(caught.key)} alt="" width={180} height={180} style={{ position: 'absolute', left: 20, top: 20, width: 180, height: 180, objectFit: 'contain', filter: 'drop-shadow(0 0 22px rgba(246,200,95,.7))', animation: 'q-shake .5s .9s 3' }} />
                        {[0, 1, 2, 3].map(i => <div key={i} style={{ position: 'absolute', inset: 10 + i * 8, borderRadius: '50%', border: `2px solid ${GOLD}`, opacity: .8, transform: `rotate(${i * 40}deg) scaleY(.35)`, boxShadow: `0 0 14px ${GOLD}`, animation: `q-in .4s ${i * .15}s both` }} />)}
                    </div>
                    <div style={{ animation: 'q-in .6s 2.4s both' }}>
                        <div className="q-lbl">CAUGHT</div>
                        <p style={{ fontFamily: serif, fontWeight: 900, fontSize: 28, letterSpacing: 3, margin: '8px 0 4px' }}>{MON[caught.key].n}を つかまえた</p>
                        <p style={{ fontSize: 13.5, color: '#E8D9A8', margin: '0 0 22px' }}>隊に入った。{save?.party?.length || 0} / 15</p>
                        <button className="q-cta" onClick={() => setView('field')}>野原へ戻る</button>
                    </div>
                </div>
            )}

            {/* ── 出発点の土地 ── */}
            {view === 'result' && save && (() => {
                const p = PARTNERS[save.el];
                const si = BANDS.indexOf(save.start);
                const land = LANDS[si] || LANDS[0];
                const b = bag(save);
                const shown = save.miss.map(byId).filter(Boolean) as QC[];
                return (
                    <div style={col}>
                        <div style={bg('/study-monster/map.webp', .62)} />
                        <div style={{ textAlign: 'center', margin: '18px 0 20px', animation: 'q-in .5s both' }}>
                            <div className="q-lbl">YOUR START</div>
                            <div style={{ fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 64, lineHeight: 1.05, color: GOLD, textShadow: '0 4px 24px rgba(0,0,0,.8)', marginTop: 6 }}>{save.start}</div>
                            <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 24, letterSpacing: 3, marginTop: 2 }}>{land.name}</div>
                            <p style={{ fontSize: 13.5, lineHeight: 1.8, color: '#E8D9A8', margin: '8px 0 0' }}>あなたの単語は、{save.start}点の帯から。{si > 0 ? <><br />ここより下の帯は、もう見切れている。</> : <><br />いちばん最初の土地から、全部を拾っていく。</>}</p>
                        </div>

                        {/* 土地のならび */}
                        <div style={{ display: 'flex', alignItems: 'center', margin: '0 0 22px' }}>
                            {LANDS.map((l, i) => (
                                <div key={l.b} style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
                                    <div style={{ textAlign: 'center', flex: 'none', width: 58 }}>
                                        <div style={{ width: i === si ? 22 : 14, height: i === si ? 22 : 14, margin: '0 auto', borderRadius: 99, background: i < si ? '#22C55E' : i === si ? GOLD : 'rgba(255,246,200,.18)', border: '2px solid #FFF6C8', boxShadow: i === si ? `0 0 16px ${GOLD}` : undefined }} />
                                        <div style={{ fontSize: 10.5, fontWeight: 800, marginTop: 5, color: i === si ? GOLD : '#E8D9A8' }}>{l.b}</div>
                                        <div style={{ fontSize: 9.5, color: '#C9BB94', whiteSpace: 'nowrap' }}>{l.name}</div>
                                    </div>
                                    {i < LANDS.length - 1 && <div style={{ flex: 1, height: 2, background: i < si ? '#22C55E' : 'rgba(255,246,200,.25)', marginBottom: 28 }} />}
                                </div>
                            ))}
                        </div>

                        {/* 隊 */}
                        <div className="q-lbl" style={{ marginBottom: 8 }}>PARTY</div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 22 }}>
                            {(save.party || [`${save.el}-1`, 'thunder-1']).map((k, i) => ({ img: monImg(k), n: MON[k]?.n || k, s: i === 0 ? `${p.el} ・ ${p.cls}` : `${MON[k]?.el || ''} ・ 仲間`, c: MON[k]?.c || GOLD })).map(m => (
                                <div key={m.n} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderRadius: 12, border: `1px solid ${m.c}`, background: 'rgba(11,9,7,.75)' }}>
                                    <img src={m.img} alt="" width={52} height={52} style={{ width: 52, height: 52, objectFit: 'contain' }} />
                                    <div><div style={{ fontFamily: serif, fontWeight: 900, fontSize: 16 }}>{m.n}</div><div style={{ fontSize: 10.5, color: '#C9BB94' }}>{m.s}</div></div>
                                </div>
                            ))}
                        </div>

                        {/* デッキ */}
                        <div className="q-lbl" style={{ marginBottom: 8 }}>BAG {b.length} / 20</div>
                        <p style={{ fontSize: 13, lineHeight: 1.75, color: '#E8D9A8', margin: '0 0 10px' }}>
                            {shown.length ? <>判定で外した <b style={{ color: '#FFF6C8' }}>{shown.length}枚</b> が先に入った。</> : null}
                            残り {Math.max(0, b.length - shown.length)}枚は {save.start}点の帯から。見切った札は殿堂へ行き、空いた所に次の語が入る。
                        </p>
                        {shown.length > 0 && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 22 }}>
                            {shown.map(c => <div key={c.id} style={{ textAlign: 'center' }}><DuelCard spec={{ ...c.spec, ability: 'NONE', spell: undefined }} w={78} noCost /><div style={{ fontSize: 10.5, color: '#E8D9A8', marginTop: 3, maxWidth: 78 }}>{c.ja}</div></div>)}
                        </div>}

                        <button className="q-cta" onClick={() => setView('field')} style={{ marginBottom: 10 }}>{land.name}の野原へ出る</button>
                        <button className="q-ghost" onClick={go} style={{ marginBottom: 10 }}>町で、デッキの単語と戦う</button>
                        <button className="q-ghost" onClick={again}>判定の1戦を、もう一度</button>

                        {/* この旅で出会うもの */}
                        <div className="q-lbl" style={{ margin: '28px 0 10px' }}>ON THE ROAD</div>
                        <div style={{ display: 'grid', gap: 8 }}>
                            {ROAD.map(r => {
                                const inner = <><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}><b style={{ fontSize: 14 }}>{r.t}</b><span style={{ fontSize: 10.5, fontWeight: 800, color: r.href || r.now ? '#86EFAC' : '#C9BB94', flex: 'none' }}>{r.now || (r.href ? 'いま遊べる' : 'これから')}</span></div><div style={{ fontSize: 12, color: '#C9BB94', marginTop: 3, lineHeight: 1.6 }}>{r.d}</div></>;
                                const st: React.CSSProperties = { display: 'block', padding: '11px 14px', borderRadius: 12, border: `1px solid ${r.href ? 'rgba(134,239,172,.5)' : 'rgba(255,246,200,.2)'}`, background: 'rgba(11,9,7,.78)', color: '#FFF8E2', textDecoration: 'none' };
                                return r.href ? <a key={r.t} href={r.href} style={st}>{inner}</a> : <div key={r.t} style={st}>{inner}</div>;
                            })}
                        </div>
                        <p style={{ fontSize: 10, color: 'rgba(255,246,200,.45)', lineHeight: 1.6, margin: '22px 0 0' }}>問題はすべて自作です。TOEIC is a registered trademark of ETS. This product is not endorsed or approved by ETS.</p>
                    </div>
                );
            })()}
        </div>
    );
}
