'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import DEX from '@/data/monster-dex-lite.json';
import { track } from '@/lib/duel-track';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { setTune } from './tune';
import { ambient, burst, cast, confetti, encounter, evolveFx, fxEl, grandEntry, levelFx, rim, shake, vanish, victory } from '../quest/Fx';
import { snd, sndWarm } from '../quest/FxSound';
import Air from './Air';
import { markStar } from '../quest/wordStars';
import { farFrom } from '../quest/wordNear';
import { BAG_KEY, loadBag, saveBag } from '../quest/forest';
import Film, { filmArts } from './Film';
import Score from './Score';
import Papers from './Papers';
import { logItem, measure } from '@/components/toeic/scoreMeter';
import { wordItem } from '@/components/toeic/toeicIrt';


const Smash = dynamic(() => import('../quest/Smash'), { ssr: false });

/**
 * 最初の90秒(2026-12-23)。本人「初期離脱を防ぐために ふんだんに演出とか レベルアップとか ゲットとか 言葉ゲットとかを ちょー速攻で大量に」。
 * 1版め(First.tsx)は 3問で仲間1体・言葉3つ。ここは 休みなく: 仲間3体 → 空から紙の竜 → 全員やられる → 名前を呼ぶと進化 → 8連打 → 大技。
 * 出る所は 1版めと同じ記録(duel:quest:v1)。1版めは /word-duel/first?old に残してある。
 * 続けて 港町に着くまでを 1本道にした(同じ日)。本人「ちょっとでもわかんないってなると離脱される。導線がすべて。港町にいかせるまでが勝負」。
 *   竜 → ホサク → トワキと早押し → 草むらから1体 → 荷車を直す → 森のジム(覚えた言葉を文で使う)→ コハクの名前が奪われる → 荷車で港へ。
 *   地図もメニューも出さない。押す所は いつも1か所。途中で閉じても、次に開くと その幕の頭から。
 * 言葉の難しさは その場で測る(本人「毎回同じ簡単な単語で、上級者に離脱される」): 速く当てるたびに 500 → 900点の言葉へ上がり、外すと下がる。
 * 竜(フダノヅチ)は 旅のおわりで 団長シオンが連れてくる本人。ここで落とす まっ白な1枚は、ホサクが言えなかった 990番目の言葉。
 */
type El = 'fire' | 'water' | 'grass';
type Word = { i: string; w: string; j: string; b: number; p?: string; l?: string; lj?: string };
type Foe = { id: string; key: string; hp: number; max: number; out?: boolean; grey?: boolean };
type Q = { x: Word; c: string[]; n: number; a: string; s?: [string, string]; ja?: string; /** 穴の言葉の意味。力が まだ低い人と、1回外した人に出す */ hint?: string; /** 力が高い人には 答えるまで 訳を見せない */ hideJa?: boolean; head?: string };
type Mon = { id: string; name: string; type: string; art?: string };

const M = Object.fromEntries((DEX as unknown as { mons: Mon[] }).mons.map(m => [m.id, m]));
/** ライバルの相棒コハクは 前の赤い獅子の絵のまま(k001)。主人公の炎の相棒は 火の鳥の一族に描き直した(本人 2026-12-23「御三家を1匹かえれば？」) */
M.k001 = { ...M.m001, id: 'k001', name: 'コハク', art: '/study-monster/fire-1.webp' };
const img = (id: string) => M[id]?.art || `/monster/${id}.webp`, el = (id: string) => fxEl(M[id]?.type), nameOf = (id: string) => id === 'kai' ? 'トワキ' : M[id]?.name || '';
const GOLD = '#F6C85F', serif = '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif', impact = '"Arial Black", Impact, Arial, sans-serif';
const KEY = 'duel:quest:v1', MUTE = 'duel:quest:mute:v1', BOSS = 'm150';
const LEAD: Record<El, { a: string; b: string; c: string; d: string; kind: string; hi: string; down: string; back: string; end: string }> = {
    fire: { a: 'm001', b: 'm002', c: '#EF4444', d: '#450A0A', kind: '炎', hi: 'よっしゃ、行くぞ！', down: 'まだだ。……呼んでくれ。オレの名前。', back: '聞こえた！　全部、叩き返す！', end: 'オレたち、強いな。' },
    water: { a: 'm004', b: 'm005', c: '#3B82F6', d: '#0B1E4A', kind: '水', hi: '……よろしく。', down: '……呼んで。わたしの名前。', back: '聞こえた。言葉を、ちょうだい。', end: 'あなたの言葉、きれいだった。' },
    grass: { a: 'm007', b: 'm008', c: '#22C55E', d: '#052E16', kind: '草', hi: 'いっしょに がんばろ！', down: 'ねえ……なまえ、よんで。', back: 'きこえたよ！　ことば、いっぱい ちょうだい！', end: 'この言葉、だいじにするね。' },
};
const LAST: Record<El, string> = { fire: 'm003', water: 'm006', grass: 'm009' };
const HUE: Record<string, string> = { fire: '#EF4444', water: '#3B82F6', grass: '#22C55E', thunder: '#EAB308', dark: '#8B5CF6', sky: '#93C5FD' };
/** 仲間入りを 1枚の絵で見せる子(scripts/duel-rail-art.mjs)。草むらからは このうちの3体が出る */
const SCENE = ['m010', 'm013', 'm016', 'm019', 'm022', 'm118'], sceneOf = (id: string) => SCENE.includes(id) ? `/duel/rail/g_${id}.webp` : '';
const warm = (...s: string[]) => s.forEach(x => { const i = new Image(); i.src = x; });
const BANDS = [500, 600, 700, 800, 900], TINT = ['#FFFDF2', '#A7F3D0', '#93C5FD', '#D8B4FE', '#FCD34D'];
const RAIL = 'duel:quest:rail:v1';
/** 背景の絵ごとの 見せる位置 */
const bgAt = (s: string) => s.includes('o4') ? '50% 17%' : s.includes('/rail/cart-') ? '50% 26%' : undefined;
type Rail = { step: number; el: El; team: string[]; lv: number; got: string[]; miss: string[]; skill: number; seen: string[] };
const readRail = (): Rail | null => { try { const r = JSON.parse(localStorage.getItem(RAIL) || 'null'); return r && LEAD[r.el as El] && Array.isArray(r.team) ? r : null; } catch { return null; } };
/** 最初の画面の予告。文は GPT に編集させた(2026-12-24) */
const TRAIL: { src: string; at: string; mv?: string; t: string[] }[] = [
    { src: '/duel/first/key/kv1.webp', at: '50% 34%', t: ['ある朝、島から', '言葉が消えた。'] },
    { src: '/duel/story/chawan/c4.webp', at: '50% 30%', t: ['32年前、990語を知る男は、', '最後の1語だけ言えなかった。'] },
    { src: '/duel/first/key/kv3.webp', at: '50% 18%', t: ['英語を当てて、言葉を戻せ。', 'モンスターは仲間になり進化する。'] },
    { src: '/duel/first/key/kv4.webp', at: '50% 30%', t: ['消えた990語は、TOEIC頻出。', '戻した数で予想スコアが出る。'] },
];
const LOST = ['deliver', 'repair', 'promise', 'open', 'thanks', 'tomorrow', 'friend', 'home', 'listen', 'start'];
const RUSH = 8;
const mix = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const muted = () => { try { return localStorage.getItem(MUTE) === '1'; } catch { return false; } };
const fc = (s: string) => { try { track('quest', s); } catch { /* 送れなくても遊べる */ } };
let voice: HTMLAudioElement | null = null;
const say = (id: string) => { if (muted()) return; try { voice?.pause(); voice = new Audio(`/duel/voice/${id}.mp3`); voice.play().catch(() => { /* 文字はある */ }); } catch { /* 同上 */ } };
/** その言葉が入っている1文だけを取り出して、穴をあける */
const holeOf = (x: Word): { s: [string, string]; ja: string } | null => {
    const en = (x.l || '').replace(/([.!?])\s+/g, '$1\u0001').split('\u0001'), ja = (x.lj || '').replace(/([。！？])\s*/g, '$1\u0001').split('\u0001').filter(Boolean), re = new RegExp(`\\b${x.w}\\b`, 'i'), k = en.findIndex(t => re.test(t)); if (k < 0) return null;
    const m = re.exec(en[k])!; return en[k].length > 90 ? null : { s: [en[k].slice(0, m.index), en[k].slice(m.index + x.w.length)], ja: ja.length === en.length ? ja[k] : x.lj || '' };
};
const xpAt = (lv: number) => (lv - 1) * (lv - 1) * 12;
/** 札に出す短い意味。(重荷で)動きを妨げる のように かっこで始まる言葉が29あるので、かっこの中を先に外す */
const short = (j: string) => j.replace(/[（(][^）)]*[）)]/g, '').split('、')[0].trim() || j;

/** 2択なので まぐれ当たりが半分ある問題として 見積もりに入れる(c = .5) */
const note = (k: string, band: number, ok: boolean) => logItem(k, [1.2, wordItem(band)[1], .5], ok);

