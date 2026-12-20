'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { track } from '@/lib/duel-track';
import { playSfx, loadSfx, setBgm } from '@/app/english/duel/DuelGame';
import { strike, confetti, shake, rim, victory, fxEl } from '../word-duel/quest/Fx';
import { farFrom } from '../word-duel/quest/wordNear';

/**
 * 相棒バトル(人と人)。2026-12-20 本人「ポケモンバトルだよ？シャドバじゃなくて」。
 * 相棒を1体さわる → 相手が見つかる → 毎ターン 3つの技(英単語)から1つ選ぶ → 意味を当てたら 相棒がその英語を叫んで撃つ。先に相手の体力を0にしたほうの勝ち。
 * 2026-12-20 本人「もっとおもしろくして そもそも」: 同じ言葉を当てるだけのクイズをやめ、技を選ぶ駆け引きにした。
 *   むずかしい言葉ほど強い(500点の言葉=かるい技 / 700=ふつう / 900=ひっさつ)。ひっさつ技を外すと反動で自分が削れる。速く当てると きゅうしょ。相性は炎>草>水>炎。
 *   相手の技も 切り込みで見える(相手が叫んだ英語と意味)。当たった技の例文(笑える1行)を 技の説明として出す。
 *   2026-12-20 本人「王道で止まってる。もっとできるんじゃないの」: 英語でしかできない戦い方を足した。
 *   - かえし技: 前のターンに食らった技の「反対の意味の言葉」が 4枚めの札で出る。当てると 1.5倍で跳ね返す(delay を食らったら expedite)
 *   - 連鎖: 前のターンに当てた技と「ほぼ同じ意味の言葉」が 手札に混ざる。続けて当てると 1.4倍(postpone → delay)
 *   - 表は public/battle/links.json(scripts/battle-links.mjs で GPT に作らせ、別の頼み方で確かめさせ、両方が通したものだけ)
 * 見た目と音は 最初の1戦(/word-duel/first)と同じ部品。技の手札は 部屋の種から作るので、相手の画面でも同じ言葉の札が引ける。
 * 席の仕組みは /duel-net/mon(src/lib/mon-net.ts)。押すと待っている人の席に座る。いなければ自分が待つ。
 */
type El = 'fire' | 'water' | 'grass';
type Word = { i: string; w: string; j: string; b: number; p?: string; l?: string; lj?: string };
type Kind = 'counter' | 'chain' | 'evo';
type Move = { x: Word; tier: 0 | 1 | 2; choices: string[]; kind?: Kind; from?: Word };
/** 言葉どうしのつながり。a = 反対の意味(990語の中なら i、外なら w と j)、s = ほぼ同じ意味(990語の番号) */
type Link = { a?: { i?: string; w?: string; j?: string }; s?: string[] };
type Ans = { round: number; who: number; ok: number; ms: number; word?: string | null; txt?: string | null };
type Room = { code: string; who: 0 | 1; seed: number };
type Phase = 'home' | 'wait' | 'vs' | 'ask' | 'hold' | 'show' | 'end';
type Chat = { id: number; who: number; text: string };
/** すぐ送れるひとこと(英語のゲームなので英語で) */
const QUICK = ['Hi!', 'Nice one!', 'So close!', 'Good game!', 'One more?', 'Thanks!'];

// とにおが席で待っている時間(日本時間)。変えるのはここだけ。day: 0=日 … 6=土
const SLOT = { day: 6, hour: 21, minutes: 30, label: '毎週土曜 21:00〜21:30' };
const HP = 150, STRONG = 1.2, CRIT = 1.3, CRIT_MS = 4000, RECOIL = 12, LIMIT = 12000, LAST = 24;
/** 技の強さ。言葉のむずかしさ(TOEIC 500 / 700 / 900 の帯)で決まる */
const BANDS = [500, 700, 900], POW = [16, 24, 34], TIER = ['かるい技', 'ふつうの技', 'ひっさつ技'];
const COUNTER = 1.5, CHAIN = 1.4, COUNTER_POW = 26;
/** 進化技: 2回当てた言葉は、その言葉を使った言い回しに進化して手札に出る(2026-12-20)。番号は 元の番号 + e */
const EVO = 1.3, EVO_AT = 2, HITS = 'battle:hits:v1';
const hitsOf = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(HITS) || '{}'); } catch { return {}; } };
/** 自分の単語の山(2026-12-20 本人「みんなで個人個人作って、それでバトルすると楽しい」)。1行に「英語 = 意味」。番号は c + 中身から作る */
const DECK = 'battle:deck:v1', DECK_MIN = 12;
const bandOf = (en: string) => (en.length <= 8 && !en.includes(' ') ? 500 : en.length <= 16 ? 700 : 900);
const idOf = (en: string, ja: string) => { let h = 2166136261; for (const ch of en + '|' + ja) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return 'c' + h.toString(36); };
const deckOf = (text: string): Word[] => {
    const out: Word[] = [], seen = new Set<string>();
    for (const line of text.split(/\r?\n/)) {
        const m = line.trim().match(/^(.+?)\s*(?:=|\t|：| - )\s*(.+)$/); if (!m) continue;
        const en = m[1].trim().replace(/[|<>]/g, '').slice(0, 30), ja = m[2].trim().replace(/[|<>]/g, '').slice(0, 24);
        if (!/[a-z]/i.test(en) || !ja || /https?:|www\./i.test(line)) continue;
        const i = idOf(en, ja); if (seen.has(i)) continue; seen.add(i);
        out.push({ i, w: en, j: ja, b: bandOf(en) });
    }
    return out.slice(0, 400);
};
/** 進化技の番号(tw001e)から 元の言葉の番号へ */
const base = (id: string) => (/^tw\d+e$/.test(id) ? id.slice(0, -1) : id);
const addHit = (id: string) => { try { const h = hitsOf(); h[id] = (h[id] || 0) + 1; localStorage.setItem(HITS, JSON.stringify(h)); } catch { /* 数えられなくても遊べる */ } };
const powOf = (m: { tier: number; kind?: string }) => Math.round(m.kind === 'counter' ? COUNTER_POW * COUNTER : POW[m.tier] * (m.kind === 'chain' ? CHAIN : m.kind === 'evo' ? EVO : 1));
const GOLD = '#F6C85F';
const serif = '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif';
const impact = '"Arial Black", Impact, Arial, sans-serif';
const MUTE = 'duel:quest:mute:v1';
const PARTNER: Record<El, { name: string; img: string; cut: string; color: string; deep: string; kind: string; beats: El; go: string; hit: string; hurt: string; win: string; lose: string }> = {
    fire: { name: 'ヒノル', img: '/study-monster/fire-1.webp', cut: '/duel/first/cut-fire.webp', color: '#EF4444', deep: '#450A0A', kind: '炎', beats: 'grass', go: 'よっしゃ、行くぞ！', hit: 'どうだ！', hurt: 'くっ……まだだ！', win: 'オレたち、強いな。', lose: '次は勝つ。もう1回だ。' },
    water: { name: 'シズリム', img: '/monster/m004.webp', cut: '/duel/first/cut-water.webp', color: '#3B82F6', deep: '#0B1E4A', kind: '水', beats: 'fire', go: '……よろしく。', hit: 'きれいに決まった', hurt: '……まだ流れはある', win: 'あなたの言葉、きれいだった。', lose: '……もう1回、やろう。' },
    grass: { name: 'メブリ', img: '/study-monster/grass-1.webp', cut: '/duel/first/cut-grass.webp', color: '#22C55E', deep: '#052E16', kind: '草', beats: 'water', go: 'いっしょに がんばろ！', hit: 'やったあ！', hurt: 'いたた……だいじょうぶ！', win: 'この言葉、だいじにするね。', lose: 'くやしいね。もう1回！' },
};
const EASY = new Set('submit confirm deadline available schedule deliver purchase reserve cancel discount customer repair budget employee contract hire document lobby supply equipment increase request branch offer client'.split(' '));
const muted = () => { try { return localStorage.getItem(MUTE) === '1'; } catch { return false; } };
const sfx = (n: string) => { if (!muted()) playSfx(n); };
let voiceEl: HTMLAudioElement | null = null;
const say = (id: string) => { if (muted()) return; try { voiceEl?.pause(); const a = new Audio(`/duel/voice/${id.replace(/e$/, '')}.mp3`); voiceEl = a; a.play().catch(() => { /* 鳴らせなくても文字はある */ }); } catch { /* 同上 */ } };
const fc = (step: string) => { try { track('quest', step); } catch { /* 送れなくても遊べる */ } };
const post = (body: unknown) => fetch('/duel-net/mon', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json());

/** 種から作る乱数。2人の画面で 同じ問題が 同じ順に出る */
const rngOf = (seed: number) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const smix = <T,>(a: T[], r: () => number) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/** 技の手札。プレイヤーごとに 帯ごとの山を種で切っておき、ターン k に 各帯から1枚ずつ引く */
function dealer(words: Word[], seed: number, linked?: (id: string) => boolean) {
    const byI = (a: Word, b: Word) => (a.i < b.i ? -1 : 1);
    // 山は「反対の言葉か 同じ意味の言葉を持つ言葉」から引く(かえし技と連鎖が よく起きるように)。足りなければ全部から
    const pools = BANDS.map(band => { const all = words.filter(x => x.b === band && x.w.length <= 11 && !x.w.includes(' ')).sort(byI), on = linked ? all.filter(x => linked(x.i)) : all; return on.length >= 40 ? on : all.length >= 3 ? all : [...words].sort(byI); });
    const decks = [0, 1].map(who => {
        const r = rngOf(seed + who * 7919), easy = smix(pools[0].filter(x => EASY.has(x.w)), r).slice(0, 2);
        return pools.map((pool, t) => (t === 0 ? [...easy, ...smix(pool.filter(x => !easy.includes(x)), r)] : smix(pool, r)));
    });
    const card = (x: Word, t: number, salt: number): Move => {
        const r = rngOf((seed ^ (salt * 104729 + t * 17)) >>> 0);
        const s0 = smix(words.filter(y => y.b === x.b && y.i !== x.i && y.j !== x.j && (!x.p || !y.p || y.p === x.p)).sort(byI), r);
        const same = s0.length >= 2 ? s0 : smix(words.filter(y => y.i !== x.i && y.j !== x.j).sort(byI), r);
        return { x, tier: t as 0 | 1 | 2, choices: smix([x.j, ...farFrom(x, same, 2).map(y => y.j)], r) };
    };
    /** chainFrom = 前のターンに自分が当てた言葉の仲間(同じ意味)。counter = 前のターンに食らった技の反対の言葉 */
    return (who: number, k: number, chain?: { x: Word; from: Word }, counter?: { x: Word; from: Word }): Move[] => {
        const hand = decks[who].map((deck, t) => card(deck[k % deck.length], t, k * 4 + who * 131));
        if (chain) { const t = Math.max(0, BANDS.indexOf(chain.x.b)); hand[t] = { ...card(chain.x, t, k * 4 + who * 131 + 1), kind: 'chain', from: chain.from }; }
        if (counter) hand.push({ ...card(counter.x, 1, k * 4 + who * 131 + 2), kind: 'counter', from: counter.from });
        return hand;
    };
}
/** w の前のターン(k-1)の答え */
const prevOf = (all: Ans[], k: number, who: number) => all.find(a => a.round === k - 1 && a.who === who && a.ok);
/** 1ターンの結果。order = 撃つ順(速く当てたほうが先)。dmg[w] = w が与える量。recoil[w] = ひっさつ技を外した反動 */
function judge(a: [Ans, Ans], els: [El, El], tierOf: (id?: string | null) => number, kindOf: (w: number) => Kind | undefined) {
    const ok = [!!a[0].ok, !!a[1].ok], t = [tierOf(a[0].word), tierOf(a[1].word)], kind = [kindOf(0), kindOf(1)];
    const crit = [0, 1].map(w => ok[w] && a[w].ms <= CRIT_MS), strong = [0, 1].map(w => PARTNER[els[w]].beats === els[1 - w]);
    const dmg = [0, 1].map(w => (ok[w] ? Math.round((kind[w] === 'counter' ? COUNTER_POW : POW[t[w]]) * (crit[w] ? CRIT : 1) * (strong[w] ? STRONG : 1) * (kind[w] === 'counter' ? COUNTER : kind[w] === 'chain' ? CHAIN : kind[w] === 'evo' ? EVO : 1)) : 0));
    const recoil = [0, 1].map(w => (!ok[w] && t[w] === 2 && !kind[w] && a[w].word ? RECOIL : 0));
    return { order: [0, 1].filter(w => ok[w]).sort((x, y) => a[x].ms - a[y].ms), dmg, recoil, crit, strong, kind };
}
function slotNow() {
    const jst = new Date(Date.now() + 9 * 3600_000), m = jst.getUTCHours() * 60 + jst.getUTCMinutes();
    return jst.getUTCDay() === SLOT.day && m >= SLOT.hour * 60 && m < SLOT.hour * 60 + SLOT.minutes;
}