export default function Rush({ yoko }: { /** スマホを横に持つ版(/word-duel/yoko)。縦の版は そのまま */ yoko?: boolean | 'pc' } = {}) {
    const [ph, setPh] = useState<'tale' | 'who' | 'pick' | 'play' | 'end'>('tale');
    const [beat, setBeat] = useState(0), held = useRef(false), [oldTitle] = useState(() => typeof window !== 'undefined' && /[?&]title=1\b/.test(window.location.search));
    useEffect(() => { if (ph !== 'tale' || oldTitle) return; const t = window.setInterval(() => { if (held.current) { held.current = false; return; } setBeat(n => (n + 1) % TRAIL.length); }, 3600); return () => window.clearInterval(t); }, [ph, oldTitle]);
    const [kind, setKind] = useState<El | null>(null);
    const [has, setHas] = useState(false), [rail, setRail] = useState<Rail | null>(null);
    const [allies, setAllies] = useState<string[]>([]), [foes, setFoes] = useState<Foe[]>([]);
    const [q, setQ] = useState<Q | null>(null), [pick, setPick] = useState<string | null>(null);
    const [lv, setLv] = useState(1), [got, setGot] = useState<Word[]>([]), [combo, setCombo] = useState(0);
    const [line, setLine] = useState<{ who: string; t: string } | null>(null);
    const [card, setCard] = useState<string | null>(null), [up, setUp] = useState(0), [storm, setStorm] = useState(false), [down, setDown] = useState(false), [call, setCall] = useState(false);
    const router = useRouter(), [sm, setSm] = useState<{ w: string; id: string; kind: 'paper' | 'rock' | 'glass' | 'ice'; ok: () => void } | null>(null), [cut, setCut] = useState<{ src: string; name: string; sub: string; low?: boolean } | null>(null);
    /** 2026-12-25 本人「これをプレーして TOEIC の点数があがると確信をもたせないと なんでやってんだっけ？ってなる」: 答えるたびに、予想と幅が その場で動く。前は ライバルのあとに1回出るだけだった */
    const [est, setEst] = useState<{ t: number; lo: number; hi: number; need: number; d: number; k: number } | null>(null);
    const tick = () => { const m = measure(), need = m.thin ? Math.max(1, 15 - (m.words + m.exam)) : 0; setEst(p => ({ t: m.total, lo: m.totalLow, hi: m.totalHigh, need, d: p && !p.need && !need ? m.total - p.t : 0, k: Date.now() })); };
    const [film, setFilm] = useState<string | null>(null), [btn, setBtn] = useState<{ t: string; k: number } | null>(null), [grass, setGrass] = useState(false), [race, setRace] = useState<{ me: number; him: number; ms: number; k: number; why?: boolean } | null>(null);
    const [[bgi, bgo], setBg] = useState<[string, string]>(['', '']), [cart] = useState<'' | 'a' | 'b'>(''), [badge, setBadge] = useState(false), [tease, setTease] = useState(false), [land, setLand] = useState(false), [walk, setWalk] = useState(false), [head, setHead] = useState<[string, string, string] | null>(null), [wup, setWup] = useState(0);
    const [evo, setEvo] = useState<0 | 1 | 2>(0), [blank, setBlank] = useState(false), [fly, setFly] = useState<{ w: Word; k: number } | null>(null), [skip, setSkip] = useState(false);
    const [score, setScore] = useState<{ before: number | null; after: number; reading: number; heard?: [number, number]; ch: number; low: number; high: number; n: number } | null>(null), [shade, setShade] = useState<string[]>([]), [chap, setChap] = useState(1), [badgeN, setBadgeN] = useState(500);
    const base = useRef<number | null>(null), evoPair = useRef<[string, string] | null>(null), ch2 = useRef(false), landGo = useRef<(() => void) | null>(null), headGo = useRef<(() => void) | null>(null);
    const [hide, setHide] = useState<string[]>([]), [took, setTook] = useState(-1);
    const root = useRef<HTMLDivElement | null>(null), alive = useRef(true), words = useRef<Word[]>([]), used = useRef(new Set<string>()), again = useRef<Word[]>([]);
    const answer = useRef<((c: string) => void) | null>(null), called = useRef<(() => void) | null>(null), auto = useRef(false), gotRef = useRef<Word[]>([]), missed = useRef<string[]>([]), skill = useRef(0), waitFor = useRef<((v: number) => void) | null>(null), filmEnd = useRef<(() => void) | null>(null), t0 = useRef(0), tune = useRef('r-open');
    const $ = (s: string) => root.current?.querySelector(s) || null;
    const wait = (ms: number) => new Promise<void>((ok, no) => window.setTimeout(() => alive.current ? ok() : no(new Error('left')), ms));
    const music = (n: string) => { tune.current = n; if (!muted()) setTune(n); };
    /** 背景は 前の絵を下に残して重ねる(黒をはさまない) */
    const setBgi = (s: string) => setBg(b => b[0] === s ? b : [s, b[0]]);
    /** 幕は ぱっと消さない。0.2秒で薄くしてから外す(その分 前の待ちを短くしてある) */
    const [bye, setBye] = useState<string[]>([]), [filmOut, setFilmOut] = useState<string | null>(null), byeOf = (k: string) => bye.includes(k) ? '' : undefined;
    const fade = async (k: string, off: () => void) => { setBye(b => [...b, k]); await wait(200); off(); setBye(b => b.filter(x => x !== k)); };
    /** はずれ: 音・ゆれ・赤いふち・待ちを どの問題でも同じに */
    const wrong = async () => { snd('weak', 0, { vol: .5 }); shake(root.current, 1); rim('rgba(220,38,38,.6)', 360); await wait(1050); };

    useEffect(() => {
        alive.current = true; fc('f_open'); ch2.current = /[?&]ch2\b/.test(window.location.search); try { setHas(!!localStorage.getItem(KEY)); } catch { /* 無い */ } setRail(readRail());
        fetch('/quest/words.json').then(r => r.json()).then((d: { words: Word[] }) => { words.current = d.words; }).catch(() => { /* 押したあとに待つ */ });
        const on = () => { sndWarm(['ok', 'summon', 'chime', 'weak', 'shatter', 'pop']); sndWarm(); if (!muted()) setTune(tune.current); };
        window.addEventListener('pointerdown', on); window.addEventListener('keydown', on);
        const air = window.setInterval(() => { if (!root.current?.querySelector('[data-film-id], [data-rush-land], [data-rush-card], [data-rush-cut]')) ambient('leaf'); }, 420);
        return () => { alive.current = false; window.removeEventListener('pointerdown', on); window.removeEventListener('keydown', on); setTune(null); window.clearInterval(air); };
    }, []);
    // 絵は 使う前に読んでおく(登場の瞬間に 空の箱が見えないように)
    useEffect(() => { if (ph === 'pick') { warm('/duel/rail/p_fire.webp?v=2', '/duel/rail/p_water.webp', '/duel/rail/p_grass.webp', sceneOf('m010')); } if (kind) { warm(sceneOf('m010'), sceneOf('m013'), sceneOf('m016'), '/duel/rail/storm.webp', '/duel/story/o2.webp', '/duel/rail/page.webp'); }
        (ph === 'pick' ? ['m010', 'm013', 'm016', BOSS] : kind ? [LEAD[kind].b] : []).forEach(k => { const i = new Image(); i.src = img(k); }); if (kind) { const i = new Image(); i.src = `/duel/first/cut-${LEAD[kind].b}.webp?v=2`; } }, [ph, kind]);

    const bandNow = () => BANDS[Math.min(4, Math.max(0, Math.floor(skill.current)))];
    const asked = useRef(0), missAt = useRef<Record<string, number>>({}), redo = useRef(new Set<string>());
    /** つぎの言葉。いまの力(skill)の帯から。外した言葉は 2語あけて戻ってくる */
    const draw = (back: boolean): Word => {
        // 外した言葉は すぐには戻さない。ほかの言葉を2つ はさんでから(2026-12-23 本人「なんで間違っても同じのが出てくるの」)
        asked.current++; const at = back ? again.current.findIndex(y => asked.current - (missAt.current[y.i] || 0) > 2) : -1; if (at >= 0) { const k = again.current.splice(at, 1)[0]; redo.current.add(k.i); return k; }
        const all = words.current, bnd = bandNow(), ok = (y: Word) => !used.current.has(y.i) && y.w.length <= 14 && !y.w.includes(' ');
        const x = mix(all.filter(y => y.b === bnd && ok(y)))[0] || mix(all.filter(ok))[0] || mix(all)[0]; used.current.add(x.i); return x;
    };
    /** 1問。当てるまで 次の言葉を出しつづけ、当てた言葉を返す。ms = この時間を過ぎると 相手に取られる(早押し) */
    const ask = async (n: number, o: { ms?: number; late?: () => void; /** 時間切れのあと、ここで問いを打ち切るか(早押しで 相手が先に取り切った時) */ stop?: () => boolean } = {}): Promise<Word> => {
        for (let t = 0; ; t++) {
            const x = draw(n >= 3 || t > 0), same = words.current.filter(y => y.b === x.b && (!x.p || y.p === x.p)), w = farFrom(x, mix(same), 1)[0] as Word, a = short(x.j);
            setPick(null); setQ({ x, c: mix([a, short(w.j)]), n: n * 10 + t, a }); say(x.i); const at = performance.now();
            if (o.ms) setRace(r => r && { ...r, ms: o.ms!, k: r.k + 1, why: false });
            const c = auto.current ? a : await new Promise<string>(r => { answer.current = r; if (o.ms) window.setTimeout(() => { if (answer.current === r) { answer.current = null; r(''); } }, o.ms); }); answer.current = null; if (!alive.current) throw new Error('left');
            setPick(c || a); const sec = (performance.now() - at) / 1000; const re = redo.current.has(x.i); if (c && !auto.current && !re) { note(`q2-${x.i}`, x.b, c === a); tick(); }
            if (c === a) {
                if (!auto.current) { markStar(x.i, true, false); gotRef.current = [...gotRef.current, x]; setGot(gotRef.current); /* 2択は まぐれが半分ある。同じ帯で 2つ続けて当てて 1段上がる。戻ってきた言葉では上げない(前は 速く当てると1問で1段上がり、だれでも 900 に着いていた) */ if (!re) skill.current = Math.min(4, skill.current + (sec < 5 ? .5 : .25)); if (gotRef.current.length % 10 === 0) { setWup(1 + gotRef.current.length / 10); snd('level', 200, { vol: .5 }); window.setTimeout(() => setWup(0), 1500); } }
                setFly({ w: x, k: Date.now() }); snd('chime', 0, { vol: .55, rate: [1, 1.125, 1.25, 1.5, 1.667][n % 5] }); return x;
            }
            again.current.push(x); missAt.current[x.i] = asked.current;
            if (!c) { o.late?.(); await wait(900); if (o.stop?.()) return x; continue; }
            skill.current = Math.max(0, Math.floor(skill.current) - 1); fc('f_miss'); missed.current.push(x.i); setCombo(0); await wrong();
        }
    };
    /** さっき取り戻した言葉を、文の穴に入れる。外しても 正しい言葉が光って 次へ進む */
    const fill = async (x: Word, n: number, other: string) => {
        // 文の穴うめは 人の力に合わせて 形を変える(2026-12-23 本人「問題は常に その人のレベルに合わせて最適化。わからないから やりたくない、とならないように」)
        // 力が低い: 穴の意味を先に見せる / ふつう: 訳つき / 高い: 訳なし(答えたら出る)。外したら 1段やさしくして出し直す
        const h = holeOf(x)!; for (let t = 0; ; t++) { const lv = Math.floor(skill.current) - t; setPick(null); setQ({ x, c: mix([x.w, other]), n: 900 + n + t * 50, a: x.w, s: h.s, ja: h.ja, hint: lv < 2 ? short(x.j) : undefined, hideJa: lv >= 3 }); const c = auto.current ? x.w : await new Promise<string>(r => { answer.current = r; }); answer.current = null; if (!alive.current) throw new Error('left'); setPick(c); if (!auto.current && t === 0) note(`h2-${x.i}`, x.b, c === x.w); if (c === x.w) { if (!auto.current) markStar(x.i, true, false); say(x.i); snd('chime', 0, { rate: 1 + n * .06 }); return; } await wrong(); }
    };
    const show = (id: string) => new Promise<void>((ok, no) => { warm(...filmArts(id)); setLine(null); filmEnd.current = () => { filmEnd.current = null; setFilmOut(id); setFilm(null); window.setTimeout(() => setFilmOut(o => o === id ? null : o), 380); if (alive.current) ok(); else no(new Error('left')); }; setFilm(id); });
    /** とどめ: 長押しで溜めて、画面いっぱいの壁を破る(quest/Smash.tsx)。5秒 手が止まっていても 勝手に進む */
    const smash = async (w: string, id: string, kind: 'paper' | 'rock' | 'glass' | 'ice') => { setQ(null); setCombo(0); await new Promise<void>(ok => setSm({ w, id, kind, ok })); setSm(null); if (!alive.current) throw new Error('left'); };
    /** とどめのあと。山場は 壁を破った1回だけ。ここは余韻(大技を もう1度 撃たない) */
    const after = async (id: string, e: ReturnType<typeof fxEl>) => { await wait(120); const f = $(`[data-foe="${id}"]`); setFoes(a => a.map(x => ({ ...x, hp: 0 }))); if (f) burst(f, e, 2); await wait(650); vanish(f, 'light'); setFoes([]); await wait(350); };
    /** 押す所を1つだけ出して待つ */
    /** 章の題(2026-12-23 通しで読んで: いま どこの 何の話かが 画面に出ていなかった)。2.4秒、押せば すぐ先へ */
    const chapter = async (no: string, t: string, sub: string) => { setHead([no, t, sub]); snd('whoosh-l', 0, { vol: .4 }); snd('stomp', 620, { vol: .5 }); await (auto.current ? wait(500) : Promise.race([wait(2600), new Promise<void>(r => { headGo.current = r; })])); headGo.current = null; setHead(null); await wait(160); };
    const press = async (t: string) => { setBtn({ t, k: Date.now() }); const v = auto.current ? (await wait(700), 0) : await new Promise<number>(r => { waitFor.current = r; }); waitFor.current = null; setBtn(null); if (!alive.current) throw new Error('left'); return v; };
    const level = async (n: number) => { setLv(n); setUp(n); if (n >= 6) snd('level', 220, { vol: tune.current === 'victory' ? .4 : .7 });   /* 勝ちの曲の上では 小さく */ levelFx($('[data-ally="0"]')); await wait(900); setUp(0); };
    /** なかまになる: 絵を画面いっぱいに見せて、列に入る */
    const join = async (id: string) => {
        const f = $(`[data-foe="${id}"]`); if (f) burst(f, el(id), 2); setFoes(a => a.filter(x => x.id !== id)); await wait(180);   // 消える音(vanish)は 負けに聞こえるので鳴らさない
        setCard(id); snd('summon', 0, { vol: .5 }); snd('chime', 210, { vol: .5 }); /* 現れた所で1つ、名前の所で1つ */ rim(HUE[M[id].type] || GOLD, 700); window.setTimeout(() => { const c = $('[data-card-img]'); if (c) burst(c, el(id), 3); }, 120);
        await wait(sceneOf(id) ? 1550 : 950); await fade('card', () => setCard(null)); setAllies(a => [...a, id]); await wait(90); const me = root.current?.querySelector(`[data-mon="${id}"]`) || null; if (me) burst(me, el(id), 2);
    };
    /** 列の全員で撃つ。先頭の一撃に その英語が出る */
    const volley = (foe: string, w: Word, team: string[], kill: boolean) => {
        const to = $(`[data-foe="${foe}"]`); let t = 0;
        team.slice(1).forEach((id, i) => window.setTimeout(() => { if (alive.current) cast('rush', root.current?.querySelector(`[data-mon="${id}"]`) || null, to, el(id), { mon: id, root: root.current, power: 1 }); }, 60 + i * 110));
        t = cast('type', $('[data-ally="0"]'), to, el(team[0]), { mon: team[0], tier: 1, power: kill ? 3 : 2, text: w.w.toUpperCase(), crit: kill, root: root.current });
        return Math.max(t, 60 + team.length * 110) + 260;
    };
    const rush = async (e: El): Promise<string[]> => {
        const L = LEAD[e]; let team = [L.a];
        const meet = async (ids: string[]) => { const t = encounter(el(ids[0])); await wait(Math.min(620, t || 400)); setFoes(ids.map(id => ({ id, key: id, hp: 1, max: 1 }))); snd('stomp', 130); await wait(420); };
        const beat = async (id: string, n: number) => {
            const x = await ask(n); fc(`f_hit${n + 1}`); setLine(null); await wait(volley(id, x, team, true)); setQ(null); await join(id); team = [...team, id];
        };
        if (!auto.current) { const p = `/duel/rail/p_${e}.webp${e === 'fire' ? '?v=2' : ''}`; setCut({ src: p, name: nameOf(L.a), sub: `${L.kind}の相棒`, low: true }); snd('shatter', 60, { vol: .8 }); snd(`${fxEl(L.kind)}-cast`, 200); rim(L.c, 900); window.setTimeout(() => { if (alive.current) { shake(root.current, 2); burst({ x: innerWidth / 2, y: innerHeight * .4 }, fxEl(L.kind), 3); } }, 300); await wait(1700); await fade('cut', () => setCut(null)); }
        setAllies(team); setLine({ who: L.a, t: L.hi }); await wait(700);
        await meet(['m010']); await beat('m010', 0); await level(2);
        await meet(['m013', 'm016']); setLine({ who: 'm010', t: 'つぎ、2体いっぺんに 来た！' });
        await beat('m013', 1); await level(3); await beat('m016', 2); await level(4); fc('f_team');
        // 空から紙
        setLine(null); await wait(260); setStorm(true); setBgi('/duel/rail/storm.webp'); music('battle-5'); /* 音は1つずつ: 風 → 地鳴り → 降りた所で足音 → 名前で鳴き声 */ snd('wind', 0, { vol: .6 }); snd('rumble', 340, { vol: .7 }); window.setTimeout(() => shake(root.current, 1), 340); await wait(900); setCut({ src: '/duel/story/o2.webp', name: nameOf(BOSS), sub: '言葉を食う竜' }); snd('stomp', 920); window.setTimeout(() => shake(root.current, 3), 920); snd('dark-cast', 1240, { vol: .8 }); await wait(2500); await fade('cut', () => setCut(null));
        setFoes([{ id: BOSS, key: BOSS, hp: RUSH, max: RUSH }]); await wait(60); const g = grandEntry($(`[data-foe="${BOSS}"]`), 'dark', root.current); await wait(Math.max(1200, Math.min(2200, g || 0)));
        setLine({ who: 'm013', t: 'あいつだ。言葉を ぜんぶ 食ったやつ。' }); await wait(1700); setLine(null);
        const hit = cast('big', $(`[data-foe="${BOSS}"]`), $('[data-ally="0"]'), 'dark', { mon: BOSS, name: nameOf(BOSS), img: img(BOSS), power: 3, hurt: true, root: root.current }); await wait(hit + 120); setDown(true); snd('shatter'); shake(root.current, 3); await wait(1100);
        setLine({ who: L.a, t: L.down }); await wait(500); setCall(true); fc('f_down');
        if (!auto.current) await new Promise<void>(r => { called.current = r; }); called.current = null; if (!alive.current) throw new Error('left');
        setCall(false); setLine(null); fc('f_call'); setEvo(1); await wait(90); evolveFx($('[data-evo-img]'), fxEl(L.kind)); await wait(1660); setEvo(2); setLv(5); team = [L.b, ...team.slice(1)]; setAllies(team); setDown(false); snd('stomp', 320); window.setTimeout(() => shake(root.current, 2), 320); /* 名前が はまる所で1つ。進化の音は evolveFx が鳴らしている */ fc('f_evo'); await wait(2100); await fade('evo', () => setEvo(0));
        music('battle-7'); setLine({ who: L.b, t: L.back }); await wait(1300); setLine(null);
        // 8連打。撃つのを待たずに 次の言葉が来る
        for (let n = 0; n < RUSH; n++) {
            const x = await ask(3 + n); setCombo(k => k + 1);
            const left = RUSH - n - 1; if (left > 0) { setFoes(a => a.map(f => ({ ...f, hp: left }))); volley(BOSS, x, team, false); await wait(430); }
            else { setLine(null); await wait(260); await smash(x.w, BOSS, 'paper'); await after(BOSS, fxEl(L.kind)); }
        }
        setCombo(0); setStorm(false); setBgi('/study-monster/battle.webp'); music('victory'); fc('f_win'); confetti('light', 90); await wait(700); await level(6);
        setBlank(true); snd('spirit-cast', 0, { vol: .7 }); await wait(3400); await fade('blank', () => setBlank(false));
        return team;
    };
    /** 早押し: トワキより先に4つ取る。追いつかれても 3つまで。最後は かならず こっちが取れる */
    const kai = async (team: string[], o = { bg: '/duel/arena/502.webp', pre: 'rail_kai', post: 'rail_kai_win', lv: 7, grey: false }) => {
        setBgi(o.bg); warm('/duel/rail/vs.webp'); await show(o.pre); music('battle-6'); setCut({ src: '/duel/rail/vs.webp', name: 'トワキ', sub: '先に4つ 取ったほうが勝ち', low: true }); snd('cutin'); snd('fire-cast', 320, { vol: .7 }); snd('stomp', 1080); window.setTimeout(() => { if (alive.current) shake(root.current, 2); }, 1080); await wait(1900); await fade('cut', () => setCut(null)); setFoes([{ id: 'k001', key: 'kohaku', hp: 4, max: 4, grey: o.grey }]); snd('stomp', 130); await wait(300); let me = 0, him = 0, re = false; setRace({ me, him, ms: 0, k: 0 });
        while (me < 4) {
            const x = await ask(20 + me, { stop: () => him >= 4, ms: him >= 3 && re ? undefined : (re ? 2000 : 0) + (me + him === 0 ? 2500 : 0) + 5200 + (skill.current < 2 ? 2600 : skill.current < 3 ? 1300 : 0) + him * 1500, late: () => { him++; snd('slash'); setRace(r => r && { ...r, him, ms: 0, why: true }); setLine({ who: 'kai', t: him >= 4 ? '4つ。おれの勝ちだ。' : him === 3 ? 'あと1つで おれの勝ちだ！' : 'もらい！' }); cast('rush', $('[data-foe="k001"]'), $('[data-ally="0"]'), 'fire', { mon: 'k001', hurt: true, root: root.current }); window.setTimeout(() => setLine(null), 900); } });
            // 2026-12-25 本人「絶対負けないの？(笑)」: 1回めは 本当に負ける。負けたら その場で もう1回(2回めは 前と同じで、相手は3つで止まる)
            if (him >= 4) { fc('f_kai_lose'); setQ(null); setDown(true); snd('shatter', 0, { vol: .5 }); await wait(900); setLine({ who: 'kai', t: '……もう1回 やるか。' }); await press('もう1回'); setDown(false); setLine(null); me = 0; him = 0; re = true; setRace({ me, him, ms: 0, k: 0 }); snd('ok'); await wait(300); continue; }
            me++; setRace(r => r && { ...r, me, ms: 0, why: false }); const t = volley('k001', x, team, me === 4); if (me < 4) { await wait(620); } else { setQ(null); await wait(t); }
        }
        setFoes(a => a.map(f => ({ ...f, hp: 0 }))); vanish($('[data-foe="k001"]'), 'fire'); await wait(350); setFoes([]); setRace(null); music('victory'); await level(o.lv); await show(o.post);
    };
    /** 草むらが3つ。さわった草から出てくる */
    const bush = async (team: string[]) => {
        setBgi('/study-monster/battle.webp'); music('battle'); warm(...['m019', 'm022', 'm118'].map(sceneOf)); const pool = mix(['m019', 'm022', 'm118'].filter(x => !team.includes(x))); setHide(pool); setTook(-1); setGrass(true); snd('grass-cast', 0, { vol: .5 }); snd('grass-cast', 900, { vol: .35 }); setLine({ who: team[1], t: 'なにか いる。どの子にする？' }); const n = auto.current ? (await wait(900), 1) : await new Promise<number>(r => { waitFor.current = r; }); waitFor.current = null; if (!alive.current) throw new Error('left');
        setLine(null); setTook(n); snd('grass-hit'); shake(root.current, 1); burst({ x: innerWidth * (.2 + .3 * n), y: innerHeight * .36 }, 'grass', 4); await wait(520); setGrass(false); const id = pool[n % pool.length]; await wait(Math.min(620, encounter(el(id)) || 400)); setFoes([{ id, key: id, hp: 2, max: 2 }]); snd('stomp', 130); await wait(420);
        let x = await ask(30); setFoes(a => a.map(f => ({ ...f, hp: 1 }))); volley(id, x, team, false); await wait(620); x = await ask(31); await wait(volley(id, x, team, true)); setQ(null); await join(id); return [...team, id];
    };
    const cartUp = async (team: string[]) => {
        setBgi('/duel/arena/505.webp'); music('home'); await show('rail_cart'); warm('/duel/rail/cart-b.webp'); setBgi('/duel/rail/cart-a.webp'); await wait(700); const r = words.current.find(w => w.w === 'repair');
        if (r) { for (; ;) { setPick(null); setQ({ x: r, c: mix(['repair', 'retire']), n: 1000, a: 'repair', head: '車輪を なおす' }); const c = auto.current ? 'repair' : await new Promise<string>(z => { answer.current = z; }); answer.current = null; if (!alive.current) throw new Error('left'); setPick(c); if (c === 'repair') break; await wrong(); }
            say(r.i); if (!auto.current && !gotRef.current.some(g => g.i === r.i)) { markStar(r.i, true, false); gotRef.current = [...gotRef.current, r]; setGot(gotRef.current); setFly({ w: r, k: Date.now() }); } }
        setQ(null); snd('charge', 0, { vol: .4 }); burst({ x: innerWidth * .4, y: innerHeight * .36 }, 'light', 3, 'REPAIR'); await wait(520); setBgi('/duel/rail/cart-b.webp'); rim('#FFE9A0', 700); /* 車輪が はまる音 → 直った音 */ snd('hit-1', 0, { vol: .45 }); snd('ok', 180, { vol: .6 }); shake(root.current, 1); await wait(2100); await show('rail_cart_ok'); return team;
    };
    const gym = async (team: string[], e: El, o = { bg: '/duel/arena/504.webp', pre: 'rail_gym', G: 'm021', lv: 8, badge: 500, post: '', fx: 'grass' as Parameters<typeof grandEntry>[1] }) => {
        setBgi(o.bg); music('battle-3'); await show(o.pre); const G = o.G;
        const own = mix(gotRef.current.filter(holeOf)), rest = mix(words.current.filter(w => w.b === bandNow() && !w.w.includes(' ') && holeOf(w))), list = [...own, ...rest].slice(0, 4);
        setFoes([{ id: G, key: G, hp: 5, max: 5 }]); await wait(60); const t = grandEntry($(`[data-foe="${G}"]`), o.fx, root.current); await wait(Math.max(900, Math.min(1800, t || 0)));
        for (let n = 0; n < list.length; n++) { const x = list[n], o = [...own, ...rest].filter(y => y.i !== x.i && y.w !== x.w); await fill(x, n, (o.find(y => y.p === x.p) || o[0]).w); setFoes(a => a.map(f => ({ ...f, hp: 4 - n }))); setCombo(n + 1); volley(G, x, team, false); await wait(1250); }
        const x = list[list.length - 1]; await smash(x.w, G, 'glass'); await after(G, fxEl(LEAD[e].kind)); music('victory'); confetti('light', 90);
        await level(o.lv); setBadgeN(o.badge); setBadge(true); /* バッジが はまる所で足音、名前の所で1つ */ snd('whoosh-l', 0, { vol: .6 }); snd('stomp', 540); snd('super', 910, { vol: .6 }); await wait(540); burst({ x: innerWidth / 2, y: innerHeight * .4 }, 'light', 4); await wait(2180); await fade('badge', () => setBadge(false));
        if (o.badge === 500) { setTease(true); snd('rumble', 0, { vol: .6 }); await wait(2100); await fade('tease', () => setTease(false)); } else if (o.post) { music('home'); await show(o.post); }
    };
    /** 名前を呼ぶたびに、名前の字が消えていく */
    const steal = async () => {
        warm('/duel/rail/whale.webp'); setBgi('/duel/arena/506.webp'); music('r-steal'); await show('rail_steal'); setBgi('/duel/story/o4.webp'); setDown(true);
        for (const [t, l] of [['「コハク！」', '……返事をしない。'], ['「コハ　！」', '……あれ。'], ['「　　　！」', '']] as const) { if (!l) music(''); await press(t); await wait(520); snd('vanish', 0, l ? (t.includes('ク') ? { vol: .8 } : { vol: .5, rate: .85 }) : { vol: .3, rate: .7 }); if (l) { setLine({ who: 'kai', t: l }); await wait(1100); setLine(null); } }
        rim('#fff', 900); await wait(700); setDown(false); await show('rail_vow');
    };
    /* ---- 第二章 港町(2026-12-23 本人「一本道で」「奥の話を 最初の方に」「点数が上がっていく演出」)。昼は言葉を取り戻す、夜は その言葉が覚えている ホサクとシオンの昔、章の終わりに判定。第2部(声の国)は ここに混ぜない(本人「2部とまぜちゃだめ」) ---- */
    /** 波の下の影が3つ。さわった影が出てくる */
    const shadows = async (team: string[]) => {
        setBgi('/quest/bg600.webp'); music('battle'); const pool = mix(['m025', 'm064', 'm066', 'm072', 'm120'].filter(x => !team.includes(x))).slice(0, 3); warm(...pool.map(img));
        setShade(pool); snd('splash', 0, { vol: .5 }); setLine({ who: team[1], t: '波の下に、影が3つ。どれにする？' }); const n = auto.current ? (await wait(900), 1) : await new Promise<number>(r => { waitFor.current = r; }); waitFor.current = null; if (!alive.current) throw new Error('left');
        setLine(null); setShade([]); snd('water-hit'); const id = pool[n % pool.length]; burst({ x: innerWidth * (.2 + .3 * n), y: innerHeight * .4 }, 'water', 3); await wait(Math.min(620, encounter(el(id)) || 400)); setFoes([{ id, key: id, hp: 2, max: 2 }]); snd('stomp', 130); await wait(420);
        let x = await ask(40); setFoes(a => a.map(f => ({ ...f, hp: 1 }))); volley(id, x, team, false); await wait(620); x = await ask(41); await wait(volley(id, x, team, true)); setQ(null); await join(id); return [...team, id];
    };
    /** 白い船。4つ当てて、最後は deliver の紙を破る。港に灯がともると、相棒が 最後の姿になる */
    const ship = async (team: string[], e: El) => {
        const D = 'm063', L = LEAD[e]; setBgi('/quest/bg600.webp'); music('r-steal'); await show('dan_600'); music('battle-5'); setFoes([{ id: D, key: D, hp: 5, max: 5 }]); await wait(60); const g = grandEntry($(`[data-foe="${D}"]`), 'dark', root.current); await wait(Math.max(900, Math.min(1600, g || 0)));
        for (let n = 0; n < 4; n++) { const x = await ask(50 + n); setCombo(k => k + 1); setFoes(a => a.map(f => ({ ...f, hp: 4 - n }))); volley(D, x, team, false); await wait(430); }
        setCombo(0); const r = words.current.find(w => w.w === 'deliver');
        if (r) { for (; ;) { setPick(null); setQ({ x: r, c: mix(['deliver', 'delay']), n: 1001, a: 'deliver', head: '「届ける」は どっち' }); const c = auto.current ? 'deliver' : await new Promise<string>(z => { answer.current = z; }); answer.current = null; if (!alive.current) throw new Error('left'); setPick(c); if (c === 'deliver') break; await wrong(); }
            say(r.i); if (!auto.current && !gotRef.current.some(g2 => g2.i === r.i)) { markStar(r.i, true, false); gotRef.current = [...gotRef.current, r]; setGot(gotRef.current); setFly({ w: r, k: Date.now() }); } }
        await wait(300); await smash('deliver', D, 'paper'); await after(D, fxEl(L.kind)); music('victory'); await level(10);
        music('home'); await show('dan_600_win');
        const to = LAST[e]; if (team[0] !== to) { evoPair.current = [team[0], to]; warm(img(to)); snd('charge'); setEvo(1); await wait(90); evolveFx($('[data-evo-img]'), fxEl(L.kind)); await wait(1660); setEvo(2); team = [to, ...team.slice(1)]; setAllies(team); confetti(fxEl(L.kind), 70); await wait(2200); await fade('evo', () => setEvo(0)); evoPair.current = null; }
        return team;
    };
    /** 章の判定。英語をとばした人と、材料が足りない人には出さない */
    const judge = async (ch: number) => {
        if (auto.current) return false; const m = measure(); if (m.thin) return false;
        setQ(null); setLine(null); setScore({ before: base.current, after: m.total, reading: m.reading, ch, low: m.totalLow, high: m.totalHigh, n: m.n }); snd('whoosh-l', 0, { vol: .5 }); snd('stomp', 640, { vol: .6 }); await new Promise<number>(r => { waitFor.current = r; }); waitFor.current = null; if (!alive.current) throw new Error('left'); setScore(null); base.current = m.total; fc(`f_score_${Math.round(m.total / 50) * 50}`); return true;
    };
    /** 港の章が終わった記録。森の終わりで作った記録(land 600)の人だけ 時計塔へ進める */
    const finish2 = (e: El, team: string[]) => {
        try {
            const s = JSON.parse(localStorage.getItem(KEY) || 'null');
            if (s && s.land === 600 && !(s.badges || []).includes(600)) {
                const ok = [...new Set([...(s.ok || []), ...gotRef.current.map(x => x.i)])], party = [...new Set([...(s.party || []).map((k: string) => k === LEAD[e].b ? team[0] : k), ...team])], mxp = { ...(s.mxp || {}) };
                mxp[team[0]] = Math.max(mxp[team[0]] || 0, mxp[LEAD[e].b] || 0, xpAt(10)); team.forEach(k => { if (!mxp[k]) mxp[k] = xpAt(6); });
                localStorage.setItem(KEY, JSON.stringify({ ...s, ok, party, mxp, land: 700, badges: [...(s.badges || []), 600], beat: [...new Set([...(s.beat || []), 'rival600', 'dan600', 'gym600'])], wlv: 1 + Math.floor(ok.length / 10),
                    seen: [...new Set([...(s.seen || []), 'arrive_600', 'v600', 'rival_600', 'rival_600_win', 'dan_600', 'dan_600_win', 'gym_600_pre', 'gym_600_win', 'maku_600', 'depart_600', 'yoru_600', 'tegami_600'])] }));
            }
            localStorage.removeItem(RAIL);
        } catch { /* 書けなくても 旅の側で続けられる */ }
    };
    const run = async (e: El, from: Rail | null) => {
        while (!words.current.length) await wait(120);
        { const m0 = measure(); base.current = m0.thin ? null : m0.total; }
        let team = from?.team || [LEAD[e].a], step = from?.step || 0; if (from) { setAllies(team); setLv(from.lv); skill.current = from.skill; used.current = new Set(from.seen); missed.current = from.miss; gotRef.current = words.current.filter(w => from.got.includes(w.i)); setGot(gotRef.current); }
        const keep = (l: number) => { step++; fc(`f_act_${step}`); try { localStorage.setItem(RAIL, JSON.stringify({ step, el: e, team, lv: l, got: gotRef.current.map(x => x.i), miss: missed.current, skill: skill.current, seen: [...used.current] } satisfies Rail)); } catch { /* 書けなくても続く */ } };
        if (step === 0) { team = await rush(e); keep(6); }
        if (step === 1) { setBgi('/duel/arena/502.webp'); music('home'); await chapter('第一章', 'はじまりの森', '消えた言葉を、取り戻しに行く'); await show('rail_haru'); await press('取り戻しに行く'); snd('ok'); keep(6); }
        // ライバルに勝った所で、最初の TOEIC 予想を出す(ここで15語をこえる。前は 第一章の終わりまで出ず、開いてから 6分半かかっていた 2026-12-24)
        let first = false;
        if (step === 2) { await kai(team); first = await judge(1); keep(7); }
        if (step === 3) { team = await bush(team); if (!first) await judge(1); keep(7); }
        if (step === 4) { team = await cartUp(team); keep(7); }
        if (step === 5) { await gym(team, e); await judge(1); keep(8); }
        if (step === 6) { setBgi('/duel/arena/506.webp'); music('home'); await chapter('その夜', '焚き火', 'トワキが、初めて話したこと'); await show('rail_takibi'); await steal(); music('home'); await show('yoru_500'); await show('maku_500'); keep(8); }
        if (step === 7) {
            router.prefetch('/word-duel/quest?back');
            if (!ch2.current) { finish(e, team, true); setAllies([]); setWalk(true); snd('whoosh-l', 0, { vol: .5 }); snd('stomp', 890, { vol: .6 }); fc(`f_sec_${Math.min(900, Math.round((Date.now() - t0.current) / 60000) * 60)}`); setPh('end'); return; }
            music('r-sea'); await show('depart_500'); finish(e, team); setAllies([]); setLand(true); snd('intro'); snd('rumble', 900); fc(`f_sec_${Math.min(900, Math.round((Date.now() - t0.current) / 60000) * 60)}`);
            if (!ch2.current) { setPh('end'); return; }
            keep(8); await new Promise<void>(r => { landGo.current = r; }); landGo.current = null; if (!alive.current) throw new Error('left'); setLand(false); fc('f_ch2');
        }
        // 第二章
        setChap(2); setAllies(team); setLv(l => Math.max(l, 8));
        if (step === 8) { setBgi('/quest/bg600.webp'); music('home'); await show('arrive_600'); team = await shadows(team); keep(8); }
        if (step === 9) { await kai(team, { bg: '/quest/bg600.webp', pre: 'rival_600', post: 'rival_600_win', lv: 9, grey: true }); keep(9); }
        if (step === 10) { team = await ship(team, e); keep(10); }
        if (step === 11) { await gym(team, e, { bg: '/quest/bg600.webp', pre: 'gym_600_pre', G: 'm027', lv: 11, badge: 600, post: 'gym_600_win', fx: 'water' }); await show('maku_600'); keep(11); }
        if (step === 12) { music('home'); await show('yoru_600'); await level(12); await judge(2); keep(12); }
        music('home'); await show('tegami_600'); music('r-sea'); await show('depart_600'); finish2(e, team); setAllies([]); setLand(true); snd('intro'); snd('rumble', 900); fc('f_ch2_end'); setPh('end');
    };
    /** 旅の記録。トワキが竜のあとで言った所まで 済んだことにして、港町から始める。Lv は 次の1勝で最後の進化に届く手前 */
    /** tut = 森を 自分で歩く練習から始める(2026-12-23 本人「1部の森はやっぱマップを使って、チュートリアルみたいに」「ポケモンを自分で捕まえて入れ替えとかするのが だいご味」)。森に降りて、1体つかまえ、先頭を入れかえ、道しるべから港へ。旅立ちの話(depart_500)は その出口で流れる */
    const finish = (e: El, team: string[], tut = false) => {
        const ok = gotRef.current.map(x => x.i), seen = ['intro', 'pick', 'first_field', 'field_intro', 'after_judge', 'v500', 'first_500', 'kai_500', 'gate_500', 'gym_500_pre', 'gym_500_win', 'maku_500', 'exam_intro', ...(tut ? [] : ['depart_500'])];
        try {
            if (!localStorage.getItem(KEY)) {
                if (ch2.current) localStorage.setItem(RAIL, '{}');
                localStorage.setItem(KEY, JSON.stringify({ el: e, start: 500, ok, miss: missed.current.filter(x => !ok.includes(x)), at: Date.now(), party: team, land: tut ? 500 : 600, ...(tut ? { tut: 1, tutN: team.length } : {}), badges: [500], seen, beat: ['gym500', 'dan500'], caughtAt: Date.now(), mxp: { [team[0]]: xpAt(9) - 24, ...Object.fromEntries(team.slice(1).map(k => [k, xpAt(5)])) }, wlv: 1 + Math.floor(ok.length / 10), wb: bandNow(), day: 0, full: true }));
                const had = !!localStorage.getItem(BAG_KEY), g = loadBag(); if (!had || !g.spells?.includes('cart')) saveBag({ ...g, spells: [...(g.spells || []), 'cart'] });
            }
            localStorage.removeItem(RAIL);
        } catch { /* 書けなくても 旅の側で作り直せる */ }
    };
    const choose = (e: El) => { if (kind) return; t0.current = Date.now(); setKind(e); setPh('play'); snd('summon'); rim(LEAD[e].c, 600); music('battle'); fc(`f_pick_${e}`); run(e, null).catch(() => { /* 途中で離れた */ }); };
    const resume = () => { if (!rail) return; t0.current = Date.now(); setKind(rail.el); setPh('play'); snd('ok'); fc('f_resume'); run(rail.el, rail).catch(() => { /* 途中で離れた */ }); };
    const tap = useCallback((c: string) => { const f = answer.current; answer.current = null; f?.(c); }, []);
    useEffect(() => {   // PC: ← → か 1 2 で答える
        const k = (ev: KeyboardEvent) => { if (!q || pick) return; const i = ev.key === 'ArrowLeft' || ev.key === '1' ? 0 : ev.key === 'ArrowRight' || ev.key === '2' ? 1 : -1; if (i >= 0) { ev.preventDefault(); tap(q.c[i]); } };
        window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
    }, [q, pick, tap]);
    const L = kind ? LEAD[kind] : null;

    return (
        <div ref={root} data-rush={ph} data-fx-root className={yoko ? 'yoko' : undefined} style={{ position: 'fixed', inset: 0, overflow: 'hidden', background: '#07050C', color: '#FFF8E2', fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif', userSelect: 'none' }}>
            <style>{CSS}</style>
            {ph !== 'tale' && bgi && <div className="r-bg" style={{ backgroundImage: bgo ? `url(${bgo})` : undefined, backgroundPosition: bgAt(bgo), filter: 'none' }} />}
            <div key={ph === 'tale' ? 'tale' : bgi} className="r-bg" style={{ backgroundImage: ph === 'tale' ? 'url(/duel/story/o1.webp?v=2)' : bgi ? `url(${bgi})` : undefined, backgroundPosition: ph === 'tale' ? '50% 82%' : bgAt(bgi), animation: bgi ? 'r-fade .3s both' : undefined, filter: 'none' }} />
            {/* 題の画面は 紙が舞う動画(絵と同じ構図。絵が先に出て、読みこめたら 動きだす) */}
            {ph === 'tale' && oldTitle && <video data-rush-movie src="/duel/story/v/o1-loop.mp4" muted playsInline autoPlay loop preload="auto" onCanPlay={ev => { ev.currentTarget.style.opacity = '1'; }} style={{ position: 'absolute', left: '-3%', top: '-3%', width: '106%', height: '106%', objectFit: 'cover', objectPosition: '50% 82%', opacity: 0, transition: 'opacity .8s' }} />}
            {storm && <div aria-hidden className="r-bolt" />}
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(7,5,12,.35), transparent 22%, transparent 52%, rgba(7,5,12,.82) 84%, #07050C)' }} />
            {ph === 'tale' && oldTitle && <Papers />}
            {storm && ph !== 'tale' && <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>{Array.from({ length: 22 }, (_, i) => <i key={i} className="r-paper" style={{ left: `${(i * 37) % 100}%`, width: 12 + (i * 7) % 20, animationDuration: `${3 + (i * 13) % 5}s`, animationDelay: `${-((i * 17) % 60) / 10}s` }} />)}</div>}

            {/* 最初の画面(2026-12-24 作り直し): 絵4枚の予告で 物語・遊び方・TOEIC に効く理由を見せる。絵を押すと次の1枚、金のボタンで始める。前の1枚絵の題は ?title=1 で見られる */}
            {ph === 'tale' && !oldTitle && (
                <div data-rush-tale2 style={{ position: 'absolute', inset: 0, color: '#FFF8E2' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {TRAIL.map((t, i) => (t.mv ? (beat === i && <video key={t.src} src={t.mv} poster={t.src} muted playsInline autoPlay loop preload="auto" className="r-tr on" style={{ objectPosition: t.at }} />) : <img key={t.src} src={t.src} alt="" className={`r-tr${beat === i ? ' on' : ''}`} style={{ objectPosition: t.at }} />))}
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(7,5,12,.28), rgba(7,5,12,0) 22%, rgba(7,5,12,.1) 46%, rgba(7,5,12,.88) 74%, #07050C)' }} />
                    <button data-rush-next aria-label="次の絵" onClick={() => { snd('tick', 0, { vol: .3 }); held.current = true; setBeat(n => (n + 1) % TRAIL.length); }} style={{ position: 'absolute', inset: 0, border: 0, padding: 0, background: 'none', cursor: 'pointer' }} />
                    <div style={{ position: 'absolute', left: 0, right: 0, top: 'calc(env(safe-area-inset-top) + 16px)', textAlign: 'center', fontFamily: serif, fontSize: 12, letterSpacing: 5, fontWeight: 900, color: '#FFE9A0', textShadow: '0 2px 10px #000', pointerEvents: 'none' }}>WORD MONSTERS</div>
                    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 'calc(env(safe-area-inset-bottom) + 14px)', padding: '0 20px', textAlign: 'center', pointerEvents: 'none' }}>
                        <div key={beat} data-rush-cap style={{ maxWidth: 520, margin: '0 auto', minHeight: '3.5em', fontFamily: serif, fontWeight: 900, fontSize: 'min(5.5vw, 30px)', lineHeight: 1.6, textShadow: '0 3px 18px #000, 0 0 4px #000', animation: 'r-up .7s both' }}>{TRAIL[beat].t.map((s, k) => <span key={s} style={{ display: 'block', color: k ? '#FFE9A0' : undefined }}>{s}</span>)}</div>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, margin: '10px 0 12px' }}>{TRAIL.map((t, i) => <i key={t.src} style={{ width: i === beat ? 22 : 6, height: 4, borderRadius: 4, background: i === beat ? '#F6C85F' : 'rgba(255,255,255,.35)', transition: 'all .4s' }} />)}</div>
                        <button data-rush-tale onClick={() => { if (yoko === true) { try { void document.documentElement.requestFullscreen?.().then(() => (screen.orientation as unknown as { lock?: (o: string) => Promise<void> }).lock?.('landscape')).catch(() => { /* できない端末は 手で横にする */ }); } catch { /* 同上 */ } } if (rail) { resume(); return; } if (ch2.current) { const e2: El = 'fire', r2: Rail = { step: 8, el: e2, team: [LEAD[e2].b, 'm010', 'm013', 'm016', 'm019'], lv: 8, got: [], miss: [], skill: 2, seen: [] }; t0.current = Date.now(); finish(e2, r2.team); setKind(e2); setPh('play'); snd('ok'); run(e2, r2).catch(() => { /* 途中で離れた */ }); return; } snd('ok'); fc('f_tale_done'); setPh('who'); }} style={{ pointerEvents: 'auto', display: 'block', width: '100%', maxWidth: 420, margin: '0 auto', padding: '15px 0', borderRadius: 16, border: 0, background: 'linear-gradient(180deg, #FFE08A, #E9A93A)', boxShadow: '0 5px 0 #8A5A12, 0 12px 26px rgba(0,0,0,.55)', color: '#2A1A06', fontFamily: 'inherit', fontSize: 18, fontWeight: 900, letterSpacing: 3, cursor: 'pointer' }}>{rail ? 'つづきから' : '言葉を取り戻しに行く'}</button>
                        <div style={{ pointerEvents: 'auto', display: 'flex', justifyContent: 'center', gap: 18, marginTop: 12, fontSize: 11.5, color: '#CFC6AE' }}>
                            <a data-rush-ep0 href="/word-monsters/chawan?from=first" onClick={() => fc('f_ep0')} style={{ color: '#CFC6AE', textDecoration: 'underline', textUnderlineOffset: 3 }}>第0話「さめた茶碗」を読む</a>
                            <a data-rush-about href="/english/home?from=game" onClick={() => fc('f_about')} style={{ color: '#CFC6AE', textDecoration: 'underline', textUnderlineOffset: 3 }}>このゲームについて</a>
                        </div>
                    </div>
                </div>
            )}
            {ph === 'tale' && oldTitle && (
                <button data-rush-tale onClick={() => { if (yoko === true) { try { void document.documentElement.requestFullscreen?.().then(() => (screen.orientation as unknown as { lock?: (o: string) => Promise<void> }).lock?.('landscape')).catch(() => { /* できない端末は 手で横にする */ }); } catch { /* 同上 */ } } if (rail) { resume(); return; } if (ch2.current) { const e2: El = 'fire', r2: Rail = { step: 8, el: e2, team: [LEAD[e2].b, 'm010', 'm013', 'm016', 'm019'], lv: 8, got: [], miss: [], skill: 2, seen: [] }; t0.current = Date.now(); finish(e2, r2.team); setKind(e2); setPh('play'); snd('ok'); run(e2, r2).catch(() => { /* 途中で離れた */ }); return; } snd('ok'); fc('f_tale_done'); setPh('who'); }} style={{ position: 'absolute', inset: 0, width: '100%', border: 0, padding: 0, background: 'none', color: '#FFF8E2', fontFamily: 'inherit', cursor: 'pointer' }}>
                    {LOST.map((w, i) => <span key={w} className="r-lost" style={{ left: `${[12, 58, 30, 72, 8, 44, 66, 20, 50, 80][i]}%`, top: `${[14, 10, 24, 28, 72, 80, 70, 62, 18, 84][i]}%`, animationDelay: `${.7 + i * .2}s` }}>{w}</span>)}
                    <span className="r-t0" style={{ position: 'absolute', left: 0, right: 0, top: '30%', fontFamily: serif, fontWeight: 900, fontSize: 'min(6.3vw, 50px)', letterSpacing: 1, whiteSpace: 'nowrap', lineHeight: 1.7, textShadow: '0 4px 24px #000' }}>
                        <span style={{ display: 'block', animation: 'r-up .8s 1.7s both' }}>世界から、言葉が消えた。</span>
                        <span style={{ display: 'block', color: '#FFE9A0', animation: 'r-up .8s 2.6s both' }}>取り戻しに行こう。</span>
                    </span>
                    {/* 何のゲームかを 最初の画面で言い切る(2026-12-23 本人「遊んでいるだけで TOEIC の点数が上がる、をかっこよく決めないと 目的がわからない」) */}
                    <span className="r-aim" data-rush-aim>
                        <b>遊ぶほど、TOEIC の点が上がる。</b>
                        <span className="r-aimbar"><i />{[600, 730, 860].map(m => <em key={m} style={{ left: `${(m - 10) / 9.8}%` }}>{m}</em>)}<u>990</u></span>
                        <small>消えたのは、TOEIC に出る 990 の言葉。取り戻した数が、きみの予想スコアになる。</small>
                    </span>
                    <span style={{ position: 'absolute', left: 0, right: 0, bottom: 'calc(env(safe-area-inset-bottom) + 34px)', fontSize: 14, fontWeight: 900, letterSpacing: 3, color: '#FFF6C8', animation: 'r-blink 1.4s 2.6s infinite both' }}>{rail ? 'つづきから' : 'さわって はじめる'}</span>
                </button>
            )}
            {/* どちらの姿で旅をするか(2026-12-23 本人「主人公も性別とか選べて ちゃんとした画像あるといいよね」)。選んだ姿は 地図を歩く主人公にも使う(duel:quest:hero:v1) */}
            {ph === 'who' && (
                <div data-rush-who style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', background: 'rgba(7,5,12,.55)' }}>
                    <h1 style={{ flex: 'none', textAlign: 'center', fontFamily: serif, fontWeight: 900, fontSize: 'min(7.4vw, 40px)', letterSpacing: 2, lineHeight: 1.4, margin: 'calc(env(safe-area-inset-top) + 11vh) 0 0', textShadow: '0 3px 18px #000', animation: 'r-up .5s both' }}>旅に出るのは、きみだ。</h1>
                    <div style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'min(3vw, 26px)', padding: '0 min(4vw, 24px)' }}>
                        {(['m', 'f'] as const).map((g, k) => <button key={g} data-rush-who-pick={g} onClick={() => { try { localStorage.setItem('duel:quest:hero:v1', g); } catch { /* 保存できなくても続く */ } snd('ok'); fc(`f_who_${g}`); setPh('pick'); }} className="r-pick" style={{ ['--c' as string]: '#F6C85F', ['--d' as string]: '#1C160B', maxWidth: 260, animationDelay: `${k * .12}s` }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={`/study-monster/hero-${g === 'f' ? 'f2' : g}-big.webp`} alt="" style={{ width: '100%', height: 'min(46vh, 420px)', objectFit: 'contain', filter: 'drop-shadow(0 12px 18px rgba(0,0,0,.6))', animation: `r-float 2.8s ${k * .4}s ease-in-out infinite` }} />
                        </button>)}
                    </div>
                    <div style={{ flex: 'none', textAlign: 'center', paddingBottom: 'calc(env(safe-area-inset-bottom) + 44px)', fontSize: 14, fontWeight: 900, letterSpacing: 2, color: '#FFF6C8', animation: 'r-blink 1.4s infinite' }}>旅をする姿を えらぶ</div>
                </div>
            )}
            {ph === 'pick' && (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', background: 'rgba(7,5,12,.42)' }}>
                    <h1 style={{ flex: 'none', textAlign: 'center', fontFamily: serif, fontWeight: 900, fontSize: 'min(7.8vw, 42px)', letterSpacing: 2, lineHeight: 1.4, margin: 'calc(env(safe-area-inset-top) + 13vh) 0 0', textShadow: '0 3px 18px #000', animation: 'r-up .5s both' }}>きみを 待ってた。</h1>
                    <div style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'min(2.4vw, 22px)', padding: '0 min(3vw, 20px)' }}>
                        {(Object.keys(LEAD) as El[]).map((e, k) => <button key={e} data-rush-pick={e} onClick={() => choose(e)} className="r-pick" style={{ ['--c' as string]: LEAD[e].c, ['--d' as string]: LEAD[e].d, animationDelay: `${k * .1}s` }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={img(LEAD[e].a)} alt="" style={{ width: '100%', height: 'min(30vh, 260px)', objectFit: 'contain', filter: `drop-shadow(0 10px 18px ${LEAD[e].c}88)`, animation: `r-float 2.4s ${k * .35}s ease-in-out infinite` }} />
                            <b style={{ fontFamily: serif, fontSize: 'min(5.6vw, 25px)', letterSpacing: 2 }}>{nameOf(LEAD[e].a)}</b><span style={{ fontSize: 12, fontWeight: 900, color: LEAD[e].c }}>{LEAD[e].kind}</span>
                        </button>)}
                    </div>
                    <div style={{ flex: 'none', textAlign: 'center', paddingBottom: 'calc(env(safe-area-inset-bottom) + 44px)', fontSize: 14, fontWeight: 900, letterSpacing: 2, color: '#FFF6C8', animation: 'r-blink 1.4s infinite' }}>相棒を 1体 さわる</div>
                </div>
            )}
            {ph !== 'play' && ph !== 'end' && has && <a href="/word-duel/quest?back" className="r-link">つづきから</a>}

            {L && (ph === 'play' || ph === 'end') && <>
                {/* 上: Lv と 言葉。増えるたびに跳ねる */}
                {ph === 'play' && !film && <div style={{ position: 'absolute', zIndex: 5, left: 14, right: 14, top: 'calc(env(safe-area-inset-top) + 10px)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', pointerEvents: 'none' }}>
                    <div key={`l${lv}`} data-rush-lv={lv} className="r-num"><small>Lv</small>{lv}</div>
                    <div key={`w${got.length}`} data-rush-words={got.length} className="r-num" style={{ textAlign: 'right' }}><small>言葉</small>{got.length}<i>/ 990</i></div>
                </div>}
                {ph === 'play' && !film && !score && est && <div data-rush-est={est.need ? '' : est.t} className="r-est">
                    <small>TOEIC 予想</small>
                    {est.need ? <span>判定まで あと <b>{est.need}</b> 問</span> : <><b key={est.k} className="r-est-n">{est.t}</b>{est.d > 0 && <i key={`d${est.k}`}>+{est.d}</i>}<span>幅 {est.lo}〜{est.hi}</span></>}
                </div>}
                {/* 相手 */}
                <div className="r-foes" style={{ position: 'absolute', left: 0, right: 0, top: '9%', height: '39%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4vw', transform: race ? 'translateX(min(20vw, 170px))' : undefined }}>
                    {foes.map(f => <div key={f.key} style={{ position: 'relative', height: f.id === BOSS ? '110%' : '62%', maxWidth: foes.length > 1 ? '42vw' : '88vw', animation: 'r-drop .42s cubic-bezier(.2,1.4,.4,1) both' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img data-foe={f.id} src={img(f.id)} alt="" style={{ height: '100%', maxWidth: '100%', objectFit: 'contain', animation: 'r-float 3s ease-in-out infinite', filter: f.grey ? 'grayscale(.92) brightness(.85) drop-shadow(0 12px 10px rgba(0,0,0,.5))' : f.key === 'kohaku' ? 'drop-shadow(0 12px 10px rgba(0,0,0,.5))' : f.id === BOSS ? 'drop-shadow(0 0 5px rgba(220,196,255,.85)) drop-shadow(0 22px 16px rgba(0,0,0,.5)) brightness(1.42)' : 'drop-shadow(0 12px 10px rgba(0,0,0,.5))' }} />
                        {f.max > 1 && !race && ph === 'play' && !down && lv >= 5 && <div data-rush-hp={f.hp} style={{ position: 'absolute', left: '50%', bottom: -14, transform: 'translateX(-50%)', width: 'min(300px, 66vw)', height: 12, borderRadius: 99, background: 'rgba(0,0,0,.65)', border: '1px solid rgba(255,246,200,.5)', overflow: 'hidden' }}><i style={{ display: 'block', height: '100%', width: `${f.hp / f.max * 100}%`, background: 'linear-gradient(90deg, #F43F5E, #FB923C)', transition: 'width .3s .25s' }} /></div>}
                    </div>)}
                </div>
                {/* 早押しの点 */}
                {race && !film && <div data-rush-race={`${race.me}:${race.him}`} className="r-race">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img key={`h${race.him}`} src="/quest/kai.webp" alt="" />
                    <div>{[['きみ', race.me, GOLD], ['トワキ', race.him, '#60A5FA']].map(([t, v, c]) => <span key={t}><em>{t}</em>{[0, 1, 2, 3].map(i => <i key={i} style={i < +v ? { background: c as string, boxShadow: `0 0 12px ${c}` } : undefined} />)}</span>)}</div>
                    {race.ms > 0 && pick === null && <b key={race.k} style={{ animationDuration: `${race.ms}ms` }} />}
                    {race.ms > 0 && pick === null && <small data-rush-race-tip>この線が消える前に答える</small>}
                    {race.why && <small data-rush-race-why key={`w${race.him}`}><b>時間切れ。トワキが 先に取った</b></small>}
                </div>}
                {/* 荷車 */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {cart && <img key={cart} data-cart={cart} src={`/duel/forest/kd_cart_${cart}.webp`} alt="" style={{ position: 'absolute', left: 0, right: 0, margin: '0 auto', top: '12%', height: '38%', maxWidth: '88vw', objectFit: 'contain', filter: 'drop-shadow(0 16px 16px rgba(0,0,0,.55))', animation: cart === 'b' ? 'r-slam .4s both, r-float 2s .4s ease-in-out infinite' : 'r-in .4s both' }} />}
                {/* 草むら */}
                {shade.length > 0 && <div className="r-bushes" style={{ position: 'absolute', zIndex: 6, left: 0, right: 0, top: '18%', height: '28%', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 'min(5vw, 60px)' }}>{shade.map((id, i) => <button key={id} data-rush-grass={i} onClick={() => waitFor.current?.(i)} className="r-shadow" style={{ animationDelay: `${i * .3}s` }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={img(id)} alt="" /></button>)}</div>}
                {grass && <div className="r-bushes" style={{ position: 'absolute', zIndex: 6, left: 0, right: 0, top: '18%', height: '31%', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 'min(1vw, 40px)' }}>{[0, 1, 2].map(i => <button key={i} data-rush-grass={i} data-took={took < 0 ? undefined : took === i ? 'yes' : 'no'} onClick={() => took < 0 && waitFor.current?.(i)} className="r-bush" style={{ animationDelay: `${i * .18}s` }}>{/* 草の後ろから 中の子の影が のぞく(2026-12-23 本人「この演出もまだしょぼい」) */}{hide[i] && <img src={img(hide[i])} alt="" className="r-peek" style={{ animationDelay: `${.4 + i * .9}s` }} />}{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`/duel/rail/bush-${i}.webp`} alt="" className="r-bushi" />{[0, 1, 2, 3].map(k => <i key={k} className="r-leaf" style={{ left: `${18 + k * 21}%`, animationDelay: `${i * .3 + k * .55}s`, ['--x' as string]: `${(k - 1.5) * 26}px` }} />)}<em className="r-q" style={{ animationDelay: `${i * .25}s` }}>?</em></button>)}</div>}
                {/* なかまの列。先頭が大きい */}
                <div className="r-allies" style={{ position: 'absolute', left: 0, right: 0, bottom: `calc(env(safe-area-inset-bottom) + ${q?.s ? 282 : 218}px)`, height: '21%', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 'min(1.6vw, 18px)', transition: 'bottom .6s cubic-bezier(.2,.9,.2,1)', opacity: evo || film || land || cut || sm || bgi.includes('o4') ? 0 : 1 }}>
                    {allies.slice(0, 5).map((id, i) => <div key={i ? id : 'lead'} data-ally={i} data-mon={id} style={{ order: i === 0 ? 1 : i === 1 ? 0 : i, height: i ? '58%' : '112%', maxWidth: i ? allies.length > 4 ? 'min(15vw, 128px)' : 'min(19vw, 136px)' : 'min(36vw, 330px)', animation: 'r-in .35s cubic-bezier(.2,1.5,.4,1) both' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={img(id)} alt="" style={{ height: '100%', maxWidth: '100%', objectFit: 'contain', objectPosition: '50% 100%', transition: 'transform .5s, filter .5s', transform: down ? 'translateY(12%) rotate(14deg)' : undefined, filter: down ? 'grayscale(1) brightness(.6)' : `drop-shadow(0 6px 10px ${HUE[M[id].type] || GOLD}aa)`, animation: down ? undefined : `r-float 2.2s ${i * .3}s ease-in-out infinite` }} />
                    </div>)}
                </div>
                {/* 下: 言葉 */}
                {ph === 'play' && <div className="r-panel" style={{ position: 'absolute', zIndex: 6, left: 0, right: 0, bottom: 'calc(env(safe-area-inset-bottom) + 14px)', height: 196, padding: '0 12px', maxWidth: 620, margin: '0 auto', boxSizing: 'border-box' }}>
                    {q && !evo && !card && !film && <div key={q.x.i + q.n} data-rush-q={q.x.i} style={{ animation: 'r-in .16s ease-out both' }}>
                        {q.s ? <div data-rush-hole className="r-hole"><p>{q.s[0]}<u style={{ color: pick === q.a ? GOLD : 'transparent' }}>{q.a}</u>{q.s[1]}</p>{q.hint && <em data-rush-hint>＿＿ ＝ {q.hint}</em>}<span style={{ visibility: q.hideJa && pick === null ? 'hidden' : undefined }}>{q.ja}</span></div>
                            : q.head ? <div className="r-head">{q.head}</div>
                                : <button data-rush-band={q.x.b} onClick={() => say(q.x.i)} className="r-word" style={{ color: TINT[BANDS.indexOf(q.x.b)] || '#FFFDF2', fontSize: `min(${Math.min(13, 100 / Math.max(6, q.x.w.length) * 1.35)}vw, ${q.x.w.length > 10 ? 50 : 60}px)`, textShadow: `0 0 26px ${L.c}, 0 4px 0 #000, 0 0 5px #000` }}><small>{q.x.b}点の言葉</small>{q.x.w}</button>}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>{q.c.map(c => { const right = c === q.a, on = pick !== null;
                            return <button key={c} data-rush-choice={process.env.NODE_ENV !== 'production' ? (right ? 'right' : 'wrong') : undefined /* 検査用。本番では出さない */} disabled={on} onClick={() => tap(c)} className="r-choice" style={on ? right ? { background: 'linear-gradient(180deg, #22C55E, #0B6B30)', borderColor: '#BBF7D0', transform: 'scale(1.04)' } : { opacity: pick === c ? .75 : .3, background: '#3B1016' } : q.s || q.head ? { fontFamily: serif, fontSize: 24 } : undefined}>{c}</button>; })}</div>
                    </div>}
                    {btn && (down ? <button key={btn.k} data-rush-btn onClick={() => waitFor.current?.(0)} className="r-call" style={{ ['--c' as string]: '#334155' }}>{btn.t}</button> : <div key={btn.k} className="r-gow"><span>990 の言葉を、ぜんぶ。</span><button data-rush-btn onClick={() => waitFor.current?.(0)} className="r-cta">{btn.t}</button></div>)}
                    {call && <button data-rush-call onClick={() => called.current?.()} className="r-call" style={{ ['--c' as string]: L.c }}>「{nameOf(L.a)}！」</button>}
                </div>}
                {line && !card && !evo && <div data-rush-line data-with-q={q && !call ? '' : undefined} className="r-line" style={{ bottom: call || !q ? 'calc(env(safe-area-inset-bottom) + 150px)' : 'calc(env(safe-area-inset-bottom) + 46%)' }}><b style={{ color: HUE[M[line.who]?.type] || GOLD }}>{nameOf(line.who)}</b>{line.t}</div>}
                {combo > 1 && q && <div key={combo} data-rush-combo={combo} className="r-combo">{combo}<small>連続</small></div>}
                {/* 当てた言葉が 相棒の上を飛ぶ札は やめた(2026-12-23 本人「この表示はいらない」)。増えた数は 上の「言葉」で見える */}
                {up > 0 && <div key={up} className="r-up"><small>LEVEL UP</small>{up}</div>}
                {/* なかまになった */}
                {card && <div data-rush-card={card} data-bye={byeOf('card')} className="r-card" style={{ ['--c' as string]: HUE[M[card].type] || GOLD }}>
                    {sceneOf(card) ? <><Tall src={sceneOf(card)} mark="card" /><i className="r-shade" /></> : <><i className="r-rays" />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img data-card-img src={img(card)} alt="" /></>}
                    <div className={sceneOf(card) ? 'r-name' : undefined} style={sceneOf(card) ? undefined : { display: 'contents' }}><b>{nameOf(card)}</b><span>なかまに なった！</span></div>
                </div>}
                {/* 進化 */}
                {evo > 0 && <div data-rush-evo={evo} data-bye={byeOf('evo')} style={{ position: 'absolute', inset: 0, zIndex: 20, background: '#07050C' }}>
                    {evo === 2 && <div className="r-cut" style={{ backgroundImage: `url(/duel/first/cut-${L.b}.webp?v=2)` }}><Mv n={`cut-${L.b}`} still /></div>}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img data-evo-img src={img((evoPair.current || [L.a, L.b])[evo === 2 ? 1 : 0])} alt="" style={{ position: 'absolute', left: '50%', top: '42%', width: 'min(74vw, 46vh)', height: 'min(74vw, 46vh)', objectFit: 'contain', transform: 'translate(-50%,-50%)', opacity: evo === 2 ? 0 : 1, filter: `brightness(0) invert(1) drop-shadow(0 0 30px ${L.c})`, animation: 'r-shiver .12s linear infinite' }} />
                    {evo === 2 && <div style={{ position: 'absolute', left: 0, right: 0, bottom: '12%', textAlign: 'center', fontFamily: serif, fontWeight: 900, textShadow: '0 4px 0 #000, 0 0 30px #000', animation: 'r-slam .45s .15s cubic-bezier(.2,1.3,.4,1) both' }}><span style={{ display: 'block', fontSize: 20, letterSpacing: 6 }}>進化</span><b style={{ fontSize: 'min(15vw, 92px)', letterSpacing: 4, color: '#FFF6C8' }}>{nameOf((evoPair.current || [L.a, L.b])[1])}</b></div>}
                </div>}
                {/* 落ちてきた1枚 */}
                {blank && <div data-rush-blank data-bye={byeOf('blank')} style={{ position: 'absolute', inset: 0, zIndex: 20, background: 'rgba(7,5,12,.72)', animation: 'r-fade .4s both' }}><Tall src="/duel/rail/page.webp" /><i className="r-shade" /><div style={{ position: 'absolute', left: 0, right: 0, bottom: '9%', padding: '0 10px', textShadow: '0 2px 14px #000, 0 0 4px #000', textAlign: 'center', fontFamily: serif, fontWeight: 900, fontSize: 'min(5.6vw, 28px)', lineHeight: 1.8, letterSpacing: 2 }}><span style={{ display: 'block', animation: 'r-up .6s .9s both' }}>竜が 1枚だけ、落としていった。</span><span style={{ display: 'block', color: '#FFE9A0', animation: 'r-up .6s 1.9s both' }}>まっ白で、読めない。</span></div></div>}
                {wup > 0 && <div data-rush-wup={wup} className="r-wup"><b>{got.length}</b><span>語 取り戻した</span><em>ことばLv {wup}</em></div>}
                {cut && <div data-rush-cut data-bye={byeOf('cut')} style={{ position: 'absolute', inset: 0, zIndex: 24, overflow: 'hidden', background: '#07050C', animation: 'r-fade .16s both' }}>
                    {cut.low ? <Tall src={cut.src} punch /> : <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={cut.src} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 46%', animation: 'r-plunge 2.7s cubic-bezier(.2,.8,.3,1) both' }} /></>}
                    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '90px 16px calc(env(safe-area-inset-bottom) + 40px)', textAlign: 'center', background: 'linear-gradient(180deg, transparent, rgba(7,5,12,.9) 60%)' }}><span style={{ display: 'block', fontSize: 14, fontWeight: 900, letterSpacing: 4, color: '#E9D5FF', animation: 'r-up .3s 1.2s both' }}>{cut.sub}</span><b style={{ display: 'block', fontFamily: serif, fontSize: 'min(13vw, 84px)', lineHeight: 1.2, letterSpacing: 4, textShadow: '0 4px 0 #000, 0 0 40px #A78BFA', animation: 'r-slam .34s .95s cubic-bezier(.2,1.3,.4,1) both' }}>{cut.name}</b></div></div>}
                {sm && <Smash key={sm.w} word={sm.w} color={L.c} foe={img(sm.id)} kind={sm.kind} gems={0} tap auto={auto.current ? 1 : undefined} sfx={n => snd(({ strike: 'crit', win: 'super', hit: 'hit-2' } as Record<string, string>)[n] || n)} onDone={() => sm.ok()} />}
                {/* 終わった話は 薄くなって消える。次の話が続く時は その下で待つ(間に 戦いの画面が見えない) */}
                {[filmOut, film].filter((x, n, a): x is string => !!x && a.indexOf(x) === n).map(x => <Film key={x} id={x} out={x === film ? undefined : film ? 'hold' : 'fade'} onEnd={() => filmEnd.current?.()} />)}
                {badge && <div data-rush-badge data-bye={byeOf('badge')} className="r-card" style={{ ['--c' as string]: '#C8962E' }}><i className="r-rays" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/duel/quest/badge-${badgeN}.webp`} alt="" style={{ width: 'min(56vw, 36vh)', height: 'min(56vw, 36vh)', animation: 'r-slam .5s .35s cubic-bezier(.2,1.3,.4,1) both' }} /><b style={{ fontSize: 'min(10vw, 60px)', animationDelay: '.8s' }}>{badgeN === 600 ? '港のバッジ' : '若葉のバッジ'}</b><span style={{ animationDelay: '1.1s' }}>あと{badgeN === 600 ? 3 : 4}つで、言葉の塔がひらく</span></div>}
                {/* 次の進化の影。あと1つで届く所で見せる */}
                {head && <div data-rush-head onClick={() => headGo.current?.()} style={{ position: 'absolute', inset: 0, zIndex: 24, display: 'grid', placeItems: 'center', background: 'radial-gradient(circle at 50% 46%, rgba(7,5,12,.55), rgba(7,5,12,.94) 70%)', animation: 'r-fade .35s both', textAlign: 'center' }}>
                    <div><div style={{ fontFamily: serif, fontWeight: 900, fontSize: 16, letterSpacing: 8, color: '#F6C85F', animation: 'r-up .5s .15s both' }}>{head[0]}</div><div style={{ width: 120, height: 1, margin: '12px auto', background: 'linear-gradient(90deg, transparent, #F6C85F, transparent)', animation: 'r-fade .6s .3s both' }} /><div style={{ fontFamily: serif, fontWeight: 900, fontSize: 'min(11vw, 64px)', letterSpacing: 6, lineHeight: 1.25, textShadow: '0 4px 0 #07050C, 0 0 36px rgba(246,200,95,.5)', animation: 'r-slam .5s .5s cubic-bezier(.2,1.3,.4,1) both' }}>{head[1]}</div><div style={{ fontSize: 14, fontWeight: 700, marginTop: 14, color: '#E8DFC8', animation: 'r-up .5s 1.1s both' }}>{head[2]}</div></div></div>}
                {tease && <div data-rush-tease data-bye={byeOf('tease')} style={{ position: 'absolute', inset: 0, zIndex: 20, background: `radial-gradient(circle at 50% 44%, ${L.c}, #07050C 66%)`, animation: 'r-fade .3s both' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img(LAST[kind!])} alt="" style={{ position: 'absolute', left: 0, right: 0, margin: '0 auto', top: '10%', height: '62%', maxWidth: '96vw', objectFit: 'contain', filter: `brightness(0) drop-shadow(0 0 24px ${L.c}) drop-shadow(0 0 3px #fff)`, animation: 'r-loom 2.3s ease-out both' }} />
                    <div style={{ position: 'absolute', left: 0, right: 0, bottom: '12%', textAlign: 'center', fontFamily: serif, fontWeight: 900, fontSize: 'min(6.4vw, 44px)', letterSpacing: 2, whiteSpace: 'nowrap', textShadow: '0 3px 14px #000', animation: 'r-up .5s .6s both' }}>あと1レベルで、進化する。</div></div>}
                {/* 第二章の題。港の主の影 */}
                {land && chap === 2 && <div data-rush-end data-rush-land="700" style={{ position: 'absolute', inset: 0, zIndex: 25, overflow: 'hidden', background: '#07050C' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/quest/bg700.webp" alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(.5) saturate(.8)', animation: 'r-fade .8s both, r-filmpan 9s ease-out both' }} />
                                        <div className="r-landw" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '80px 22px calc(env(safe-area-inset-bottom) + 24px)', textAlign: 'center', background: 'linear-gradient(180deg, transparent, rgba(8,6,20,.92) 50%)' }}>
                        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 20, letterSpacing: 6, animation: 'r-up .5s .4s both' }}>第三章</div><div className="r-landt" style={{ fontFamily: serif, fontWeight: 900, fontSize: 'min(20vw, 120px)', lineHeight: 1.15, letterSpacing: 6, textShadow: '0 5px 0 #1a1206, 0 0 40px #EAB308', animation: 'r-slam .5s .7s cubic-bezier(.2,1.3,.4,1) both' }}>時計塔</div>
                        <div style={{ fontSize: 16, fontWeight: 800, margin: '10px 0 20px', animation: 'r-up .5s 1.8s both' }}>この町の時計は ぜんぶ、あの朝の時刻で 止まっている。</div>
                        <button data-rush-go data-own-sfx onClick={() => { snd('ok', 0, { vol: .5 }); fc('f_go2'); router.push('/word-duel/quest?back'); }} className="r-cta" style={{ maxWidth: 440, margin: '0 auto', animation: 'r-up .4s 2.2s both' }}>時計塔へ</button></div></div>}
                {walk && <div data-rush-end="" data-rush-walk style={{ position: 'absolute', inset: 0, zIndex: 25, overflow: 'hidden', background: '#07050C' }}>
                    <Tall src="/duel/arena/505.webp" slow />
                    <div className="r-landw" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '80px 22px calc(env(safe-area-inset-bottom) + 24px)', textAlign: 'center', background: 'linear-gradient(180deg, transparent, rgba(6,18,10,.92) 50%)' }}>
                        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 18, letterSpacing: 5, animation: 'r-up .5s .4s both' }}>ここからは、きみが歩く</div><div className="r-landt" style={{ fontFamily: serif, fontWeight: 900, fontSize: 'min(13vw, 84px)', lineHeight: 1.2, letterSpacing: 4, textShadow: '0 5px 0 #0a2412, 0 0 40px #4ADE80', animation: 'r-slam .5s .7s cubic-bezier(.2,1.3,.4,1) both' }}>はじまりの森</div>
                        <div style={{ fontSize: 15, fontWeight: 800, lineHeight: 1.8, margin: '10px 0 20px', animation: 'r-up .5s 1.6s both' }}>草むらで、自分の仲間を見つけよう。<br />港へ出るのは、それからだ。</div>
                        <button data-rush-go data-own-sfx onClick={() => { snd('ok', 0, { vol: .5 }); fc('f_go_walk'); router.push('/word-duel/quest?back'); }} className="r-cta" style={{ maxWidth: 440, margin: '0 auto', animation: 'r-up .4s 2s both' }}>森を歩く</button></div></div>}
                {land && chap === 1 && <div data-rush-end={ch2.current ? undefined : ''} data-rush-land style={{ position: 'absolute', inset: 0, zIndex: 25, overflow: 'hidden', background: '#07050C' }}>
                    <Tall src="/duel/rail/whale.webp?v=2" slow /><video data-rush-movie src="/duel/story/v/whale.mp4" muted playsInline autoPlay loop preload="auto" onCanPlay={ev => { ev.currentTarget.style.opacity = '1'; }} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 40%', opacity: 0, transition: 'opacity .8s', animation: 'r-filmpan 9s ease-out both' }} /><Air kind="sea" />
                    <div className="r-landw" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '80px 22px calc(env(safe-area-inset-bottom) + 24px)', textAlign: 'center', background: 'linear-gradient(180deg, transparent, rgba(4,12,24,.9) 50%)' }}>
                        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 20, letterSpacing: 6, animation: 'r-up .5s .4s both' }}>第二章</div><div className="r-landt" style={{ fontFamily: serif, fontWeight: 900, fontSize: 'min(20vw, 120px)', lineHeight: 1.15, letterSpacing: 6, textShadow: '0 5px 0 #06182c, 0 0 40px #38BDF8', animation: 'r-slam .5s .7s cubic-bezier(.2,1.3,.4,1) both' }}>港町</div>
                        <div style={{ fontSize: 16, fontWeight: 800, margin: '10px 0 20px', animation: 'r-up .5s 1.8s both' }}>沖に、なにか いる。</div>
                        <button data-rush-go data-own-sfx onClick={() => { snd('ok', 0, { vol: .5 }); fc('f_go'); if (landGo.current) landGo.current(); else router.push('/word-duel/quest?back'); }} className="r-cta" style={{ maxWidth: 440, margin: '0 auto', animation: 'r-up .4s 2.2s both' }}>港町へ</button></div></div>}
                {score && <Score {...score} words={got.length} onNext={() => waitFor.current?.(0)} />}
                {yoko && <div className="r-turn">スマホを 横にしてください</div>}
                {ph === 'play' && !skip && !evo && !card && !blank && !film && !score && <button data-rush-skip onClick={() => { auto.current = true; setSkip(true); answer.current?.(q ? q.a : ''); called.current?.(); waitFor.current?.(0); }} className="r-link" style={{ top: 'calc(env(safe-area-inset-top) + 74px)' }}>英語をとばす</button>}
            </>}
        </div>
    );
}

/** 横長の画面で、縦の絵のどこを見せるか(%)。[はじめ, おわり] = ゆっくり上下に動く。前は 両側をぼかして 細い帯で見せていた */
const EYE: Record<string, [number, number]> = { p_fire: [62, 44], p_water: [22, 38], p_grass: [40, 12], g_m010: [46, 12], g_m013: [44, 90], g_m016: [36, 0], g_m019: [40, 68], g_m022: [60, 48], g_m118: [80, 26], vs: [52, 20], page: [28, 92], whale: [62, 26] };
/** 縦長の絵を画面いっぱいに */
/** 2秒の動く絵(2026-12-23 本人「短い動画には価値がある 2秒くらいの」)。絵と同じ構図で作ってあり、絵の上に重ねて 読みこめたら動きだす。縦の画面だけ(横では 絵のまま) */
const MV = new Set(['g_m010', 'g_m013', 'g_m016', 'g_m118', 'p_fire', 'p_water', 'p_grass', 'cut-fire', 'cut-water', 'cut-grass', 'cut-m002', 'cut-m003', 'cut-m005', 'cut-m006', 'cut-m008', 'cut-m009']);
const Mv = ({ n, still, anim }: { n: string; still?: boolean; anim?: string }) => !MV.has(n) ? null : <span className="r-mv" data-rush-mv={n} style={{ animation: anim }}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    {still && <img src={`/duel/first/v/${n}.jpg`} alt="" />}
    <video src={`/duel/first/v/${n}.mp4`} muted playsInline autoPlay preload="auto" onCanPlay={ev => { ev.currentTarget.style.opacity = '1'; }} style={{ opacity: 0, transition: 'opacity .25s' }} /></span>;