export default function Versus() {
    const [phase, setPhaseS] = useState<Phase>('home');
    const [me, setMe] = useState<El | null>(null);
    const [foe, setFoe] = useState<El | null>(null);
    const [words, setWords] = useState<Word[] | null>(null);
    const [waiting, setWaiting] = useState<number | null>(null);
    const [live, setLive] = useState(false);
    const [code, setCode] = useState('');
    const [invite, setInvite] = useState('');
    const [n, setN] = useState(0);
    const [hand, setHand] = useState<Move[] | null>(null);
    const [mv, setMv] = useState<Move | null>(null);
    const [quote, setQuote] = useState<{ w: Word; side: 'me' | 'foe' } | null>(null);
    const [pick, setPick] = useState<string | null>(null);
    const [left, setLeft] = useState(1);
    const [hp, setHp] = useState({ me: HP, foe: HP });
    const [line, setLine] = useState('');
    const [cut, setCut] = useState<{ w: Word; side: 'me' | 'foe' } | null>(null);
    const [foeDone, setFoeDone] = useState(false);
    const [end, setEnd] = useState<'win' | 'lose' | 'draw' | 'left' | null>(null);
    const [hits, setHits] = useState<Word[]>([]);
    const [copied, setCopied] = useState(false);
    const [deckText, setDeckText] = useState(''), [deckOn, setDeckOn] = useState(false), [deckOpen, setDeckOpen] = useState(false);
    const myDeck = useMemo(() => deckOf(deckText), [deckText]);
    useEffect(() => { try { const t = localStorage.getItem(DECK) || ''; setDeckText(t); setDeckOn(!!t && localStorage.getItem(DECK + ':on') === '1' && deckOf(t).length >= DECK_MIN); } catch { /* 無い */ } }, []);
    const useDeck = deckOn && myDeck.length >= DECK_MIN;
    const [raid, setRaid] = useState(false), [raidPeek, setRaidPeek] = useState<RaidState | null>(null);
    const [tradeOpen, setTradeOpen] = useState(false), [tradeCode, setTradeCode] = useState('');
    useEffect(() => { try { const c = (new URLSearchParams(window.location.search).get('trade') || '').toUpperCase(); if (/^[A-Z2-9]{6}$/.test(c)) { setTradeCode(c); setTradeOpen(true); } else if (localStorage.getItem(PENDING)) setTradeOpen(true); } catch { /* 無い */ } }, []);
    const reDeck = useCallback(() => { try { setDeckText(localStorage.getItem(DECK) || ''); } catch { /* 同上 */ } }, []);
    useEffect(() => { fetch('/duel-net/raid', { cache: 'no-store' }).then(r => r.json()).then(d => { if (d.success) setRaidPeek(d); }).catch(() => { /* 出さないだけ */ }); }, [raid]);
    const [chat, setChat] = useState<Chat[]>([]);
    const [talk, setTalk] = useState(false);
    const [draft, setDraft] = useState('');
    const [bubble, setBubble] = useState('');
    const [unread, setUnread] = useState(0);
    const [chatErr, setChatErr] = useState('');

    const phaseRef = useRef<Phase>('home'), room = useRef<Room | null>(null), els = useRef<[El, El] | null>(null), deal = useRef<ReturnType<typeof dealer> | null>(null), mvRef = useRef<Move | null>(null), byId = useRef(new Map<string, Word>()), links = useRef(new Map<string, Link>());
    const nRef = useRef(0), hpRef = useRef({ me: HP, foe: HP }), answers = useRef<Ans[]>([]), t0 = useRef(0), meEl = useRef<El | null>(null);
    const meRef = useRef<HTMLImageElement | null>(null), foeRef = useRef<HTMLImageElement | null>(null), rootRef = useRef<HTMLDivElement | null>(null);
    const timers = useRef<number[]>([]);
    const chatId = useRef(0), talkRef = useRef(false), bubbleT = useRef(0), logRef = useRef<HTMLDivElement | null>(null);
    talkRef.current = talk;
    const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)); };
    const setPhase = (p: Phase) => { phaseRef.current = p; setPhaseS(p); };
    useEffect(() => { const t = timers.current; return () => t.forEach(x => window.clearTimeout(x)); }, []);

    // 開いたとき: 言葉を読む・待っている人数を見る・友だちのリンク(?room=)を拾う
    useEffect(() => {
        fc('pvp_open');
        try { const c = (new URLSearchParams(window.location.search).get('room') || '').toUpperCase(); if (/^[A-Z2-9]{6}$/.test(c)) setInvite(c); } catch { /* 無い */ }
        Promise.all([fetch('/quest/words.json').then(r => r.json()), fetch('/battle/links.json').then(r => r.json()).catch(() => ({})), fetch('/battle/evo.json').then(r => r.json()).catch(() => ({}))]).then(([d, l, ev]: [{ words: Word[] }, Record<string, Link>, Record<string, { p: string; pj: string }>]) => {
            byId.current = new Map(d.words.map(x => [x.i, x])); links.current = new Map(Object.entries(l || {}));
            // かえし技の言葉が 990語の外なら、x + 元の番号 で 言葉として持つ(相手の画面でも同じ番号で引ける)
            for (const [i, e] of links.current) { const src = byId.current.get(i); if (src && e.a?.w && e.a.j) byId.current.set('x' + i, { i: 'x' + i, w: e.a.w, j: e.a.j, b: src.b }); }
            // 進化した言い回しも 元の番号 + e で 言葉として持つ
            for (const [i, e] of Object.entries(ev || {})) { const src = byId.current.get(i); if (src && e.p && e.pj) byId.current.set(i + 'e', { i: i + 'e', w: e.p, j: e.pj, b: src.b }); }
            setWords(d.words);
        }).catch(() => setWords([]));
        (Object.keys(PARTNER) as El[]).forEach(e => { const i = new Image(); i.src = PARTNER[e].cut; });
        const look = () => { setLive(slotNow()); if (phaseRef.current === 'home') fetch('/duel-net/mon', { cache: 'no-store' }).then(r => r.json()).then(d => { if (d.success) setWaiting(d.waiting); }).catch(() => { /* 次でまた見る */ }); };
        look(); const t = setInterval(look, 5000);
        return () => clearInterval(t);
    }, []);

    // 音: 最初にさわったときに読みこむ。入口は静かな曲、勝負は勝負の曲
    const tune = end === 'win' ? 'victory' : phase === 'home' || phase === 'wait' ? 'home' : 'battle';
    const tuneRef = useRef(tune); tuneRef.current = tune;
    useEffect(() => { if (!muted()) setBgm(tune); }, [tune]);
    useEffect(() => {
        const on = () => { loadSfx(); if (!muted()) setBgm(tuneRef.current); };
        window.addEventListener('pointerdown', on); window.addEventListener('keydown', on);
        return () => { window.removeEventListener('pointerdown', on); window.removeEventListener('keydown', on); setBgm(null); };
    }, []);

    const finish = (k: 'win' | 'lose' | 'draw' | 'left') => {
        if (phaseRef.current === 'end') return;
        setPhase('end'); setEnd(k); setCut(null); fc(`pvp_${k}`);
        const P = meEl.current ? PARTNER[meEl.current] : null;
        if (k === 'win' || k === 'left') { sfx('win'); if (P) { setLine(P.win); confetti(fxEl(P.kind), 70); if (foeRef.current) victory(foeRef.current, fxEl(P.kind), true); } }
        else { sfx('die'); if (P) setLine(k === 'draw' ? 'ひきわけ。もう1回！' : P.lose); }
    };

    const ask = (k: number) => {
        const r = room.current, d = deal.current; if (!r || !d || phaseRef.current === 'end') return;
        const hit = prevOf(answers.current, k, 1 - r.who), was = prevOf(answers.current, k, r.who);
        // かえし技は 1勝負に1回まで(2026-12-20: 当て続けると毎ターン撃ち合いになり すぐ終わった)
        const ant = hit && !counterUsed(k, r.who) ? antOf(hit.word) : null, hitW = hit?.word ? byId.current.get(base(hit.word)) : null;
        const wasW = was?.word ? byId.current.get(base(was.word)) : null;
        const pal = wasW ? (links.current.get(wasW.i)?.s || []).map(i => byId.current.get(i)).filter((y): y is Word => !!y && BANDS.includes(y.b))[k % 3] || (links.current.get(wasW.i)?.s || []).map(i => byId.current.get(i)).find(y => !!y && BANDS.includes(y.b)) : null;
        nRef.current = k; setN(k); setHand(evolve(d(r.who, k, pal && wasW ? { x: pal, from: wasW } : undefined, ant && hitW ? { x: ant, from: hitW } : undefined))); mvRef.current = null; setMv(null); setQuote(null); setPick(null); setFoeDone(false); setLeft(1); setPhase('ask'); t0.current = performance.now();
    };
    /** 2回以上当てた言葉は 言い回しに進化させる。選択肢は 同じ帯の ほかの言い回しの訳 */
    const evolve = (hand: Move[]): Move[] => {
        const h = hitsOf();
        return hand.map(m => {
            const ev = byId.current.get(m.x.i + 'e');
            if (m.kind || !ev || (h[m.x.i] || 0) < EVO_AT) return m;
            const pool = [...byId.current.values()].filter(y => y.i.endsWith('e') && y.b === ev.b && y.j !== ev.j);
            const others = pool.sort(() => Math.random() - .5).slice(0, 2).map(y => y.j);
            return { x: ev, tier: m.tier, choices: [ev.j, ...others].sort(() => Math.random() - .5), kind: 'evo' as const, from: m.x };
        });
    };
    /** その言葉の 反対の意味の言葉(無ければ null)。進化技は 元の言葉で引く */
    const antOf = (id0?: string | null): Word | null => { const id = id0 ? base(id0) : null, e = id ? links.current.get(id)?.a : null; if (!e || !id) return null; return (e.i ? byId.current.get(e.i) : byId.current.get('x' + id)) || null; };
    /** w が ターン k より前に かえし技を出したか */
    const counterUsed = (k: number, w: number): boolean => { for (let j = 0; j < k; j++) if (kindAt(j, w) === 'counter') return true; return false; };
    /** w が ターン k に出した技は かえし技か 連鎖か(2人の画面で同じ答えになるよう、答えの記録だけから決める) */
    const kindAt = (k: number, w: number): Kind | undefined => {
        const mine = answers.current.find(a => a.round === k && a.who === w); if (!mine?.word) return undefined;
        if (/^tw\d+e$/.test(mine.word)) return 'evo';
        const hit = prevOf(answers.current, k, 1 - w), ant = hit ? antOf(hit.word) : null;
        if (ant && ant.i === mine.word && !counterUsed(k, w)) return 'counter';
        const was = prevOf(answers.current, k, w);
        if (was?.word && links.current.get(base(was.word))?.s?.includes(mine.word)) return 'chain';
        return undefined;
    };
    /** 技を1つ選ぶ(選び直しはできない。そこが勝負) */
    const take = (m: Move) => {
        if (phaseRef.current !== 'ask' || mvRef.current) return;
        mvRef.current = m; setMv(m); sfx('click'); rim(m.tier === 2 ? '#F87171' : '#fff', 220); later(() => say(m.x.i), 120);
    };
    const begin = (r: Room, hostEl: El, guestEl: El) => {
        if (room.current && phaseRef.current !== 'wait' && phaseRef.current !== 'home') return;
        room.current = r; els.current = [hostEl, guestEl]; if (useDeck) for (const x of myDeck) byId.current.set(x.i, x);
        deal.current = useDeck ? dealer(myDeck, r.seed + (r.who + 1) * 31) : dealer(words || [], r.seed, id => links.current.has(id)); answers.current = [];
        hpRef.current = { me: HP, foe: HP }; setHp({ me: HP, foe: HP }); setCode(r.code); setFoe(r.who === 0 ? guestEl : hostEl);
        setPhase('vs'); fc('pvp_match'); sfx('strike'); rim('#fff', 400);
        if (meEl.current) setLine(PARTNER[meEl.current].go);
        later(() => ask(0), 2200);
    };

    /** 相棒を1体さわる = 席に座る(友だちのリンクならその席。無ければ いちばん長く待っている人の席。誰もいなければ自分が待つ) */
    const choose = async (e: El) => {
        if (me || !words?.length) return;
        loadSfx(); sfx('strike'); rim(PARTNER[e].color, 500); fc(`pvp_pick_${e}`);
        setMe(e); meEl.current = e; setLine(PARTNER[e].go); setPhase('wait');
        try {
            let d = invite ? await post({ op: 'join', code: invite, el: e }) : null;
            if (!d?.success) d = await post({ el: e });
            if (!d?.success || !d.code) throw new Error();
            if (d.who === 1) begin({ code: d.code, who: 1, seed: d.seed }, d.hostEl, e);
            else { room.current = { code: d.code, who: 0, seed: d.seed }; setCode(d.code); fc('pvp_wait'); }
        } catch { setMe(null); meEl.current = null; setPhase('home'); setLine('つながらなかった。もう一度 さわって。'); }
    };

    const answer = (c: string | null) => {
        const r = room.current, m = mvRef.current;
        if (!r || phaseRef.current !== 'ask') return;
        const ok = !!m && c === m.x.j, ms = Math.min(LIMIT, Math.round(performance.now() - t0.current));
        setPick(c ?? ''); setPhase('hold'); sfx(ok ? 'click' : 'die');
        const mine: Ans = { round: nRef.current, who: r.who, ok: ok ? 1 : 0, ms, word: m ? m.x.i : null, txt: m && m.x.i.startsWith('c') ? `${m.x.w}|${m.x.j}` : null };
        if (!answers.current.some(a => a.round === mine.round && a.who === mine.who)) answers.current.push(mine);
        if (ok && m && !m.kind) addHit(m.x.i);
        const send = (left: number) => { post({ op: 'answer', code: r.code, round: mine.round, who: r.who, ok, ms, word: mine.word, txt: mine.txt }).catch(() => { if (left > 0) later(() => send(left - 1), 800); }); };
        send(3); resolve();
    };
    // 時間切れは 外したのと同じ
    useEffect(() => {
        if (phase !== 'ask') return;
        const t = setInterval(() => { const v = 1 - (performance.now() - t0.current) / LIMIT; setLeft(Math.max(0, v)); if (v <= 0) answer(null); }, 100);
        return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [phase, n]);

    /** 2人の答えがそろったら、速く当てたほうから 撃つ。ひっさつ技を外した側は 最後に反動を受ける */
    const resolve = () => {
        const r = room.current, e = els.current, k = nRef.current;
        if (!r || !e || phaseRef.current !== 'hold') return;
        const a0 = answers.current.find(a => a.round === k && a.who === 0), a1 = answers.current.find(a => a.round === k && a.who === 1);
        if (!a0 || !a1) return;
        setPhase('show');
        const A = [a0, a1], tierOf = (id?: string | null) => { const x = id ? byId.current.get(id) : null; return x ? Math.max(0, BANDS.indexOf(x.b)) : 0; };
        const { order, dmg, recoil, crit, strong, kind } = judge([a0, a1], e, tierOf, w => kindAt(k, w)), P = PARTNER[e[r.who]], F = PARTNER[e[1 - r.who]];
        const sim = { ...hpRef.current }; let t = 350, over = false;
        for (const w of order) {
            const x = byId.current.get(A[w].word || ''); if (over || !x) continue;
            const mine = w === r.who, big = crit[w] || strong[w];
            if (mine) sim.foe = Math.max(0, sim.foe - dmg[w]); else sim.me = Math.max(0, sim.me - dmg[w]);
            const now = mine ? sim.foe : sim.me;
            const msg = kind[w] === 'evo' ? `進化技！ ${x.w.toUpperCase()}！` : kind[w] === 'counter' ? `かえし技！ ${x.w.toUpperCase()} で 跳ね返した！` : kind[w] === 'chain' ? `連鎖！ 同じ意味で つないだ！` : crit[w] && strong[w] ? 'きゅうしょ！ こうかは ばつぐんだ！' : crit[w] ? 'きゅうしょに あたった！' : strong[w] ? 'こうかは ばつぐんだ！' : '';
            later(() => { setCut({ w: x, side: mine ? 'me' : 'foe' }); sfx('swing'); say(x.i); }, t);
            later(() => { sfx('strike'); rim('#fff', 260); }, t + 330);
            later(() => {
                setCut(null); setQuote({ w: x, side: mine ? 'me' : 'foe' });
                if (mine) { hpRef.current.foe = now; setHits(h => (h.some(y => y.i === x.i) ? h : [...h, x])); strike(meRef.current, foeRef.current, fxEl(P.kind), { power: big ? 4 : 3, text: x.w, root: rootRef.current }); setLine(msg || P.hit); }
                else { hpRef.current.me = now; strike(foeRef.current, meRef.current, fxEl(F.kind), { power: big ? 3 : 2, text: x.w, hurt: true, root: rootRef.current }); shake(rootRef.current, big ? 2 : 1); setLine(msg ? `いたい！ ${msg}` : P.hurt); }
                setHp({ ...hpRef.current });
            }, t + 1250);
            t += 2600; if (now <= 0) over = true;
        }
        for (const w of [0, 1]) {
            if (over || !recoil[w]) continue;
            const x = byId.current.get(A[w].word || ''), mine = w === r.who, word = (x?.w || '').toUpperCase();
            if (mine) sim.me = Math.max(0, sim.me - recoil[w]); else sim.foe = Math.max(0, sim.foe - recoil[w]);
            const now = mine ? sim.me : sim.foe;
            later(() => {
                if (mine) hpRef.current.me = now; else hpRef.current.foe = now;
                setHp({ ...hpRef.current }); sfx('die'); shake(rootRef.current, 1);
                setLine(mine ? `${word} を外した。反動が ${P.name}に 返ってきた。` : `あいては ${word} を外して、反動を うけた！`);
            }, t);
            t += 1900; if (now <= 0) over = true;
        }
        if (!order.length && !recoil[0] && !recoil[1]) { later(() => { setLine('どっちも外した。'); sfx('die'); }, t); t += 1500; }
        later(() => {
            if (sim.foe <= 0 && sim.me <= 0) finish('draw'); else if (sim.foe <= 0) finish('win'); else if (sim.me <= 0) finish('lose');
            else if (k >= LAST) finish(sim.me > sim.foe ? 'win' : sim.me < sim.foe ? 'lose' : 'draw');
            else ask(k + 1);
        }, t + 400);
    };

    // 部屋を見に行く: 待っているあいだは相手が来たか。勝負のあいだは相手の答え。相手がいなくなったら そこで終わり
    useEffect(() => {
        if (phase === 'home' || !code) return;
        let busy = false;
        const t = setInterval(async () => {
            const r = room.current; if (!r || busy) return; busy = true;
            try {
                const d = await (await fetch(`/duel-net/mon?code=${r.code}&who=${r.who}&chat=${chatId.current}`, { cache: 'no-store' })).json();
                if (d.success && room.current?.code === r.code) {
                    const fresh = ((d.chat || []) as Chat[]).filter(c => c.id > chatId.current);
                    if (fresh.length) {
                        chatId.current = fresh[fresh.length - 1].id; setChat(c => [...c, ...fresh].slice(-60));
                        const theirs = fresh.filter(c => c.who !== r.who);
                        if (theirs.length) { sfx('click'); setBubble(theirs[theirs.length - 1].text); window.clearTimeout(bubbleT.current); bubbleT.current = window.setTimeout(() => setBubble(''), 5000); if (!talkRef.current) setUnread(u => u + theirs.length); }
                    }
                    if (phaseRef.current === 'wait') { if (d.joined && d.guestEl && meEl.current) begin(r, d.hostEl, d.guestEl); }
                    else if (phaseRef.current !== 'end') {
                        for (const a of d.answers as Ans[]) {
                            // 相手の山の言葉: 英語|意味 から その場で言葉にする
                            if (a.word && a.word.startsWith('c') && a.txt && !byId.current.has(a.word)) { const [w2, j2] = a.txt.split('|'); if (w2 && j2) byId.current.set(a.word, { i: a.word, w: w2, j: j2, b: bandOf(w2) }); }
                            if (!answers.current.some(b => b.round === a.round && b.who === a.who)) answers.current.push(a);
                        }
                        setFoeDone(answers.current.some(a => a.round === nRef.current && a.who !== r.who));
                        if (d.away && phaseRef.current !== 'show') finish('left'); else resolve();
                    }
                }
            } catch { /* 次でまた見る */ }
            busy = false;
        }, 1000);
        return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [phase === 'home', code]);
    // 待っているあいだ: 自分より先に待っていた人が見つかったら、そちらの席へ移る(2人が同時に待ち始めても会える)。閉じたら席をたたむ
    useEffect(() => {
        if (phase !== 'wait' || !code) return;
        const t = setInterval(async () => {
            const r = room.current, e = meEl.current; if (!r || !e || r.who !== 0 || phaseRef.current !== 'wait') return;
            try { const d = await post({ op: 'move', code: r.code, el: e }); if (d.success && d.code && phaseRef.current === 'wait') { room.current = null; begin({ code: d.code, who: 1, seed: d.seed }, d.hostEl, e); } } catch { /* 次でまた見る */ }
        }, 4000);
        const leave = () => { try { navigator.sendBeacon('/duel-net/mon', new Blob([JSON.stringify({ op: 'close', code })], { type: 'application/json' })); } catch { /* 閉じるだけ */ } };
        window.addEventListener('pagehide', leave);
        return () => { clearInterval(t); window.removeEventListener('pagehide', leave); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [phase, code]);

    /** ひとこと送る(文字だけ。顔も声も出ない) */
    const sendChat = async (t: string) => {
        const r = room.current, text = t.replace(/\s+/g, ' ').trim().slice(0, 60); if (!r || !text) return;
        setDraft(''); setChatErr('');
        try { const d = await post({ op: 'say', code: r.code, who: r.who, text }); if (!d.success) setChatErr(d.error === 'text' ? 'リンクは送れない。' : '少し待ってから もう一度。'); } catch { setChatErr('送れなかった。もう一度。'); }
    };
    useEffect(() => { if (talk) { setUnread(0); logRef.current?.scrollTo(0, 1e6); } }, [talk, chat.length]);
    const tellX = () => {
        fc('pvp_tell_x'); const url = `https://www.toniolab.com/battle?room=${code}`;
        window.open(`https://x.com/intent/post?text=${encodeURIComponent('英語でバトルしようぜ。いま席で待ってる。相棒を1体さわるだけ。登録なし、顔出しなし、声なし。')}&url=${encodeURIComponent(url)}`, '_blank', 'noopener');
    };
    const P = me ? PARTNER[me] : null, F = foe ? PARTNER[foe] : null;
    const link = code && typeof window !== 'undefined' ? `${window.location.origin}/battle?room=${code}` : '';
    const share = () => {
        fc('pvp_share'); const text = `${P?.name}と、人との英語バトルに${end === 'lose' ? '負けた' : '勝った'}。${hits.map(h => h.w).join(' / ')}`, url = 'https://www.toniolab.com/battle';
        const nav = navigator as Navigator & { share?: (d: { text: string; url: string }) => Promise<void> };
        if (nav.share) nav.share({ text, url }).catch(() => { /* 閉じただけ */ }); else window.open(`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank', 'noopener');
    };
    const bar = (v: number, c: string) => <span style={{ position: 'relative', display: 'block', width: 132, height: 10, borderRadius: 6, background: 'rgba(255,255,255,.16)', overflow: 'hidden' }}><i style={{ position: 'absolute', inset: 0, width: `${v / HP * 100}%`, borderRadius: 6, background: v > HP / 2 ? '#4ADE80' : v > HP / 5 ? '#FBBF24' : '#F87171', boxShadow: `0 0 8px ${c}`, transition: 'width .5s ease-out' }} /></span>;

    return (
        <div ref={rootRef} data-vs={phase} data-vs-code={code} data-vs-end={end || ''} style={{ position: 'fixed', inset: 0, overflow: 'hidden', background: '#07050C', color: '#FFF8E2', fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif', userSelect: 'none' }}>
            <style>{CSS}</style>

            {/* ── 入口: 相棒を1体さわると、相手を探す ── */}
            {phase === 'home' && (
                <div style={{ position: 'absolute', inset: 0, overflowY: 'auto' }}>
                    <div style={{ position: 'relative', maxWidth: 560, margin: '0 auto' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/battle/hero.jpg" alt="" style={{ display: 'block', width: '100%', height: 'min(34vh, 300px)', objectFit: 'cover', objectPosition: '50% 30%' }} />
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(7,5,12,0) 40%, rgba(7,5,12,.9) 86%, #07050C)' }} />
                    </div>
                    <div style={{ position: 'relative', maxWidth: 520, margin: '-46px auto 0', padding: '0 14px calc(env(safe-area-inset-bottom) + 28px)', textAlign: 'center', animation: 'v-up .5s ease-out both' }}>
                        <h1 style={{ fontFamily: serif, fontWeight: 900, fontSize: 'min(8.6vw, 40px)', letterSpacing: 2, lineHeight: 1.2, margin: 0, textShadow: '0 3px 18px #000' }}>英語でバトルしようぜ</h1>
                        <div data-vs-waiting={waiting ?? ''} style={{ marginTop: 8, fontSize: 13, fontWeight: 800, color: waiting ? '#7DD3FC' : '#C9BB94' }}>
                            {invite ? '友だちが待っている。相棒を1体さわると始まる。' : waiting ? `いま ${waiting}人が待っている。さわれば すぐ始まる。` : '相棒を1体さわると、相手を探す。'}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: 'min(2.4vw, 14px)', marginTop: 14 }}>
                            {(Object.keys(PARTNER) as El[]).map((e, k) => { const p = PARTNER[e]; return (
                                <button key={e} data-vs-pick={e} disabled={!words?.length} onClick={() => choose(e)} className="v-pick" style={{ ['--c' as string]: p.color, ['--d' as string]: p.deep, animationDelay: `${.15 + k * .1}s` }}>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={p.img} alt={p.name} style={{ width: '100%', height: 'min(22vh, 170px)', objectFit: 'contain', filter: `drop-shadow(0 10px 18px ${p.color}88)`, animation: `v-float 2.6s ${k * .4}s ease-in-out infinite` }} />
                                    <span style={{ fontFamily: serif, fontSize: 'min(5.2vw, 22px)', fontWeight: 900, letterSpacing: 2 }}>{p.name}</span>
                                    <span style={{ fontSize: 11, fontWeight: 900, letterSpacing: 2, color: p.color }}>{p.kind} › {PARTNER[p.beats].kind}に強い</span>
                                </button>); })}
                        </div>
                        {line && <div style={{ marginTop: 10, fontSize: 13, color: '#FCA5A5' }}>{line}</div>}
                        {raidPeek && (
                            <button data-vs-raid-open onClick={() => { loadSfx(); sfx('strike'); setRaid(true); }} disabled={!words?.length} className="v-raid-open">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={`/monster/${raidPeek.boss.id}.webp`} alt="" />
                                <span style={{ flex: 1 }}><span style={{ display: 'block', fontSize: 10.5, letterSpacing: 2, color: '#D8B4FE' }}>今週の伝説 ・ ひとりでも挑める</span><b style={{ fontFamily: serif, fontSize: 18 }}>{raidPeek.boss.en}</b><span style={{ display: 'block', fontSize: 11.5, color: '#C9BB94' }}>みんなで残り {raidPeek.left.toLocaleString()} ・ {raidPeek.players}人が挑んだ</span></span>
                            </button>
                        )}
                        {raid && <RaidRun words={useDeck ? myDeck : (words || [])} el={me || 'fire'} onClose={() => setRaid(false)} />}
                        <div data-vs-deck={useDeck ? myDeck.length : 0} style={{ marginTop: 12 }}>
                            {useDeck ? (
                                <div style={{ fontSize: 12.5, color: '#D8B4FE' }}>自分の単語の山 <b>{myDeck.length}語</b> で戦う ・ <button data-vs-deck-edit onClick={() => setDeckOpen(o => !o)} className="v-link">山を直す</button> ・ <button data-vs-deck-off onClick={() => { setDeckOn(false); try { localStorage.setItem(DECK + ':on', '0'); } catch { /* 同上 */ } }} className="v-link">いつもの990語に戻す</button></div>
                            ) : <button data-vs-deck-open onClick={() => setDeckOpen(o => !o)} className="v-link" style={{ fontSize: 12.5 }}>自分の単語の山で戦う</button>}
                            {deckOpen && (
                                <div className="v-deck">
                                    <div style={{ fontSize: 12, lineHeight: 1.7, color: '#C9BB94', textAlign: 'left' }}>1行に1つ、<b style={{ color: '#FFF6C8' }}>英語 = 意味</b>。{DECK_MIN}語から。相手の画面にも あなたの言葉で技が出る。</div>
                                    <textarea data-vs-deck-text value={deckText} onChange={e => setDeckText(e.target.value)} placeholder={'meet the deadline = 締め切りに間に合わせる\nrun out of = 〜を切らす\nnegotiate = 交渉する'} rows={7} />
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'space-between' }}>
                                        <span style={{ fontSize: 12, color: myDeck.length >= DECK_MIN ? '#86EFAC' : '#FCA5A5' }}>{myDeck.length}語 読めた{myDeck.length < DECK_MIN ? ` ・ あと${DECK_MIN - myDeck.length}語` : ''}</span>
                                        <button data-vs-deck-save disabled={myDeck.length < DECK_MIN} onClick={() => { try { localStorage.setItem(DECK, deckText); localStorage.setItem(DECK + ':on', '1'); } catch { /* 保存できなくても この場は使える */ } setDeckOn(true); setDeckOpen(false); sfx('heal'); }} className="v-deck-save">この山で戦う</button>
                                    </div>
                                </div>
                            )}
                            <div style={{ marginTop: 8 }}><button data-vs-trade-open onClick={() => setTradeOpen(o => !o)} className="v-link" style={{ fontSize: 12.5 }}>育てたカードを交換する</button></div>
                            {tradeOpen && words && <Trade words={words} invite={tradeCode} onDeck={reDeck} />}
                        </div>
                        <div style={{ marginTop: 14, fontSize: 12.5, lineHeight: 1.9, color: '#C9BB94' }}>毎ターン、3つの技(英単語)から1つ選ぶ。意味を当てたら、相棒がその英語を叫んで撃つ。<br />むずかしい言葉ほど強い。ひっさつ技は 外すと反動。<br />食らった技の<b style={{ color: '#7DD3FC' }}>反対の意味</b>で 跳ね返す(1勝負に1回)。<b style={{ color: '#86EFAC' }}>同じ意味</b>で つなぐと 連鎖。<br /><b style={{ color: '#D8B4FE' }}>2回当てた言葉</b>は 熟語に進化して 強くなる。<br />登録なし。無料。<br /><b data-vs-nocam style={{ color: '#FFF6C8' }}>顔出しなし。声もなし。相手とは文字のチャットだけ。</b></div>
                        <div data-vs-slot={live ? 'live' : ''} style={{ marginTop: 14, padding: '11px 12px', borderRadius: 14, background: live ? 'rgba(56,189,248,.16)' : 'rgba(255,255,255,.05)', border: `1px solid ${live ? '#38BDF8' : 'rgba(255,246,200,.2)'}` }}>
                            <span style={{ fontSize: 11, letterSpacing: 2, color: live ? '#7DD3FC' : GOLD }}>{live ? 'いま、とにおが席にいる' : 'とにおが席にいる時間'}</span>
                            <b style={{ display: 'block', marginTop: 2, fontSize: 15 }}>{SLOT.label}</b>
                        </div>
                        <div style={{ marginTop: 16, display: 'flex', justifyContent: 'center', gap: 18, fontSize: 12.5 }}>
                            <a href="/word-duel/first" style={{ color: '#C9BB94', textUnderlineOffset: 4 }}>先に、野生と1分練習する</a>
                            <a href="/battle/cards" style={{ color: '#C9BB94', textUnderlineOffset: 4 }}>カードで戦う</a>
                        </div>
                    </div>
                </div>
            )}

            {/* ── 相手を待つ ── */}
            {phase === 'wait' && P && (
                <div data-vs-wait style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 20, textAlign: 'center', background: `radial-gradient(90% 60% at 50% 38%, ${P.color}33, transparent 70%), #07050C` }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={P.img} alt="" style={{ width: 'min(46vw, 200px)', height: 'min(46vw, 200px)', objectFit: 'contain', filter: `drop-shadow(0 10px 22px ${P.color}aa)`, animation: 'v-float 2.4s ease-in-out infinite' }} />
                    <div style={{ marginTop: 10, fontFamily: serif, fontSize: 26, fontWeight: 900, letterSpacing: 2 }}>相手を探している</div>
                    <div style={{ marginTop: 6, fontSize: 13, lineHeight: 1.9, color: '#C9BB94' }}>だれかが相棒をさわった瞬間に、始まる。<br />この画面は開いたままに。</div>
                    <div style={{ display: 'flex', gap: 7, margin: '16px 0' }}>{[0, 1, 2].map(i => <i key={i} style={{ width: 9, height: 9, borderRadius: '50%', background: P.color, animation: `v-blink 1.2s ${i * .2}s ease-in-out infinite` }} />)}</div>
                    {link && (
                        <div style={{ width: '100%', maxWidth: 380, padding: '13px 14px 15px', borderRadius: 16, background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,246,200,.22)' }}>
                            <div style={{ fontSize: 13, color: '#E8D9A8' }}>待たずに始めるなら、友だちに送る。</div>
                            <div data-vs-link style={{ margin: '7px 0 10px', fontFamily: 'monospace', fontSize: 12, wordBreak: 'break-all', userSelect: 'all', color: '#FFF6C8' }}>{link}</div>
                            <button data-vs-copy onClick={() => { navigator.clipboard?.writeText(link).then(() => setCopied(true)).catch(() => { /* 写せない端末 */ }); }} className="v-ghost" style={{ marginTop: 0 }}>{copied ? 'コピーした' : 'リンクをコピー'}</button>
                            <button data-vs-tell-x onClick={tellX} className="v-ghost" style={{ borderColor: '#7DD3FC', color: '#E0F2FE' }}>X で「いま待ってる」と知らせる</button>
                        </div>
                    )}
                    <a href="/word-duel/first" style={{ marginTop: 18, fontSize: 12.5, color: '#A89B78', textUnderlineOffset: 4 }}>やめて、野生と練習する</a>
                </div>
            )}

            {/* ── 勝負 ── */}
            {P && F && phase !== 'home' && phase !== 'wait' && (
                <div style={{ position: 'absolute', inset: 0 }}>
                    <div style={{ position: 'absolute', inset: 0, background: 'center 38% / cover url(/study-monster/battle.webp)' }} />
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(7,5,12,.45), rgba(7,5,12,0) 18%, rgba(7,5,12,0) 42%, rgba(7,5,12,.9) 72%, #07050C)' }} />
                    <div className="v-stage">
                        {/* 相手 */}
                        <div style={{ flex: '1 1 0', minHeight: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', animation: 'v-drop .5s .3s cubic-bezier(.2,1.4,.4,1) both' }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img ref={foeRef} src={F.img} alt="" style={{ width: 'min(190px, 22vh)', height: 'min(190px, 22vh)', objectFit: 'contain', filter: `drop-shadow(0 8px 16px ${F.color}99)${end === 'win' || end === 'left' ? ' grayscale(.8)' : ''}`, animation: 'v-float 3s ease-in-out infinite' }} />
                            {bubble && <div key={bubble} data-vs-bubble className="v-bubble" style={{ borderColor: F.color }}>{bubble}</div>}
                            <div data-vs-hp-foe={hp.foe} className="v-plate" style={{ borderColor: F.color }}>
                                <span style={{ fontSize: 12.5, fontWeight: 900 }}>あいての {F.name}</span>{bar(hp.foe, F.color)}
                                {phase === 'ask' && foeDone && <span data-vs-foe-done style={{ fontSize: 10.5, fontWeight: 900, color: '#FCA5A5' }}>もう答えた</span>}
                            </div>
                        </div>
                        {/* 相棒と ひとこと */}
                        <div style={{ flex: 'none', display: 'flex', alignItems: 'flex-end', gap: 6, minHeight: 'min(118px, 15vh)' }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img ref={meRef} src={P.img} alt="" style={{ width: 'min(118px, 15vh)', height: 'min(118px, 15vh)', objectFit: 'contain', transform: 'scaleX(-1)', flex: 'none', filter: `drop-shadow(0 6px 12px ${P.color}99)${end === 'lose' ? ' grayscale(.8)' : ''}`, animation: 'v-float 2.4s ease-in-out infinite' }} />
                            <div style={{ flex: 1, minWidth: 0, marginBottom: 10 }}>
                                {line && <div key={line} data-vs-line className="v-say" style={{ borderColor: P.color }}>{line}</div>}
                                <div data-vs-hp-me={hp.me} className="v-plate" style={{ borderColor: P.color, marginTop: 6, justifyContent: 'flex-start' }}><span style={{ fontSize: 12.5, fontWeight: 900 }}>{P.name}</span>{bar(hp.me, P.color)}</div>
                            </div>
                        </div>
                        {/* 言葉と 3つの意味 */}
                        <div style={{ flex: 'none', minHeight: 252, paddingBottom: 'calc(env(safe-area-inset-bottom) + 12px)' }}>
                            {phase === 'vs' && <div data-vs-intro style={{ textAlign: 'center', paddingTop: 40, fontFamily: impact, fontStyle: 'italic', fontSize: 54, letterSpacing: 4, color: '#fff', textShadow: `0 0 28px ${GOLD}`, animation: 'v-in .4s cubic-bezier(.2,1.5,.4,1) both' }}>VS</div>}
                            {hand && (phase === 'ask' || phase === 'hold' || phase === 'show') && (
                                <div key={n} data-vs-round={n} style={{ animation: 'v-in .3s cubic-bezier(.2,1.3,.4,1) both' }}>
                                    <div style={{ height: 5, borderRadius: 3, background: 'rgba(255,255,255,.14)', overflow: 'hidden', marginBottom: 6 }}><i style={{ display: 'block', height: '100%', width: `${(phase === 'ask' ? left : 0) * 100}%`, background: left > .3 ? GOLD : '#F87171', transition: 'width .1s linear' }} /></div>
                                    {quote && phase === 'show' && quote.w.l ? (
                                        <div data-vs-quote={quote.side} className="v-quote" style={{ borderColor: quote.side === 'me' ? P.color : F.color }}>
                                            <span style={{ fontSize: 11, fontWeight: 900, letterSpacing: 1, color: quote.side === 'me' ? P.color : F.color }}>{quote.side === 'me' ? P.name : `あいての ${F.name}`}の {quote.w.w.toUpperCase()}</span>
                                            <b>{quote.w.l}</b><span>{quote.w.lj}</span>
                                        </div>
                                    ) : !mv ? (
                                        <div data-vs-moves>
                                            <div style={{ textAlign: 'center', fontSize: 12.5, fontWeight: 800, color: '#E8D9A8', margin: '0 0 7px' }}>{phase === 'ask' ? 'どの技で行く？ 速く当てると きゅうしょ' : '時間切れ。技が出せなかった'}</div>
                                            <div style={{ display: 'grid', gap: 7 }}>
                                                {hand.map(m => (
                                                    <button key={m.x.i + (m.kind || '')} data-vs-move={m.kind === 'counter' ? 'c' : m.tier} data-vs-kind={m.kind || ''} data-vs-move-word={m.x.w} disabled={phase !== 'ask'} onClick={() => take(m)} className={`v-move v-move${m.tier}${m.kind ? ' v-' + m.kind : ''}`} style={{ ['--c' as string]: P.color }}>
                                                        <span className="v-move-tier">{m.kind === 'evo' ? <>進化技<i>{m.from?.w} が進化</i></> : m.kind === 'counter' ? <>かえし技<i>{m.from?.w} の反対</i></> : m.kind === 'chain' ? <>連鎖<i>{m.from?.w} と同じ</i></> : TIER[m.tier]}</span>
                                                        <b style={{ fontSize: m.x.w.length > 16 ? 16 : m.x.w.length > 9 ? 21 : 25 }}>{m.x.w}</b>
                                                        <span className="v-move-pow">威力 {powOf(m)}{m.tier === 2 && !m.kind && <em>外すと反動</em>}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <button data-vs-word={mv.x.w} data-vs-tier={mv.tier} onClick={() => say(mv.x.i)} style={{ display: 'block', width: '100%', border: `2px solid ${mv.tier === 2 ? '#F87171' : P.color}`, borderRadius: 18, background: 'linear-gradient(180deg, rgba(34,26,10,.96), rgba(14,11,5,.97))', color: '#FFFDF2', fontFamily: serif, fontWeight: 900, fontSize: mv.x.w.length > 16 ? 24 : mv.x.w.length > 9 ? 32 : 40, padding: '4px 8px 8px', cursor: 'pointer', letterSpacing: 1 }}>
                                                <span style={{ display: 'block', fontFamily: 'inherit', fontSize: 11, letterSpacing: 2, color: mv.tier === 2 ? '#FCA5A5' : '#C9BB94' }}>{mv.kind === 'evo' ? `進化技 ・ ${mv.from?.w} が進化` : mv.kind === 'counter' ? `かえし技 ・ ${mv.from?.w} の反対` : mv.kind === 'chain' ? `連鎖 ・ ${mv.from?.w} と同じ` : TIER[mv.tier]} ・ 威力 {powOf(mv)} ・ 意味は？</span>{mv.x.w}
                                            </button>
                                            <div style={{ display: 'grid', gap: 8, marginTop: 9 }}>
                                                {mv.choices.map(c => { const right = c === mv.x.j, mine = pick === c, done = phase !== 'ask', open = phase === 'show';
                                                    return <button key={c} data-vs-choice disabled={done} onClick={() => answer(c)} className="v-choice" style={done ? (open && right ? { borderColor: '#22C55E', background: 'linear-gradient(180deg, #15803D, #063C1A)' } : mine ? { borderColor: open ? '#EF4444' : '#FFF6C8', background: open ? 'linear-gradient(180deg, #7F1D1D, #3B0A0A)' : 'linear-gradient(180deg, #5B4512, #2A1F08)' } : { opacity: .4 }) : undefined}>{c}</button>; })}
                                            </div>
                                        </>
                                    )}
                                    {phase === 'hold' && <div data-vs-hold style={{ marginTop: 7, textAlign: 'center', fontSize: 12.5, fontWeight: 800, color: '#C9BB94', animation: 'v-blink 1.2s ease-in-out infinite' }}>相手の技を待っている</div>}
                                </div>
                            )}
                            {phase === 'end' && end && (
                                <div data-vs-result={end} style={{ textAlign: 'center', animation: 'v-in .5s .3s cubic-bezier(.2,1.3,.4,1) both' }}>
                                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 32, letterSpacing: 6, color: end === 'lose' ? '#CBD5E1' : '#FFF6C8', textShadow: end === 'lose' ? 'none' : `0 0 24px ${GOLD}` }}>{end === 'win' ? '勝利' : end === 'lose' ? '負け' : end === 'draw' ? 'ひきわけ' : '相手がいなくなった'}</div>
                                    {hits.length > 0 && <div style={{ margin: '8px 0 4px', fontSize: 13, color: '#E8D9A8' }}>撃った言葉: <b style={{ fontFamily: serif, fontSize: 15, color: '#FFFDF2' }}>{hits.map(h => h.w).join(' / ')}</b></div>}
                                    <a data-vs-again href="/battle" className="v-cta" style={{ marginTop: 12 }}>もう1戦</a>
                                    <button data-vs-share onClick={share} className="v-ghost">この勝負を 見せる</button>
                                    <a href="/word-duel/first" className="v-ghost" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', boxSizing: 'border-box' }}>野生と 練習する</a>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* 文字のチャット(顔も声も出ない) */}
                    <button data-vs-chat-open onClick={() => setTalk(true)} className="v-chatbtn">チャット{unread > 0 && <i data-vs-unread>{unread}</i>}</button>
                    {talk && (
                        <div data-vs-chat style={{ position: 'absolute', inset: 0, zIndex: 40, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', background: 'rgba(0,0,0,.45)' }} onClick={() => setTalk(false)}>
                            <div onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 460, margin: '0 auto', boxSizing: 'border-box', padding: '12px 14px calc(env(safe-area-inset-bottom) + 14px)', borderRadius: '18px 18px 0 0', background: '#12100B', borderTop: `2px solid ${GOLD}` }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <span style={{ fontSize: 11.5, color: '#C9BB94' }}>文字だけ。顔も声も出ない。</span>
                                    <button data-vs-chat-close onClick={() => setTalk(false)} style={{ border: 'none', background: 'none', color: '#E8D9A8', fontSize: 13, fontWeight: 800, padding: '4px 6px', cursor: 'pointer' }}>とじる</button>
                                </div>
                                <div ref={logRef} data-vs-chat-log style={{ height: 'min(26vh, 190px)', overflowY: 'auto', margin: '6px 0 8px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                                    {chat.length === 0 && <div style={{ margin: 'auto', fontSize: 12.5, color: '#8F8468' }}>まだ何も話していない</div>}
                                    {chat.map(c => { const mine = c.who === room.current?.who; return <div key={c.id} data-vs-msg={mine ? 'me' : 'foe'} style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '82%', padding: '6px 11px', borderRadius: mine ? '13px 13px 3px 13px' : '13px 13px 13px 3px', background: mine ? P.deep : 'rgba(255,255,255,.09)', border: `1px solid ${mine ? P.color : F.color}`, fontSize: 14.5, fontWeight: 700, lineHeight: 1.4, wordBreak: 'break-word', userSelect: 'text' }}>{c.text}</div>; })}
                                </div>
                                <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8 }}>
                                    {QUICK.map(t => <button key={t} data-vs-quick onClick={() => sendChat(t)} style={{ flex: 'none', border: '1px solid rgba(255,246,200,.35)', borderRadius: 99, background: 'rgba(255,255,255,.05)', color: '#FFF6C8', fontFamily: 'inherit', fontSize: 13, fontWeight: 800, padding: '6px 12px', cursor: 'pointer' }}>{t}</button>)}
                                </div>
                                <form onSubmit={e => { e.preventDefault(); sendChat(draft); }} style={{ display: 'flex', gap: 8 }}>
                                    <input data-vs-chat-input value={draft} onChange={e => setDraft(e.target.value)} maxLength={60} placeholder="ひとこと(60字まで)" enterKeyHint="send" autoComplete="off" style={{ flex: 1, minWidth: 0, height: 44, boxSizing: 'border-box', borderRadius: 12, border: '1px solid rgba(255,246,200,.4)', background: '#07050C', color: '#FFFDF2', fontFamily: 'inherit', fontSize: 16, padding: '0 12px', userSelect: 'text' }} />
                                    <button data-vs-chat-send type="submit" disabled={!draft.trim()} style={{ flex: 'none', height: 44, borderRadius: 12, border: 'none', background: draft.trim() ? GOLD : '#4B4435', color: '#2A1F08', fontFamily: 'inherit', fontSize: 14.5, fontWeight: 900, padding: '0 16px', cursor: 'pointer' }}>送る</button>
                                </form>
                                {chatErr && <div data-vs-chat-err style={{ marginTop: 6, fontSize: 12, color: '#FCA5A5' }}>{chatErr}</div>}
                            </div>
                        </div>
                    )}

                    {/* 技の切り込み: 相棒が その英語を叫ぶ */}
                    {cut && (() => { const C = cut.side === 'me' ? P : F; return (
                        <div data-vs-cut={cut.side} data-vs-cut-word={cut.w.w} style={{ position: 'absolute', inset: 0, zIndex: 30, pointerEvents: 'none' }}>
                            <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,.72)', animation: 'v-cutbg 1.25s linear both' }} />
                            <div className="v-band" style={{ background: `linear-gradient(90deg, ${C.deep}, ${C.color})` }}>
                                <div style={{ position: 'absolute', inset: 0, background: `center 38% / cover url(${C.cut})`, animation: 'v-pan 1.25s ease-out both', transform: cut.side === 'foe' ? 'scaleX(-1)' : undefined }} />
                                <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(100deg, transparent 0 22px, rgba(255,255,255,.07) 22px 24px)', animation: 'v-lines .25s linear infinite' }} />
                            </div>
                            {cut.side === 'foe' && <div style={{ position: 'absolute', left: '50%', top: '27%', transform: 'translateX(-50%)', zIndex: 2, padding: '4px 16px', borderRadius: 99, background: '#7F1D1D', border: '1px solid #FCA5A5', fontSize: 14, fontWeight: 900, letterSpacing: 2, color: '#fff', whiteSpace: 'nowrap', animation: 'v-in .25s cubic-bezier(.2,1.5,.4,1) both' }}>あいての {C.name}の こうげき</div>}
                            <div className="v-shout" style={{ fontSize: `min(${Math.min(19, 112 / Math.max(5, cut.w.w.length))}vw, ${Math.min(110, 560 / Math.max(5, cut.w.w.length))}px)` }}>{cut.w.w.toUpperCase()}</div>
                            <div className="v-shout-ja">{cut.w.j}</div>
                        </div>); })()}
                </div>
            )}
        </div>
    );
}

/** 育てたカードの交換(2026-12-20)。1枚出して合言葉のリンクを送る。相手が1枚出し返すと、2人とも相手のカードが山に入る。当てた回数(育ち)ごと渡る */
const PENDING = 'battle:trade:pending';
const putCard = (en: string, ja: string, n: number) => {
    try {
        const t = localStorage.getItem(DECK) || '', id = idOf(en, ja);
        if (!deckOf(t).some(x => x.i === id)) localStorage.setItem(DECK, (t.trim() ? t.trim() + '\n' : '') + `${en} = ${ja}`);
        const h = hitsOf(); h[id] = Math.max(h[id] || 0, n); localStorage.setItem(HITS, JSON.stringify(h));
        return deckOf(localStorage.getItem(DECK) || '').length;
    } catch { return 0; }
};
const splitCard = (c: string) => { const [en, ja, n] = c.split('|'); return { en, ja, n: Number(n) || 0 }; };
function Trade({ words, invite, onDeck }: { words: Word[]; invite: string; onDeck: () => void }) {
    const [mine, setMine] = useState<{ en: string; ja: string; n: number }[]>([]);
    const [theirs, setTheirs] = useState<{ en: string; ja: string; n: number } | null>(null);
    const [code, setCode] = useState(''), [msg, setMsg] = useState(''), [got, setGot] = useState<{ en: string; ja: string; n: number } | null>(null), [busy, setBusy] = useState(false), [copied, setCopied] = useState(false);
    useEffect(() => {
        const h = hitsOf(), deck = deckOf((() => { try { return localStorage.getItem(DECK) || ''; } catch { return ''; } })());
        const all = [...deck, ...words].filter((x, i, a) => a.findIndex(y => y.i === x.i) === i).map(x => ({ en: x.w, ja: x.j, n: h[x.i] || 0 }));
        const raised = all.filter(x => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 24);
        setMine(raised.concat(all.filter(x => !x.n).slice(0, Math.max(0, 6 - raised.length))));
        if (invite) fetch(`/duel-net/raid?trade=${invite}`, { cache: 'no-store' }).then(r => r.json()).then(d => { if (d.success && !d.b) { setTheirs(splitCard(d.a)); window.setTimeout(() => document.querySelector('[data-vs-trade]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300); } else setMsg('この交換は もう終わっている。'); }).catch(() => setMsg('つながらなかった'));
        else try { const c = localStorage.getItem(PENDING); if (c) setCode(c); } catch { /* 無い */ }
    }, [words, invite]);
    // 出した側: 相手が出し返すのを待つ
    useEffect(() => {
        if (!code || invite) return;
        const look = () => fetch(`/duel-net/raid?trade=${code}`, { cache: 'no-store' }).then(r => r.json()).then(d => {
            if (d.success && d.b) { const c = splitCard(d.b); putCard(c.en, c.ja, c.n); setGot(c); setCode(''); try { localStorage.removeItem(PENDING); } catch { /* 同上 */ } sfx('heal'); onDeck(); fc('trade_got'); }
            else if (!d.success) { setCode(''); try { localStorage.removeItem(PENDING); } catch { /* 同上 */ } }
        }).catch(() => { /* 次で */ });
        look(); const t = setInterval(look, 4000); return () => clearInterval(t);
    }, [code, invite, onDeck]);
    const give = async (c: { en: string; ja: string; n: number }) => {
        if (busy) return; setBusy(true);
        try {
            const card = `${c.en}|${c.ja}|${Math.min(999, c.n)}`;
            if (invite && theirs) {
                const d = await fetch('/duel-net/raid', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'back', code: invite, card }) }).then(r => r.json());
                if (d.success) { putCard(theirs.en, theirs.ja, theirs.n); setGot(theirs); setTheirs(null); sfx('heal'); onDeck(); fc('trade_back'); } else setMsg('この交換は もう終わっている。');
            } else {
                const d = await fetch('/duel-net/raid', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'give', card }) }).then(r => r.json());
                if (d.success) { setCode(d.code); try { localStorage.setItem(PENDING, d.code); } catch { /* 同上 */ } fc('trade_give'); } else setMsg('出せなかった');
            }
        } catch { setMsg('つながらなかった'); }
        setBusy(false);
    };
    const link = code && typeof window !== 'undefined' ? `${window.location.origin}/battle?trade=${code}` : '';
    const star = (n: number) => (n >= 2 ? `進化 ・ ${n}回当てた` : n ? `${n}回当てた` : 'まだ');
    return (
        <div className="v-deck" data-vs-trade={code || invite || ''} style={{ textAlign: 'left' }}>
            {got ? <div data-vs-trade-got style={{ fontSize: 13.5, lineHeight: 1.8 }}>交換できた。<b style={{ color: '#FFF6C8', fontFamily: serif, fontSize: 17 }}>{got.en}</b>({got.ja} ・ {star(got.n)})が 自分の単語の山に入った。</div>
                : theirs ? <>
                    <div style={{ fontSize: 12.5, color: '#C9BB94' }}>友だちが出したカード</div>
                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 20, color: '#FFF6C8' }}>{theirs.en} <span style={{ fontSize: 13, color: '#C9BB94' }}>{theirs.ja} ・ {star(theirs.n)}</span></div>
                    <div style={{ fontSize: 12.5, color: '#C9BB94' }}>かわりに出す1枚を選ぶ。2人とも 相手のカードが 山に入る。</div>
                </>
                : code ? <>
                    <div style={{ fontSize: 12.5, lineHeight: 1.7, color: '#C9BB94' }}>このリンクを友だちに送る。相手が1枚出し返すと、ここに届く(閉じても 次に開いたとき届く)。</div>
                    <div style={{ display: 'flex', gap: 8 }}><input readOnly value={link} style={{ flex: 1, minWidth: 0, borderRadius: 10, border: '1px solid rgba(255,246,200,.25)', background: 'rgba(0,0,0,.4)', color: '#FFFDF2', padding: '8px 10px', font: 'inherit', fontSize: 12 }} /><button data-vs-trade-copy onClick={() => { void navigator.clipboard?.writeText(link).then(() => setCopied(true)); }} className="v-deck-save">{copied ? 'コピーした' : 'コピー'}</button></div>
                </>
                : <div style={{ fontSize: 12.5, lineHeight: 1.7, color: '#C9BB94' }}>出す1枚を選ぶ。当てた回数(育ち)ごと 相手に渡る。手元からは減らない。</div>}
            {msg && <div style={{ fontSize: 12.5, color: '#FCA5A5' }}>{msg}</div>}
            {!got && !code && (invite ? !!theirs : true) && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, maxHeight: 200, overflowY: 'auto' }}>
                    {mine.map(c => <button key={c.en + c.ja} data-vs-trade-card={c.en} disabled={busy} onClick={() => void give(c)} className="v-tcard"><b>{c.en}</b><span>{c.ja}</span><i>{star(c.n)}</i></button>)}
                </div>
            )}
        </div>
    );
}

/** 端末の印(名前ではない)。レイドで 1人1週の上限を数えるためだけ */
const meId = () => { try { let v = localStorage.getItem('battle:me:v1'); if (!v) { v = Array.from(crypto.getRandomValues(new Uint8Array(9)), b => (b % 36).toString(36)).join('') + Date.now().toString(36); localStorage.setItem('battle:me:v1', v); } return v.slice(0, 24); } catch { return ''; } };
type RaidState = { week: string; ends: string; boss: { id: string; en: string; ja: string }; hp: number; left: number; players: number; mine: number; cap: number };
const RAID_TURNS = 8;
/** 週に1体の伝説。みんなが当てた分だけ 1つの体力が減る(2026-12-20)。1回 8ターン。当てた技の強さが そのまま削る量 */
function RaidRun({ words, el, onClose }: { words: Word[]; el: El; onClose: () => void }) {
    const P = PARTNER[el];
    const [st, setSt] = useState<RaidState | null>(null);
    const [k, setK] = useState(0);
    const [mv, setMv] = useState<Move | null>(null);
    const [pick, setPick] = useState<string | null>(null);
    const [pop, setPop] = useState<{ n: number; w: string } | null>(null);
    const [dealt, setDealt] = useState(0);
    const [err, setErr] = useState('');
    const seed = useRef(Math.floor(Math.random() * 1e9)), deal = useMemo(() => dealer(words, seed.current), [words]);
    const bossRef = useRef<HTMLImageElement>(null), meRef = useRef<HTMLImageElement>(null);
    const me = useRef(''); 
    useEffect(() => { me.current = meId(); fetch(`/duel-net/raid?me=${me.current}`, { cache: 'no-store' }).then(r => r.json()).then(d => { if (d.success) setSt(d); else setErr('つながらなかった'); }).catch(() => setErr('つながらなかった')); fc('raid_open'); }, []);
    const hand = useMemo(() => (k < RAID_TURNS ? deal(0, k) : []), [deal, k]);
    const full = !!st && st.mine >= st.cap, down = !!st && st.left <= 0;
    const choose = (c: string) => {
        if (!mv || pick) return;
        setPick(c); const ok = c === mv.x.j;
        if (!ok) { sfx('die'); later2(() => { setPick(null); setMv(null); setK(x => x + 1); }, 1300); return; }
        const n = powOf(mv) * 3; sfx('strike'); say(mv.x.i); if (!mv.kind) addHit(mv.x.i);
        strike(meRef.current, bossRef.current, fxEl(P.kind), { power: mv.tier === 2 ? 4 : 3, text: mv.x.w }); shake(bossRef.current?.parentElement || null, 1);
        setPop({ n, w: mv.x.w }); setDealt(d => d + n);
        fetch('/duel-net/raid', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'hit', me: me.current, dmg: n }) }).then(r => r.json()).then(d => { if (d.success) setSt(d); }).catch(() => { /* 次で また送る */ });
        later2(() => { setPop(null); setPick(null); setMv(null); setK(x => x + 1); }, 1500);
    };
    const t2 = useRef<number[]>([]); const later2 = (f: () => void, ms: number) => { t2.current.push(window.setTimeout(f, ms)); };
    useEffect(() => () => t2.current.forEach(clearTimeout), []);
    useEffect(() => { if (k === RAID_TURNS) fc('raid_done'); }, [k]);
    const pct = st ? Math.max(0, st.left / st.hp) : 1;
    return (
        <div data-vs-raid={st ? st.left : ''} className="v-raid">
            <button onClick={onClose} className="v-raid-x" aria-label="もどる">×</button>
            <div style={{ fontSize: 11, letterSpacing: 3, color: '#D8B4FE' }}>今週の伝説 ・ みんなで削る</div>
            {st && <>
                <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 26, letterSpacing: 1 }}>{st.boss.en}</div>
                <div style={{ fontSize: 12, color: '#C9BB94' }}>{st.boss.ja} ・ 挑んだ人 {st.players}人 ・ 月曜に次の1体</div>
                <div style={{ position: 'relative', height: 'min(30vh, 230px)', marginTop: 6 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img ref={bossRef} src={`/monster/${st.boss.id}.webp`} alt={st.boss.en} style={{ height: '100%', width: '100%', objectFit: 'contain', filter: down ? 'grayscale(1) brightness(.6)' : 'drop-shadow(0 0 28px rgba(192,132,252,.7))', animation: 'v-float 3s ease-in-out infinite' }} />
                    {pop && <div key={dealt} className="v-raid-pop">-{pop.n}</div>}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img ref={meRef} src={P.img} alt={P.name} style={{ position: 'absolute', left: 0, bottom: -6, height: '46%', objectFit: 'contain', filter: `drop-shadow(0 6px 14px ${P.color}99)` }} />
                </div>
                <div className="v-raid-bar"><i style={{ width: `${pct * 100}%` }} /></div>
                <div data-vs-raid-left={st.left} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginTop: 4, color: '#C9BB94' }}><span>残り <b style={{ color: '#FFF6C8' }}>{st.left.toLocaleString()}</b> / {st.hp.toLocaleString()}</span><span>今週のあなた {st.mine.toLocaleString()} / {st.cap.toLocaleString()}</span></div>
            </>}
            {err && <div style={{ marginTop: 14, color: '#FCA5A5' }}>{err}</div>}
            {st && (down ? <div className="v-raid-end">今週の {st.boss.en} は たおれた。みんなの勝ち。月曜に次の伝説が来る。</div>
                : full && k === 0 ? <div className="v-raid-end">今週のあなたの分は 削り切った。のこりは みんなに任せよう。</div>
                : k >= RAID_TURNS || (full && !mv) ? <div className="v-raid-end" data-vs-raid-done={dealt}>この挑戦で <b>{dealt}</b> 削った。<br />みんなの残り {st.left.toLocaleString()}。<button onClick={() => { seed.current = Math.floor(Math.random() * 1e9); setDealt(0); setK(0); }} className="v-deck-save" style={{ marginTop: 10 }} disabled={full}>もう1回 挑む</button></div>
                : !mv ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 10 }}>
                        <div style={{ fontSize: 12, color: '#C9BB94' }}>{k + 1} / {RAID_TURNS} ターン ・ 技を1つ選ぶ</div>
                        {hand.map(m => <button key={m.x.i} data-vs-raid-move={m.tier} onClick={() => { setMv(m); sfx('click'); say(m.x.i); }} className={`v-move v-move${m.tier}`} style={{ ['--c' as string]: P.color }}><span className="v-move-tier">{TIER[m.tier]}</span><b style={{ fontSize: m.x.w.length > 9 ? 19 : 23 }}>{m.x.w}</b><span className="v-move-pow">{powOf(m) * 3}</span></button>)}
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 10 }}>
                        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: mv.x.w.length > 12 ? 26 : 34, textAlign: 'center' }}>{mv.x.w}</div>
                        {mv.choices.map(c => { const right = c === mv.x.j, done = !!pick; return <button key={c} data-vs-raid-choice disabled={done} onClick={() => choose(c)} className="v-choice" style={done ? (right ? { borderColor: '#22C55E', background: 'rgba(22,101,52,.6)' } : c === pick ? { borderColor: '#EF4444', opacity: .7 } : { opacity: .45 }) : undefined}>{c}</button>; })}
                    </div>
                ))}
        </div>
    );
}