const Tall = ({ src, mark, punch, slow }: { src: string; mark?: string; punch?: boolean; slow?: boolean }) => { const base = src.split('/').pop()!.split('.')[0], e = EYE[base] || [50, 40];
    const anim = punch ? 'r-punch .5s cubic-bezier(.1,.9,.2,1) both, r-drift 5s .5s ease-out both' : slow ? undefined : 'r-punch .42s cubic-bezier(.1,.9,.2,1) both, r-drift 4s .42s ease-out both';
    // eslint-disable-next-line @next/next/no-img-element
    return <><img src={src} alt="" className="r-tall" data-card-img={mark} style={{ ['--a' as string]: `${e[0]}%`, ['--b' as string]: `${e[1]}%`, ['--t' as string]: slow ? '7s' : '3.4s', animation: punch ? 'r-punch .5s cubic-bezier(.1,.9,.2,1) both, r-drift 5s .5s ease-out both, r-tilt var(--t) cubic-bezier(.3,0,.3,1) both' : slow ? 'r-fade .8s both, r-filmpan 9s ease-out both, r-tilt var(--t) cubic-bezier(.4,0,.2,1) both' : 'r-punch .42s cubic-bezier(.1,.9,.2,1) both, r-drift 4s .42s ease-out both, r-tilt var(--t) cubic-bezier(.3,0,.3,1) both' }} /><Mv n={base} anim={anim} /></>; };
/** ゆれる草むら(1版め。線で描いた図形。いまは絵を使う) */
export const Bush = () => <svg viewBox="0 0 100 80" width="100%" style={{ overflow: 'visible' }}>{Array.from({ length: 17 }, (_, i) => { const x = 8 + i * 5.2, h = 34 + (i * 37 % 29), t = (i * 23 % 25) - 12; return <path key={i} d={`M${x - 5} 78 Q${x + t * .3} ${70 - h * .6} ${x + t} ${76 - h} Q${x + t * .5 + 5} ${70 - h * .4} ${x + 6} 78Z`} fill={['#2F7D32', '#3E9A3B', '#1F5F2A', '#57B04A'][i % 4]} stroke="#0E3317" strokeWidth="1" />; })}</svg>;

const CSS = `
@keyframes r-plunge { 0% { transform: scale(1.5) translateY(-16%); filter: brightness(.4); } 34% { transform: scale(1.04); filter: brightness(1.7); } 42%, 100% { filter: none; } 100% { transform: scale(1); } }
@keyframes r-bar { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes r-filmpan { from { scale: 1.1; } to { scale: 1; } }
@keyframes r-drain { from { filter: none; } to { filter: grayscale(1) brightness(.6); } }
.r-film { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: object-position 2.4s cubic-bezier(.4,0,.2,1); animation: r-fade .7s both, r-filmpan 14s ease-out both; }
.r-film[data-tone=drain] { animation: r-fade .7s both, r-filmpan 14s ease-out both, r-drain 3s 1s both; }
.r-film[data-tone=gray] { filter: grayscale(1) brightness(.6); }
.r-word { display: block; width: 100%; height: 88px; padding: 0; border: 0; background: none; font-family: ${serif}; font-weight: 900; letter-spacing: 1px; line-height: 1; white-space: nowrap; cursor: pointer; }
.r-word small { display: block; margin-bottom: 5px; font-family: "Hiragino Sans", "Noto Sans JP", sans-serif; font-size: 12px; font-weight: 900; letter-spacing: 1px; }
.r-hole { min-height: 140px; margin-top: -64px; margin-bottom: 10px; padding: 12px 16px; box-sizing: border-box; border-radius: 16px; background: rgba(11,9,7,.88); text-align: center; display: flex; flex-direction: column; justify-content: center; }
.r-hole p { margin: 0 0 6px; font-family: ${serif}; font-size: 22px; font-weight: 700; line-height: 1.45; } .r-hole u { text-decoration-color: #F6C85F; text-underline-offset: 4px; font-weight: 900; } .r-hole em { display: block; margin: 0 auto 6px; padding: 2px 12px; border-radius: 99px; background: rgba(246,200,95,.16); border: 1px solid rgba(246,200,95,.5); font-style: normal; font-size: 13.5px; font-weight: 900; color: #FFE9A0; } .r-hole span { font-size: 13px; line-height: 1.5; color: #E8D9A8; }
.r-head { height: 84px; display: grid; place-items: center; font-family: ${serif}; font-size: min(9.5vw, 46px); font-weight: 900; letter-spacing: 3px; text-shadow: 0 3px 12px #000; }
.r-num i { font-style: normal; display: block; font-family: "Hiragino Sans", sans-serif; font-size: 12px; font-weight: 800; margin-top: 3px; }
.r-race img { position: absolute; z-index: 2; left: 50%; top: 13%; height: 37%; transform: translateX(calc(-50% - min(24vw, 190px))); filter: drop-shadow(0 0 14px rgba(147,197,253,.75)) brightness(1.2); pointer-events: none; animation: r-fade .3s both; }
.r-race > div { position: absolute; z-index: 5; left: 0; right: 0; margin: 0 auto; width: 150px; top: calc(env(safe-area-inset-top) + 12px); pointer-events: none; } .r-race span { display: flex; align-items: center; gap: 7px; height: 24px; } .r-race em { width: 52px; font-style: normal; font-size: 12.5px; font-weight: 900; text-align: right; text-shadow: 0 2px 4px #000; }
.r-race span i { width: 15px; height: 15px; border-radius: 50%; background: rgba(0,0,0,.45); border: 1.5px solid rgba(255,255,255,.55); box-sizing: border-box; transition: background .2s; }
.r-est { position: absolute; z-index: 5; left: 14px; top: calc(env(safe-area-inset-top) + 66px); display: grid; justify-items: start; gap: 1px; padding: 5px 10px 6px; border-radius: 10px; background: rgba(7,5,12,.62); border: 1px solid rgba(246,200,95,.4); color: #FFF8E2; pointer-events: none; animation: r-fade .3s both; } .r-est small { font-size: 9.5px; font-weight: 900; letter-spacing: 2px; color: #F6C85F; } .r-est span { font-size: 10px; font-weight: 800; opacity: .85; } .r-est span b { font-size: 13px; color: #FFE9A0; } .r-est-n { display: inline-block; font-family: "Arial Black", Impact, Arial, sans-serif; font-size: 24px; line-height: 1; color: #FFF6C8; text-shadow: 0 2px 0 #5A3F08, 0 0 14px rgba(246,200,95,.6); animation: r-estp .4s cubic-bezier(.2,1.6,.4,1) both; } .r-est i { position: absolute; left: calc(100% - 8px); top: -8px; padding: 2px 7px; border-radius: 99px; background: #22C55E; color: #052E16; font-style: normal; font-size: 11px; font-weight: 900; white-space: nowrap; animation: r-estd 1.6s both; } @keyframes r-estp { from { transform: scale(1.35); } to { transform: none; } } @keyframes r-estd { 0% { opacity: 0; transform: translateY(6px) scale(.7); } 15% { opacity: 1; transform: none; } 75% { opacity: 1; } 100% { opacity: 0; transform: translateY(-6px); } }
.r-race > small { position: absolute; z-index: 9; left: 16px; right: 16px; max-width: 660px; margin: 0 auto; bottom: calc(env(safe-area-inset-bottom) + 225px); font-size: 12px; font-weight: 800; letter-spacing: .04em; color: #DCE9FF; text-shadow: 0 1px 4px #000, 0 0 8px #000; pointer-events: none; animation: r-fade .3s both; } .r-race > small[data-rush-race-why] { color: #fff; font-size: 15px; text-align: center; bottom: calc(env(safe-area-inset-bottom) + 262px); } .r-race > small[data-rush-race-why] b { display: inline-block; padding: 7px 14px; border-radius: 99px; background: rgba(153,27,27,.92); border: 1px solid rgba(254,202,202,.6); box-shadow: 0 4px 14px rgba(0,0,0,.5); animation: r-why .9s both; } @keyframes r-why { 0% { transform: scale(1.5); opacity: 0; } 18% { transform: scale(1); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
.r-race > b { position: absolute; z-index: 9; left: 16px; right: 16px; max-width: 660px; margin: 0 auto; bottom: calc(env(safe-area-inset-bottom) + 214px); height: 7px; border-radius: 9px; background: linear-gradient(90deg, #F43F5E, #60A5FA); box-shadow: 0 0 12px #60A5FA; transform-origin: 0 50%; animation: r-bar linear reverse both; }
@keyframes r-rustle { 0%, 100% { transform: rotate(-3deg) scaleY(1); } 50% { transform: rotate(4deg) scaleY(1.07); } }
.r-bush { padding: 0; border: 0; background: none; cursor: pointer; transform-origin: 50% 90%; animation: r-rustle .38s ease-in-out infinite; filter: drop-shadow(0 8px 8px rgba(0,0,0,.5)); }
.r-bush:hover { filter: drop-shadow(0 0 20px #FFE9A0); }
@keyframes r-loom { from { opacity: 0; transform: translateY(60px) scale(.86); } 35% { opacity: 1; } to { opacity: 1; transform: none; } }
.r-land { position: absolute; inset: 0; background: url(/quest/bg600.webp) 50% 40% / cover; animation: r-filmpan 9s ease-out both, r-fade .8s both; }
@keyframes r-wup { 0% { opacity: 0; transform: translateX(-50%) scale(2.2); } 14%, 80% { opacity: 1; transform: translateX(-50%); } 100% { opacity: 0; transform: translate(-50%, -30px); } }
.r-wup { position: absolute; z-index: 13; left: 50%; top: 20%; text-align: center; white-space: nowrap; pointer-events: none; color: #FFF6C8; text-shadow: 0 3px 0 #000, 0 0 30px ${GOLD}; animation: r-wup 1.5s both; }
.r-wup b { font-family: ${impact}; font-size: 92px; line-height: 1; } .r-wup span { font-size: 20px; font-weight: 900; margin-left: 8px; } .r-wup em { display: block; font-style: normal; font-size: 24px; font-weight: 900; }
.r-bg { position: absolute; inset: -3%; background: center 46% / cover url(/study-monster/battle.webp); transition: filter 1s; }
.r-tr { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 1s ease; } .r-tr.on { opacity: 1; animation: r-trzoom 4.4s ease-out both; } @keyframes r-trzoom { from { transform: scale(1.1); } to { transform: scale(1.02); } }
@keyframes r-up { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
@keyframes r-in { from { opacity: 0; transform: translateY(14px) scale(.92); } to { opacity: 1; transform: none; } }
@keyframes r-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes r-bye { to { opacity: 0; } }
[data-bye] { animation: r-bye .2s ease-in both !important; pointer-events: none; }
@keyframes r-blink { 0%, 100% { opacity: .35; } 50% { opacity: 1; } }
@keyframes r-float { 0%, 100% { translate: 0 0; } 50% { translate: 0 -7px; } }
@keyframes r-drop { from { opacity: 0; transform: translateY(-70px) scale(.6); } to { opacity: 1; transform: none; } }
@keyframes r-slam { from { opacity: 0; transform: scale(2.4); } to { opacity: 1; transform: none; } }
@keyframes r-shiver { 0% { margin-left: -3px; } 50% { margin-left: 3px; margin-top: -2px; } }
@keyframes r-lost { 0% { opacity: 1; color: #FFF6C8; filter: none; } 30% { color: #fff; filter: brightness(3); } 100% { opacity: 0; transform: translateY(46px) rotate(9deg); filter: blur(5px); } }
.r-lost { position: absolute; font-family: ${serif}; font-weight: 900; font-size: min(6vw, 34px); text-shadow: 0 0 20px ${GOLD}; animation: r-lost 1.1s ease-in both; }
@keyframes r-paper { from { transform: translateY(-12vh) rotate(0) rotateX(0); } to { transform: translateY(112vh) rotate(260deg) rotateX(540deg); } }
.r-paper { position: absolute; top: 0; aspect-ratio: 3 / 4; border-radius: 2px 5px 2px 6px; background: linear-gradient(118deg, #FFFDF6 0 44%, #B9B2C6 49%, #EDE8F4 56%, #D6D0E0); opacity: .8; animation: r-paper linear infinite; }
.r-pick { flex: 1 1 0; min-width: 0; max-width: 230px; display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 12px 4px 14px; border-radius: 22px; border: 2px solid var(--c); background: linear-gradient(180deg, color-mix(in srgb, var(--c) 30%, transparent), color-mix(in srgb, var(--d) 90%, transparent)); color: #FFF8E2; font-family: inherit; cursor: pointer; animation: r-in .5s cubic-bezier(.2,1.4,.4,1) both; transition: box-shadow .2s, translate .2s; }
.r-pick:hover, .r-pick:active { translate: 0 -6px; box-shadow: 0 0 40px var(--c); }
.r-link { position: absolute; z-index: 30; right: 6px; top: calc(env(safe-area-inset-top) + 6px); min-height: 44px; padding: 0 12px; display: inline-flex; align-items: center; border: 0; background: none; color: #FFF8E2; font: 700 13px inherit; font-family: inherit; font-size: 13px; font-weight: 700; text-decoration: none; text-shadow: 0 1px 6px #000, 0 0 3px #000; cursor: pointer; }
.r-num { font-family: ${impact}; font-size: 40px; line-height: 1; color: #FFF6C8; text-shadow: 0 3px 0 #000, 0 0 18px rgba(246,200,95,.7); animation: r-slam .3s cubic-bezier(.2,1.3,.4,1) both; }
.r-num small { font-family: "Hiragino Sans", "Noto Sans JP", sans-serif; font-size: 14px; font-weight: 900; margin-right: 6px; }
.r-choice { min-height: 88px; padding: 6px 10px; border-radius: 18px; border: 2px solid rgba(246,200,95,.85); background: linear-gradient(180deg, #3A2B0C, #150F04); color: #fff; font-family: inherit; font-size: 20px; font-weight: 900; cursor: pointer; transition: transform .1s; }
.r-choice:active:not(:disabled) { transform: scale(.95); }
@keyframes r-pulse { 0%, 100% { transform: scale(1); box-shadow: 0 0 24px var(--c); } 50% { transform: scale(1.04); box-shadow: 0 0 60px var(--c); } }
.r-gow { position: absolute; left: 0; right: 0; bottom: calc(env(safe-area-inset-bottom) + 30px); padding: 0 22px; text-align: center; animation: r-up .45s both; } .r-gow span { display: block; margin-bottom: 12px; font-family: ${serif}; font-size: 17px; font-weight: 900; letter-spacing: 4px; color: #FFF6C8; text-shadow: 0 2px 12px #000; } .r-gow .r-cta { max-width: 440px; margin: 0 auto; }
.r-call { position: absolute; left: 12px; right: 12px; bottom: 34px; min-height: 92px; border-radius: 22px; border: 2px solid #fff; background: var(--c); color: #fff; font-family: ${serif}; font-size: 34px; font-weight: 900; letter-spacing: 2px; cursor: pointer; animation: r-pulse 1s ease-in-out infinite; }
.r-line { position: absolute; z-index: 7; left: 50%; transform: translateX(-50%); width: max-content; max-width: min(92vw, 560px); padding: 9px 18px 11px; border-radius: 16px; background: rgba(11,9,7,.92); border: 1px solid rgba(255,246,200,.4); font-size: 17px; font-weight: 800; line-height: 1.5; animation: r-fade .2s both; }
.r-line b { display: block; font-size: 11.5px; letter-spacing: 1px; }
@keyframes r-combo { 0% { opacity: 0; transform: rotate(-8deg) scale(2.6); } 25% { opacity: 1; transform: rotate(-8deg) scale(1); } 100% { opacity: 1; transform: rotate(-8deg); } }
.r-combo { position: absolute; z-index: 5; left: 5vw; top: 46%; font-family: ${impact}; font-size: min(17vw, 100px); line-height: 1; color: #FFE9A0; -webkit-text-stroke: 3px #7A2E08; paint-order: stroke fill; text-shadow: 0 0 30px #F97316; pointer-events: none; animation: r-combo .3s both; }
.r-combo small { font-size: .28em; margin-left: 4px; -webkit-text-stroke: 0; color: #fff; }
@keyframes r-fly { 0% { opacity: 0; transform: translate(-50%, 0) scale(.6); } 22%, 45% { opacity: 1; transform: translate(-50%, -40px) scale(1.12); } 100% { opacity: 0; transform: translate(34vw, -66vh) scale(.3); } }
.r-fly { position: absolute; z-index: 9; left: 50%; bottom: 220px; display: flex; gap: 10px; align-items: baseline; padding: 6px 18px; border-radius: 10px; background: linear-gradient(180deg, #FFFDF2, #F3E3B0); color: #2A1F08; box-shadow: 0 0 34px ${GOLD}; pointer-events: none; white-space: nowrap; animation: r-fly .95s cubic-bezier(.5,0,.6,1) both; }
.r-fly b { font-family: ${serif}; font-size: 23px; } .r-fly span { font-size: 13px; font-weight: 800; }
@keyframes r-lvup { 0% { opacity: 0; transform: translate(-50%, -50%) scale(3); } 24%, 78% { opacity: 1; transform: translate(-50%, -50%); } 100% { opacity: 0; transform: translate(-50%, -80%); } }
.r-up { position: absolute; z-index: 12; left: 50%; top: 40%; font-family: ${impact}; font-size: min(34vw, 200px); line-height: .9; text-align: center; color: #FFF6C8; -webkit-text-stroke: 4px #7A5A14; paint-order: stroke fill; text-shadow: 0 0 50px ${GOLD}; pointer-events: none; animation: r-lvup .66s both; }
.r-up small { display: block; font-size: .2em; letter-spacing: 3px; -webkit-text-stroke: 0; color: #fff; text-shadow: 0 3px 0 #000; }
.r-card { position: absolute; inset: 0; z-index: 18; display: flex; flex-direction: column; align-items: center; justify-content: center; overflow: hidden; background: radial-gradient(circle at 50% 42%, var(--c), #07050C 76%); animation: r-fade .12s both; }
@keyframes r-punch { from { transform: scale(1.32); filter: brightness(2.6); } to { transform: none; filter: none; } }
@keyframes r-drift { from { scale: 1; } to { scale: 1.05; } }
.r-tall { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 40%; }
@media (min-aspect-ratio: 1/1) { @keyframes r-tilt { from { object-position: 50% var(--a); } to { object-position: 50% var(--b); } } }
.r-shade { position: absolute; inset: 0; background: linear-gradient(180deg, transparent 52%, rgba(7,5,12,.82) 82%, #07050C); }
.r-name { position: absolute; left: 0; right: 0; bottom: 9%; display: flex; flex-direction: column; align-items: center; }
@keyframes r-bolt { 0%, 41%, 45%, 78%, 100% { opacity: 0; } 42%, 44% { opacity: .5; } 43% { opacity: .1; } 79% { opacity: .32; } 82% { opacity: 0; } }
.r-bolt { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse 80% 50% at 50% 4%, rgba(214,196,255,.95), rgba(150,120,255,.35) 50%, transparent 75%); mix-blend-mode: screen; animation: r-bolt 5.2s linear infinite; }
.r-shadow { padding: 0; border: 0; background: none; cursor: pointer; animation: r-float 1.8s ease-in-out infinite; } .r-shadow img { display: block; width: min(24vw, 19vh, 170px); aspect-ratio: 1; object-fit: contain; filter: brightness(0) drop-shadow(0 0 10px #7DD3FC) drop-shadow(0 0 2px #fff); opacity: .92; }
.r-aim { position: absolute; left: 0; right: 0; margin: 0 auto; box-sizing: border-box; bottom: calc(env(safe-area-inset-bottom) + 84px); width: min(88vw, 520px); padding: 16px 18px 14px; border-radius: 18px; background: linear-gradient(180deg, rgba(11,9,7,.5), rgba(11,9,7,.82)); border: 1px solid rgba(246,200,95,.45); box-shadow: 0 10px 40px rgba(0,0,0,.5); backdrop-filter: blur(6px); animation: r-up .8s 3.5s both; }
.r-aim b { display: block; font-family: ${serif}; font-size: clamp(15px, 4.7vw, 28px); letter-spacing: 1px; white-space: nowrap; background: linear-gradient(180deg, #FFF6C8, #F6C85F 60%, #C8962E); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 2px 0 rgba(0,0,0,.6)); }
.r-aimbar { position: relative; display: block; height: 6px; margin: 14px 26px 24px 4px; border-radius: 99px; background: rgba(255,255,255,.16); }
.r-aimbar i { position: absolute; left: 0; top: 0; height: 100%; border-radius: 99px; background: linear-gradient(90deg, #C8962E, #FFE9A0); box-shadow: 0 0 12px #F6C85F; animation: r-aim 5.5s 4.2s cubic-bezier(.3,0,.2,1) infinite both; }
.r-aimbar i::after { content: ''; position: absolute; right: -5px; top: -4px; width: 14px; height: 14px; border-radius: 50%; background: #FFF6C8; box-shadow: 0 0 14px 4px #F6C85F; }
.r-aimbar em, .r-aimbar u { position: absolute; top: 12px; transform: translateX(-50%); font-style: normal; text-decoration: none; font-family: "Arial Black", Impact, Arial, sans-serif; font-size: 11px; color: rgba(255,246,200,.8); }
.r-aimbar em::before { content: ''; position: absolute; left: 50%; top: -15px; width: 1.5px; height: 12px; background: rgba(255,255,255,.5); } .r-aimbar u { left: 100%; color: #FFE9A0; font-size: 13px; top: 11px; }
.r-aim small { display: block; font-size: 11.5px; font-weight: 700; line-height: 1.6; opacity: .86; text-wrap: balance; }
@keyframes r-aim { 0% { width: 0; } 70%, 92% { width: 100%; } 100% { width: 100%; opacity: 0; } }
@media (orientation: landscape) and (max-height: 560px) { .r-t0 { top: 12% !important; font-size: 30px !important; line-height: 1.45 !important; } .r-aim { bottom: 44px; padding: 10px 16px 8px; } .r-aimbar { margin: 10px 26px 20px 4px; } }
.r-turn { display: none; }
@media (orientation: portrait) { .yoko .r-turn { display: grid; place-items: center; position: absolute; inset: 0; z-index: 99; background: rgba(7,5,12,.94); font-family: ${serif}; font-size: 22px; font-weight: 900; letter-spacing: 3px; } }
@media (orientation: landscape) and (max-height: 560px) {
.yoko .r-foes { right: 43% !important; top: 12% !important; height: 44% !important; transform: none !important; }
.yoko .r-allies { right: 43% !important; bottom: 4% !important; height: 36% !important; }
.yoko .r-bushes { right: 43% !important; top: 4% !important; height: 42% !important; z-index: 9 !important; } .yoko .r-shadow img { width: min(15vw, 36vh); } .yoko .r-bush .r-bushi { max-width: 16vw; max-height: 40vh; }
.yoko .r-panel { left: auto !important; right: 1.5% !important; width: 41% !important; top: 16% !important; bottom: 5% !important; height: auto !important; max-width: none !important; margin: 0 !important; padding: 0 !important; display: flex; flex-direction: column; justify-content: center; }
.yoko .r-word { height: auto; min-height: 58px; padding: 2px 0 6px; overflow: hidden; font-size: clamp(20px, 3.5vw, 34px) !important; }
.yoko .r-hole { margin-top: 0; min-height: 0; padding: 8px 12px; } .yoko .r-hole p { font-size: 17px; } .yoko .r-hole span { font-size: 12px; }
.yoko .r-call { left: 0; right: 0; bottom: calc(50% - 42px); min-height: 84px; font-size: 28px; }
.yoko .r-line { left: 28.5% !important; bottom: 39% !important; max-width: 52vw; font-size: 15px; padding: 6px 14px 8px; }
.yoko .r-fly { left: 28.5%; bottom: 44%; } .yoko .r-wup { left: 28.5%; } .yoko .r-combo { top: 30%; font-size: 64px; } .yoko .r-num { font-size: 30px; }
.yoko .r-race > b { left: 57.5%; right: 1.5%; bottom: auto; top: 12%; } .yoko .r-race > small { left: 57.5%; right: 1.5%; bottom: auto; top: calc(12% - 20px); } .yoko .r-race > div { left: 0; right: 43%; }
.yoko .r-cap { padding: 44px 22px 12px !important; } .yoko .r-cap > span { min-height: 66px !important; }
.yoko .r-landw { padding: 30px 22px 12px !important; } .yoko .r-landt { font-size: 58px !important; } .yoko .r-landw .r-cta { min-height: 52px; } .yoko .r-landw > div:nth-of-type(3) { margin: 2px 0 8px !important; }
.yoko .r-card b { font-size: 44px; } .yoko .r-up { font-size: 110px; top: 34%; }
}
.r-bush { position: relative; } .r-bush .r-bushi { position: relative; }
.r-bush .r-peek { position: absolute; left: 14%; bottom: 34%; width: 72%; max-width: none; height: auto; aspect-ratio: 1; object-fit: contain; filter: brightness(0) drop-shadow(0 0 6px #FFE9A0) drop-shadow(0 0 2px #fff); animation: r-peek 2.7s ease-in-out infinite both; }
@keyframes r-peek { 0%, 38%, 100% { transform: translateY(46%) scale(.9); } 52%, 78% { transform: translateY(-8%) scale(1); } 60% { transform: translateY(-14%) rotate(-5deg); } 70% { transform: translateY(-10%) rotate(5deg); } }
.r-leaf { position: absolute; bottom: 55%; width: 11px; height: 6px; border-radius: 0 80% 0 80%; background: linear-gradient(90deg, #BEF264, #4D7C0F); opacity: 0; pointer-events: none; animation: r-leaf 2.2s ease-out infinite; }
@keyframes r-leaf { 0% { opacity: 0; transform: translate(0, 0) rotate(0); } 12% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--x), -90px) rotate(420deg); } }
.r-q { position: absolute; left: 0; right: 0; top: -6%; font-style: normal; font-family: "Arial Black", Impact, Arial, sans-serif; font-size: clamp(22px, 7vw, 40px); color: #FFF6C8; text-shadow: 0 3px 0 #5A3F08, 0 0 18px #F6C85F; pointer-events: none; animation: r-float 1.1s ease-in-out infinite; }
.r-bush[data-took="no"] { animation: none; opacity: .18; filter: grayscale(.6); transition: opacity .3s; } .r-bush[data-took] .r-q, .r-bush[data-took] .r-leaf { display: none; }
.r-bush[data-took="yes"] { animation: r-took .5s cubic-bezier(.3,1.6,.5,1) both; filter: drop-shadow(0 0 26px #FFE9A0) brightness(1.25); } .r-bush[data-took="yes"] .r-peek { animation: r-leap .5s ease-out both; }
@keyframes r-took { 0% { transform: scale(1); } 30% { transform: scale(1.12, .84) rotate(-6deg); } 60% { transform: scale(.9, 1.2) rotate(6deg); } 100% { transform: scale(1.18); } }
@keyframes r-leap { from { transform: translateY(40%) scale(.9); } to { transform: translateY(-70%) scale(1.35); } }
.r-bush .r-bushi { display: block; max-width: 29vw; height: min(27vh, 260px); object-fit: contain; object-position: 50% 100%; }
.r-card > img:not(.r-tall) { position: relative; width: min(66vw, 44vh); height: min(66vw, 44vh); object-fit: contain; filter: drop-shadow(0 0 30px #fff); animation: r-slam .32s cubic-bezier(.2,1.3,.4,1) both; }
.r-card b { position: relative; font-family: ${serif}; font-size: min(14vw, 76px); line-height: 1.25; letter-spacing: 4px; text-shadow: 0 4px 0 #000, 0 0 30px var(--c); animation: r-slam .3s .1s both; }
.r-card span { position: relative; font-size: 19px; font-weight: 900; letter-spacing: 2px; text-shadow: 0 2px 6px #000; animation: r-up .3s .25s both; }
@keyframes r-spin { to { transform: rotate(360deg); } }
.r-rays { position: absolute; left: 50%; top: 42%; width: 200vmax; height: 200vmax; margin: -100vmax; background: repeating-conic-gradient(rgba(255,255,255,.17) 0 9deg, transparent 9deg 18deg); animation: r-spin 16s linear infinite; }
@keyframes r-cut { from { transform: scale(1.4); filter: brightness(3); } to { transform: scale(1.02); filter: none; } }
.r-mv { position: absolute; inset: 0; pointer-events: none; }
.r-mv > * { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 40%; }
@media (min-aspect-ratio: 1/1) { .r-mv { display: none; } }
.r-cut { position: absolute; inset: 0; background-size: cover; background-position: 62% 40%; animation: r-cut 2.2s cubic-bezier(.1,.9,.2,1) both; }
.r-cut::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 50%, rgba(7,5,12,.88)); }
@keyframes r-sheet { 0% { transform: translate(-50%, -80vh) rotate(-30deg) rotateX(60deg); } 100% { transform: translate(-50%, -50%) rotate(-5deg); } }
.r-sheet { position: absolute; left: 50%; top: 40%; width: min(38vw, 180px); aspect-ratio: 3 / 4; background: linear-gradient(135deg, #fff, #E6E1EE); box-shadow: 0 0 80px rgba(255,255,255,.65); animation: r-sheet 1.1s cubic-bezier(.2,.7,.2,1) both; }
.r-cta { display: block; width: 100%; min-height: 64px; border: 0; border-radius: 18px; background: linear-gradient(180deg, #FFE9A0, #F6C85F 55%, #C8962E); color: #2A1F08; font-family: inherit; font-size: 21px; font-weight: 900; letter-spacing: 3px; cursor: pointer; box-shadow: 0 5px 0 #7A5A14, 0 0 26px rgba(246,200,95,.5); }
.r-cta:active { transform: translateY(3px); }
@media (max-height: 700px) { .r-choice { min-height: 74px; } }
/* X やインスタの中で開くと 縦の画面でも高さが 500 前後。吹き出しが相棒をかくし、相手と相棒が重なっていた(2026-12-24)。相手を上げ、吹き出しは いちばん上の空いた所へ */
@media (orientation: portrait) and (max-height: 660px) { .r-foes { top: 8% !important; height: 32% !important; } .r-line[data-with-q] { bottom: auto !important; top: calc(env(safe-area-inset-top) + 6px) !important; left: 76px !important; right: 76px !important; transform: none !important; text-align: center; width: auto !important; max-width: none !important; margin: 0 auto !important; padding: 4px 8px 5px; font-size: 13.5px; line-height: 1.35; border-radius: 12px; } .r-line[data-with-q] b { font-size: 10px; line-height: 1.3; } }
`;