const CSS = `
@keyframes v-up { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes v-in { from { opacity: 0; transform: translateY(18px) scale(.96); } to { opacity: 1; transform: none; } }
@keyframes v-float { 0%, 100% { translate: 0 0; } 50% { translate: 0 -7px; } }
@keyframes v-blink { 0%, 100% { opacity: .3; } 50% { opacity: 1; } }
@keyframes v-drop { from { opacity: 0; transform: translateY(-60px) scale(.7); } to { opacity: 1; transform: none; } }
@keyframes v-cutbg { 0% { opacity: 0; } 10%, 82% { opacity: 1; } 100% { opacity: 0; } }
@keyframes v-band { 0% { clip-path: polygon(0 50%, 100% 50%, 100% 50%, 0 50%); } 12%, 84% { clip-path: polygon(0 12%, 100% 0, 100% 88%, 0 100%); } 100% { clip-path: polygon(0 50%, 100% 50%, 100% 50%, 0 50%); } }
@keyframes v-pan { from { transform: scale(1.28) translateX(-5%); } to { transform: scale(1.08) translateX(2%); } }
@keyframes v-lines { to { background-position: 48px 0; } }
@keyframes v-shout { 0% { opacity: 0; transform: translate(-50%, -50%) skewX(-10deg) scale(2.6); } 18% { opacity: 1; transform: translate(-50%, -50%) skewX(-10deg) scale(1); } 24% { transform: translate(-50%, -50%) skewX(-10deg) scale(1.08); } 84% { opacity: 1; transform: translate(-50%, -50%) skewX(-10deg) scale(1.02); } 100% { opacity: 0; transform: translate(-50%, -50%) skewX(-10deg) scale(1.3); } }
@keyframes v-pickin { from { opacity: 0; transform: translateY(30px) scale(.92); } to { opacity: 1; transform: none; } }
.v-stage { position: absolute; inset: 0; max-width: 460px; margin: 0 auto; display: flex; flex-direction: column; padding: calc(env(safe-area-inset-top) + 10px) 14px 0; box-sizing: border-box; }
.v-pick { flex: 1 1 0; min-width: 0; max-width: 170px; display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 8px 4px 10px; border-radius: 20px; border: 2px solid color-mix(in srgb, var(--c) 70%, transparent); background: linear-gradient(180deg, color-mix(in srgb, var(--c) 22%, transparent), color-mix(in srgb, var(--d) 88%, transparent)); color: #FFF8E2; font-family: inherit; cursor: pointer; transition: transform .12s, box-shadow .12s; animation: v-pickin .5s cubic-bezier(.2,1.3,.4,1) both; }
.v-pick:hover:not(:disabled), .v-pick:active:not(:disabled) { transform: translateY(-6px) scale(1.04); box-shadow: 0 0 34px var(--c); }
.v-pick:disabled { opacity: .5; }
.v-plate { display: flex; align-items: center; justify-content: center; gap: 8px; margin-top: 6px; padding: 6px 12px; border-radius: 99px; background: rgba(11,9,7,.82); border: 1px solid; }
.v-say { padding: 7px 13px 8px; border-radius: 16px 16px 16px 4px; border: 2px solid; background: rgba(11,9,7,.9); font-size: 15.5px; font-weight: 900; line-height: 1.4; animation: v-in .3s cubic-bezier(.2,1.5,.4,1) both; }
.v-choice { min-height: 52px; padding: 8px 14px; border-radius: 15px; border: 2px solid rgba(246,200,95,.75); background: linear-gradient(180deg, rgba(42,31,8,.96), rgba(20,14,4,.98)); color: #fff; font-family: inherit; font-size: 17px; font-weight: 800; cursor: pointer; transition: transform .08s; }
.v-choice:active:not(:disabled) { transform: scale(.97); }
.v-band { position: absolute; left: 0; right: 0; top: 24%; height: 44%; overflow: hidden; animation: v-band 1.25s cubic-bezier(.2,.9,.2,1) both; box-shadow: 0 0 60px rgba(0,0,0,.8); }
.v-shout { position: absolute; left: 50%; top: 62%; white-space: nowrap; font-family: ${impact}; font-style: italic; font-weight: 900; letter-spacing: -1px; color: #fff; -webkit-text-stroke: 2px #1A1206; paint-order: stroke fill; text-shadow: 0 5px 0 #1A1206, 0 0 28px ${GOLD}, 0 0 60px rgba(246,200,95,.6); animation: v-shout 1.25s cubic-bezier(.2,.9,.2,1) both; }
.v-shout-ja { position: absolute; left: 50%; top: 73%; transform: translateX(-50%); padding: 3px 16px; border-radius: 99px; background: rgba(11,9,7,.85); border: 1px solid ${GOLD}; font-size: 15px; font-weight: 900; letter-spacing: 2px; white-space: nowrap; animation: v-cutbg 1.25s linear both; }
.v-cta { display: flex; align-items: center; justify-content: center; width: 100%; min-height: 58px; box-sizing: border-box; border: none; border-radius: 18px; background: linear-gradient(180deg, #FFE9A0, #F6C85F 55%, #C8962E); color: #2A1F08; font-family: inherit; font-size: 20px; font-weight: 900; letter-spacing: 3px; cursor: pointer; text-decoration: none; box-shadow: 0 5px 0 #7A5A14, 0 0 26px rgba(246,200,95,.5); }
.v-bubble { max-width: 86%; margin-bottom: 2px; padding: 6px 13px; border-radius: 14px 14px 14px 4px; border: 2px solid; background: rgba(255,255,255,.95); color: #1A1206; font-size: 14.5px; font-weight: 800; line-height: 1.35; word-break: break-word; animation: v-in .3s cubic-bezier(.2,1.5,.4,1) both; }
.v-chatbtn { position: absolute; z-index: 20; right: 10px; top: calc(env(safe-area-inset-top) + 10px); display: flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 99px; border: 1px solid rgba(255,246,200,.5); background: rgba(11,9,7,.78); color: #FFF6C8; font-family: inherit; font-size: 13px; font-weight: 900; cursor: pointer; }
.v-chatbtn i { min-width: 18px; height: 18px; padding: 0 4px; box-sizing: border-box; border-radius: 9px; background: #EF4444; color: #fff; font-style: normal; font-size: 11px; line-height: 18px; text-align: center; }
.v-move { display: grid; grid-template-columns: 74px 1fr auto; align-items: center; gap: 8px; min-height: 54px; padding: 6px 12px; border-radius: 15px; border: 2px solid rgba(246,200,95,.55); background: linear-gradient(180deg, rgba(34,26,10,.96), rgba(14,11,5,.98)); color: #FFFDF2; font-family: inherit; text-align: left; cursor: pointer; transition: transform .12s; }
.v-move b { font-family: ${serif}; font-weight: 900; letter-spacing: .5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.v-move:active:not(:disabled) { transform: scale(.97); }
.v-move:disabled { opacity: .45; }
.v-move-tier { font-size: 11px; font-weight: 900; letter-spacing: 1px; color: #C9BB94; }
.v-move-pow { font-size: 12px; font-weight: 900; color: #FFF6C8; text-align: right; line-height: 1.25; }
.v-move-pow em { display: block; font-style: normal; font-size: 10px; color: #FCA5A5; }
.v-move1 { border-color: var(--c); }
.v-move2 { border-color: #F87171; background: linear-gradient(180deg, rgba(70,14,14,.96), rgba(24,6,6,.98)); box-shadow: 0 0 14px rgba(248,113,113,.35); }
.v-move2 .v-move-tier { color: #FCA5A5; }
.v-move-tier i { display: block; font-style: normal; font-size: 10px; letter-spacing: 0; color: inherit; opacity: .85; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.v-counter { border-color: #38BDF8; background: linear-gradient(180deg, rgba(8,47,73,.97), rgba(4,20,32,.98)); box-shadow: 0 0 16px rgba(56,189,248,.45); animation: v-in .35s cubic-bezier(.2,1.5,.4,1) both; }
.v-counter .v-move-tier { color: #7DD3FC; }
.v-evo { border-color: #C084FC; background: linear-gradient(180deg, rgba(46,16,101,.97), rgba(20,8,40,.98)); box-shadow: 0 0 16px rgba(192,132,252,.45); animation: v-in .35s cubic-bezier(.2,1.5,.4,1) both; }
.v-evo .v-move-tier { color: #D8B4FE; }
.v-evo b { white-space: normal; line-height: 1.15; }
.v-raid { position: fixed; inset: 0; z-index: 40; overflow-y: auto; padding: calc(env(safe-area-inset-top) + 16px) max(16px, calc(50% - 214px)) 30px; box-sizing: border-box; background: radial-gradient(ellipse at 50% 20%, #3B1170, #08040F 70%); text-align: center; color: #FFFDF2; animation: v-up .35s ease-out both; }
.v-raid-x { position: absolute; right: 12px; top: calc(env(safe-area-inset-top) + 10px); width: 36px; height: 36px; border-radius: 50%; border: 1px solid rgba(255,246,200,.3); background: rgba(0,0,0,.4); color: #FFF6C8; font-size: 20px; cursor: pointer; }
.v-raid-bar { height: 14px; border-radius: 99px; background: rgba(255,255,255,.1); overflow: hidden; border: 1px solid rgba(216,180,254,.5); }
.v-raid-bar i { display: block; height: 100%; background: linear-gradient(90deg, #A855F7, #F472B6); transition: width .8s ease; }
.v-raid-pop { position: absolute; left: 50%; top: 30%; transform: translateX(-50%); font-family: ${impact}; font-size: 44px; color: #FDE68A; text-shadow: 0 3px 0 #7C2D12, 0 0 20px #F59E0B; animation: v-drop .4s cubic-bezier(.2,1.5,.4,1) both; }
.v-tcard { display: flex; flex-direction: column; align-items: flex-start; gap: 1px; padding: 6px 10px; border-radius: 12px; border: 1px solid rgba(216,180,254,.45); background: rgba(46,16,101,.55); color: #FFFDF2; font-family: inherit; cursor: pointer; text-align: left; max-width: 48%; }
.v-tcard b { font-family: ${serif}; font-size: 14.5px; }
.v-tcard span { font-size: 11px; color: #C9BB94; }
.v-tcard i { font-style: normal; font-size: 10px; color: #D8B4FE; }
.v-raid-end { margin-top: 16px; padding: 14px; border-radius: 16px; border: 1px solid rgba(216,180,254,.45); background: rgba(20,8,40,.85); font-size: 14px; line-height: 1.8; }
.v-raid-open { display: flex; align-items: center; gap: 12px; width: 100%; margin-top: 12px; padding: 10px 14px; box-sizing: border-box; border-radius: 16px; border: 1px solid rgba(216,180,254,.6); background: linear-gradient(90deg, rgba(46,16,101,.92), rgba(20,8,40,.92)); color: #FFFDF2; font-family: inherit; text-align: left; cursor: pointer; }
.v-raid-open img { width: 58px; height: 58px; object-fit: contain; filter: drop-shadow(0 0 10px rgba(192,132,252,.8)); }
.v-link { border: 0; background: none; padding: 0; color: #D8B4FE; font: inherit; font-weight: 800; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
.v-deck { margin-top: 10px; padding: 12px; border-radius: 16px; border: 1px solid rgba(216,180,254,.45); background: rgba(20,8,40,.9); display: flex; flex-direction: column; gap: 10px; }
.v-deck textarea { width: 100%; box-sizing: border-box; border-radius: 12px; border: 1px solid rgba(255,246,200,.25); background: rgba(0,0,0,.4); color: #FFFDF2; font: 14px/1.6 inherit; padding: 10px; resize: vertical; }
.v-deck-save { border: 0; border-radius: 99px; padding: 9px 18px; background: #C084FC; color: #1E0A3C; font-weight: 900; font-family: inherit; cursor: pointer; }
.v-deck-save:disabled { opacity: .4; cursor: default; }
.v-chain { border-color: #4ADE80; background: linear-gradient(180deg, rgba(5,46,22,.97), rgba(3,20,10,.98)); box-shadow: 0 0 16px rgba(74,222,128,.4); }
.v-chain .v-move-tier { color: #86EFAC; }
.v-quote { display: flex; flex-direction: column; gap: 4px; padding: 11px 14px 13px; border-radius: 16px; border: 2px solid; background: rgba(14,11,5,.96); animation: v-in .3s cubic-bezier(.2,1.3,.4,1) both; }
.v-quote b { font-family: ${serif}; font-size: 17px; line-height: 1.4; color: #FFFDF2; }
.v-quote span:last-child { font-size: 12.5px; line-height: 1.6; color: #C9BB94; }
.v-ghost { display: block; width: 100%; min-height: 44px; margin-top: 10px; border-radius: 14px; border: 1px solid rgba(255,246,200,.35); background: rgba(255,255,255,.05); color: #E8D9A8; font-family: inherit; font-size: 13.5px; font-weight: 800; cursor: pointer; }
@media (prefers-reduced-motion: reduce) { .v-band, .v-shout { animation-duration: .01s; } }
`;
