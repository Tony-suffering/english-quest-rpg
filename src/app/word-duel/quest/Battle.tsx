'use client';

import { BACK } from '@/app/word-duel/backBtn';
import { useEffect, useReducer, useRef, useState } from 'react';
import { burst, confetti, cast, aura, vanish, summon, encounter, ready, ail, victory, ambient, grandEntry, type FxEl, type Air } from './Fx';
import Reels, { rollSlot, type ReelsHandle, type Sym } from '../spin/Reels';
import { HEAT, useHold, afterSpin, afterMiss, HoldLamp, JackFlash, FeverFrame } from './Pachi';
import { sigName, mvName, monName, tx, en } from './MonKit';
import { sndWarm } from './FxSound';
import Fit from '../Fit';

/**
 * 旅の戦い(2026-12-08 本人「とにかくポケモンバトルに近づけてみて」)。
 * 野生・ジム・ライバル・白紙団・団長、ぜんぶこの画面。カードの対戦(本編)へは飛ばさない。
 *   こちらは隊の先頭から3体。相手は1〜3体。たおれたら次の子、全部たおしたら勝ち
 *   自分の番: 技を選ぶ(2〜3つ) か 入れ替える(1手使う)。技を選ぶと英単語が1問出て、当てると技が決まる。外すと技は不発で、相手の一撃が重くなる
 *   強い技ほど問いが難しい(ぶつかる = 3択 / 属性の技 = 4択 / 大技 = 日本語から英語を当てる)
 *   技はLvで覚える: Lv1 ぶつかる + 属性の技 / Lv3 変化の技(やけど・回復・しびれ…属性ごとに違う) / Lv7 大技 / Lv12 属性の技が上の技に
 *   属性の相性で 1.6倍 / 0.65倍。当てたとき台が回って、3つそろうと会心(1.8倍)
 */
/** word = 仲間にしたときに札へ刻んだ言葉。その子だけの技になる(2026-12-09) */
export type BUnit = { id: string; name: string; img: string; type: string; el: string; color: string; lv: number; shiny?: boolean; word?: { id: string; w: string; j: string }; base?: Base };
/** 種族値(2026-12-09 本人「種族値とかなんもない」)。合計は進化の段と珍しさ、形は属性、系統ごとに少し揺らす */
export type Base = { hp: number; atk: number; def: number; spd: number };
const SHAPE: Record<string, [number, number, number, number]> = {
    fire: [.9, 1.25, .85, 1.0], water: [1.15, .95, 1.05, .85], grass: [1.1, .9, 1.1, .9], thunder: [.85, 1.1, .8, 1.25], ice: [.95, 1.1, .95, 1.0],
    earth: [1.15, 1.05, 1.25, .55], sky: [.9, 1.0, .8, 1.3], poison: [1.0, .95, 1.05, 1.0], dark: [.9, 1.2, .85, 1.05], spirit: [1.05, 1.0, 1.0, .95],
};
export function baseOf(m: { id: string; type: string; stage: number; stages: number; rarity: string; line: number } | undefined): Base {
    if (!m) return { hp: 75, atk: 75, def: 75, spd: 75 };
    const tot = m.rarity === 'myth' ? 640 : m.rarity === 'legend' ? 600 : m.stages === 1 ? 470 : m.stages === 2 ? [330, 480][m.stage - 1] : [300, 405, 525][m.stage - 1];
    const sh = SHAPE[m.type] || SHAPE.fire;
    let h = m.line * 2654435761 % 4294967296;
    const jit = () => { h = (h * 1103515245 + 12345) % 2147483648; return .88 + (h / 2147483648) * .24; };
    const raw = sh.map(x => x * jit());
    const sum = raw.reduce((a, b) => a + b, 0);
    const k = (m.rarity === 'partner' ? 1.05 : 1) * tot / sum;
    const [hp, atk, def, spd] = raw.map(x => Math.round(x * k));
    return { hp, atk, def, spd };
}
/** 例文を「語の前 / 語(活用形も) / 後ろ」に割る。奇数番目が語 */
const splitWord = (line: string, word: string): string[] => { const esc = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); return line.split(new RegExp('(' + esc + '\\w*)', 'i')); };
/** コンボの倍率: 2連続 1.15 → 5連続以上 1.6(上限) */
const COMBO_WORD = ['', '', 'NICE', 'GREAT', 'AWESOME', 'UNSTOPPABLE'];
export type BQ = { id: string; prompt: string; tag: string; choices: string[]; answer: string; word: string; ja: string; line?: string; lineJa?: string; rev?: boolean; fresh?: boolean };   // fresh: まだ当てたことのない語
type Eff = 'burn' | 'heal' | 'drain' | 'para' | 'freeze' | 'guard' | 'haste' | 'poison' | 'weaken' | 'power';
export type Move = { id: string; name: string; type: string; pow: number; hard: 0 | 1 | 2; eff?: Eff; note: string; cost?: number };

export const BEATS: Record<string, string[]> = { fire: ['grass', 'ice'], water: ['fire', 'earth'], grass: ['water', 'earth'], thunder: ['water', 'sky'], ice: ['sky', 'grass'], earth: ['thunder', 'poison'], sky: ['grass', 'poison'], poison: ['spirit', 'ice'], dark: ['spirit', 'sky'], spirit: ['dark', 'thunder'] };
/** 属性ごとの技。a = 属性の技 / a2 = Lv12 からの上の技 / e = 変化の技 / big = 大技 */
const T: Record<string, { a: string; a2: string; a3: string; rush: string; e: string; eff: Eff; ep: number; en: string; big: string }> = {
    fire: { a: '火花', a2: '業火', a3: '紅炎', rush: '乱れ火', e: '焦がす', eff: 'burn', ep: 30, en: 'やけどで毎ターン削る', big: '紅蓮の一節' },
    water: { a: '水しぶき', a2: '激流', a3: '大渦', rush: '連波', e: 'うるおい', eff: 'heal', ep: 0, en: '体力を4割回復', big: '大うねり' },
    grass: { a: '葉の刃', a2: '大樹の鞭', a3: '千年樹', rush: '葉の嵐', e: '吸いとる', eff: 'drain', ep: 45, en: '与えた傷の半分回復', big: '森の合唱' },
    thunder: { a: 'いなずま', a2: '雷鳴', a3: '天雷', rush: '連雷', e: 'しびれ', eff: 'para', ep: 25, en: '相手がときどき動けない', big: '落雷' },
    ice: { a: '氷つぶて', a2: '氷柱', a3: '絶対零度', rush: '氷の雨', e: '凍てつく息', eff: 'freeze', ep: 25, en: '相手の次の番を飛ばす', big: '吹雪' },
    earth: { a: '石つぶて', a2: '岩くずし', a3: '大地震', rush: '岩なだれ', e: '身を固める', eff: 'guard', ep: 0, en: '3ターン 受ける傷を半減', big: '地割れ' },
    sky: { a: '風切り', a2: '突風', a3: '天空裂', rush: '乱気流', e: '追い風', eff: 'haste', ep: 0, en: '3ターン 技の威力が1.5倍', big: '竜巻' },
    poison: { a: '毒のとげ', a2: '毒しぶき', a3: '腐蝕', rush: '毒針の雨', e: '毒霧', eff: 'poison', ep: 20, en: '毒で毎ターン削る', big: '猛毒の牙' },
    dark: { a: '闇つぶて', a2: '黒い爪', a3: '深淵', rush: '影の乱舞', e: 'おどかす', eff: 'weaken', ep: 25, en: '相手の技を弱める', big: '奈落' },
    spirit: { a: '光の粒', a2: '光の矢', a3: '天光', rush: '光の連弾', e: '祈り', eff: 'power', ep: 0, en: '力が上がり、少し回復', big: '言霊' },
};
/** 技は4つ、それぞれ役目がちがう(2026-12-09 本人「技が4つある意味もない」)
 *   属性技 = 3択。当て続けると技そのものが育つ(3連続で上の技、5連続で覚醒)
 *   連撃   = 3秒で3問。当てた数だけ殴る。全部当てたら追い打ち
 *   変化技 = 属性ごとの効果(やけど・回復・しびれ…)
 *   必殺技 = 正解で溜まる「気」を3つ使う。日本語から英語を当てる。カットイン
 */
export const GAUGE = 3;
/** 森の1ラン(forest/)から渡す加護と持ち越し。旅の戦いは渡さない */
export type Mods = { dmg?: number; taken?: number; gauge?: number; graze?: number; combo?: number; hp?: number };
/** Lv 12 で覚える別の属性の技。自分の苦手な属性に強い属性を選ぶ(1つの属性だけだと、苦手な相手には交代しか手がなかった) */
export function coverOf(type: string): string {
    const foes = Object.keys(BEATS).filter(k => BEATS[k].includes(type));
    for (const w of foes) { const c = Object.keys(BEATS).find(k => k !== type && BEATS[k].includes(w)); if (c) return c; }
    return Object.keys(BEATS).find(k => k !== type && !BEATS[type]?.includes(k)) || 'spirit';
}
export const COVER_LV = 12;
/** id = その子(m001 など)。渡すと、属性の技がその子だけの技の名前になる(2026-12-11) */
export function movesOf(type: string, lv: number, word?: { id: string; w: string; j: string }, id?: string): Move[] {
    const t = T[type] || T.fire;
    const wm: Move[] = word ? [{ id: 'word', name: word.w, type, pow: 110, hard: 0, note: `刻んだ言葉 ・ ${word.j} ・ 気1`, cost: 1 }] : [];   // 12/9 気を1つ使う(同じ語を毎回当てるだけのただの110だった)
    const typ: Move = { id: 'type', name: sigName(id, 0) || mvName(t.a), type, pow: 70, hard: 0, note: '3択 ・ 当て続けると技が育つ' };
    const rush: Move = { id: 'rush', name: mvName(t.rush), type, pow: 26, hard: 0, note: '3秒で3問 ・ 当てた数だけ殴る' };
    const eff: Move = { id: 'eff', name: mvName(t.e), type, pow: t.ep, hard: 1, eff: t.eff, note: t.en };
    const big: Move = { id: 'big', name: mvName(t.big), type, pow: 150, hard: 2, note: '気を3つ使う ・ 日本語から英語', cost: GAUGE };
    if (lv >= COVER_LV) { const c = coverOf(type), tc = T[c] || T.fire; return [...wm, typ, { id: 'cover', name: mvName(tc.a2), type: c, pow: 80, hard: 1, note: '別の属性 ・ 苦手な相手を返す' }, rush, eff, big]; }
    if (lv >= 7) return [...wm, typ, rush, eff, big];
    if (lv >= 3) return [...wm, typ, rush, eff];
    return [...wm, typ, rush];
}
/** 当て続けた数で、属性技が育つ */
export const grownOf = (type: string, combo: number, id?: string) => { const t = T[type] || T.fire, lv = combo >= 5 ? 2 : combo >= 3 ? 1 : 0; return { name: sigName(id, lv) || mvName([t.a, t.a2, t.a3][lv]), pow: [70, 88, 110][lv], lv }; };
/** Lv が lv0 → lv に上がったときに覚えた技の名前 */
export function learned(type: string, lv0: number, lv: number): string[] {
    const t = T[type] || T.fire, out: string[] = [];
    if (lv0 < 3 && lv >= 3) out.push(mvName(t.e));
    if (lv0 < 7 && lv >= 7) out.push(mvName(t.big));
    if (lv0 < COVER_LV && lv >= COVER_LV) out.push(mvName((T[coverOf(type)] || T.fire).a2));
    return out;
}

/** 次に覚える技。育ちの見通しを見せるのに使う(Lv 3 = 変化の技 / Lv 7 = 大技 / Lv 12 = 上の技) */
export function nextMove(type: string, lv: number): { lv: number; name: string; kind: string } | null {
    const t = T[type] || T.fire;
    if (lv < 3) return { lv: 3, name: mvName(t.e), kind: tx('変化の技', 'status move') };
    if (lv < 7) return { lv: 7, name: mvName(t.big), kind: tx('必殺技', 'ultimate') };
    if (lv < COVER_LV) return { lv: COVER_LV, name: mvName((T[coverOf(type)] || T.fire).a2), kind: tx('別の属性の技', 'off-type move') };
    return null;
}

type St = { dot?: { k: 'burn' | 'poison'; f: number; t: number }; para?: number; frozen?: boolean; thaw?: number; guard?: number; up?: { m: number; t: number }; down?: number };
type F = { u: BUnit; hp: number; max: number; st: St; mv: Move[]; b: Base; g: number };
const GOLD = '#F6C85F';
const serif = '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif';
const fxOf = (t: string): FxEl => (t === 'none' || !T[t] ? 'light' : (t as FxEl));
const castKind = (mv: Move): 'rush' | 'type' | 'big' => (mv.id === 'rush' ? 'rush' : mv.id === 'big' || mv.id === 'word' ? 'big' : 'type');
const tags = (s: St) => ([s.dot?.k === 'burn' && 'やけど', s.dot?.k === 'poison' && '毒', s.para && 'しびれ', s.frozen && '凍り', s.guard && '守り', s.up && '力↑', s.down && '弱り'].filter(Boolean) as string[]).map(en);

export default function Battle({ me, foe, kind, owner, bg, air, grand, types, ask, strip, onDone, say, sfx, soft, hp0, mods, skip }: {
    /** 英語をとばす: その場で勝ちにする */ skip?: boolean;
    /** こちらの体力の持ち越し(0〜1、me と同じ並び)。森の1ラン用 */
    hp0?: number[];
    mods?: Mods;
    soft?: boolean;   // 森のジム: 相手の体力の倍率を 1.2/1.5 → 1.1/1.4 に(検証の案G、コンボあり。最短で正解7割 82% / 5割 41%)
    me: BUnit[]; foe: BUnit[];
    kind: 'wild' | 'gym' | 'rival' | 'dan' | 'boss';
    owner?: string;
    bg: string;
    /** その土地の空気(背景に流す粒) */
    air?: Air;
    /** 伝説の相手(登場が長い) */
    grand?: boolean;
    types: Record<string, { ja: string; color: string }>;
    ask: (hard: 0 | 1 | 2, wordId?: string) => BQ | null;
    strip?: Sym[];
    onDone: (win: boolean, right: string[], wrong: string[], used: string[], downed: number[], left?: number, mine?: number[]) => void;
    say: (id: string) => void;
    sfx: (n: string) => void;
}) {
    const [, re] = useReducer((x: number) => x + 1, 0);
    const mk = (u0: BUnit, k: number, foeSide = false): F => {
        const u = { ...u0, name: monName(u0.id, u0.name) };
        const b = u.base || baseOf(undefined);
        const max = Math.round((20 + u.lv * 5) * k * (b.hp / 80));
        let mv = movesOf(u.type, u.lv, u.word, u.id);
        // 相手のジム・ライバル・団・団長は、Lvが低くても必殺技を持つ(気が満ちたら撃ってくる)
        if (foeSide && kind !== 'wild' && !mv.some(x => x.id === 'big')) mv = [...mv, { id: 'big', name: mvName((T[u.type] || T.fire).big), type: u.type, pow: 120, hard: 2, note: '', cost: GAUGE }];
        return { u, hp: max, max, st: {}, mv, b, g: 0 };
    };
    const B = useRef<{ me: F[]; foe: F[]; mi: number; fi: number; used: string[]; right: string[]; wrong: string[] } | null>(null);
    if (!B.current) B.current = { me: me.map((u, i) => { const x = mk(u, mods?.hp || 1); x.hp = Math.max(1, Math.round(x.max * Math.min(1, hp0?.[i] ?? 1))); x.g = Math.min(GAUGE, mods?.gauge || 0); return x; }), foe: foe.map((u, i) => mk(u, kind === 'wild' ? .8 : i === foe.length - 1 && foe.length > 1 ? (soft ? 1.4 : 1.5) : (soft ? 1.1 : 1.2), true)), mi: 0, fi: 0, used: [me[0].id], right: [], wrong: [] };
    const S = B.current;
    const [phase, setPhase] = useState<'intro' | 'menu' | 'ask' | 'act' | 'team' | 'forced' | 'end'>('intro');
    const [msg, setMsg0] = useState('');
    const setMsg = (t: string) => setMsg0(en(t));
    const [quitArm, setQuitArm] = useState(false);
    useEffect(() => { if (!quitArm) return; const t = window.setTimeout(() => setQuitArm(false), 4000); return () => window.clearTimeout(t); }, [quitArm]);
    const [q, setQ] = useState<BQ | null>(null);
    const [pick, setPick] = useState<string | null | undefined>(undefined);
    const [mvNow, setMvNow] = useState<Move | null>(null);
    const [limit, setLimit] = useState(10000);
    const [end, setEnd] = useState<'win' | 'lose' | 'flee' | null>(null);
    const [near, setNear] = useState(0);   // 惜しい負けの、相手の残り体力(%)
    const [slow] = useState(() => { try { const K = 'duel:quest:btn:v1', n = Number(localStorage.getItem(K) || 0); localStorage.setItem(K, String(n + 1)); return n < 2; } catch { return false; } });
    const alive = useRef(true), started = useRef(false), done = useRef(false);
    const answerRef = useRef<((c: string | null) => void) | null>(null);
    const goOn = useRef<(() => void) | null>(null);   // 外したときの例文を読み終えたら押す
    const timer = useRef<number | null>(null);
    const reels = useRef<ReelsHandle | null>(null);
    const meRef = useRef<HTMLImageElement | null>(null), foeRef = useRef<HTMLImageElement | null>(null), rootRef = useRef<HTMLDivElement | null>(null);
    /** 正解の瞬間: 当てた英単語を大きく打ち出す(2026-12-09 本人「バトルのときの演出とかも英語にも工夫して」)。fresh は初めて当てた語 */
    const [stamp, setStamp] = useState<{ n: number; w: string; j: string; fresh: boolean; combo: number; grade: number } | null>(null);
    /** 答えの速さの判定: 0 NICE / 1 GREAT / 2 EXCELLENT(威力 x1.2) */
    const gradeRef = useRef(0);
    const [bold, setBold] = useState(false);
    const intentRef = useRef<Move | null>(null);
    const [intent, setIntent] = useState<Move | null>(null);
    const boldRef = useRef(false); boldRef.current = bold;
    // 連続正解(コンボ): 当て続けるほど威力が上がる。外すと0に戻る。知っている語が多いほど強い、をそのまま手応えにする(2026-12-09 面白さの係)
    const combo = useRef(0);
    const comboM = (n: number) => n <= 1 ? 1 : Math.min(mods?.combo ? 1.6 + (mods.combo - 1) * .8 : 1.6, 1 + (n - 1) * .15 * (mods?.combo || 1));
    const qn = useRef(0);   // 出題の番号(保留の鍵)
    const [comboNow, setComboNow] = useState(0);
    // 保留(Pachi.tsx): 問題ごとに点き、考えている間に色が上がる。当てたら、その色の確率で台がまわる
    const hold = useHold(phase === 'ask' && q ? `${q.id}:${qn.current}` : null, comboNow, sfx);
    const holdRef = useRef(hold); holdRef.current = hold;
    const heatNow = useRef(0);
    const [jackN, setJackN] = useState(0);   // 大当たりの演出
    /** 必殺技のカットイン */
    const [cut, setCut] = useState<{ n: number; img: string; name: string; color: string; foe: boolean } | null>(null);
    const [rushN, setRushN] = useState<{ i: number; hits: number } | null>(null);
    const sleep = (ms: number) => new Promise<void>(r => { window.setTimeout(() => { if (alive.current) r(); }, ms); });
    /** ヒットストップ: 当たった瞬間、動いている演出をぜんぶ止める。軽い 60ms / 重い 120ms / 会心・とどめ・必殺 250ms */
    const hitStop = async (dmg: number, max: number, heavy: boolean) => {
        const ms = heavy || dmg >= max * .35 ? 250 : dmg >= max * .15 ? 120 : 60;
        const an = document.getAnimations().filter(a => a.playState === 'running');
        an.forEach(a => { try { a.pause(); } catch { /* 止められない演出は流す */ } });
        rootRef.current?.animate([{ filter: 'brightness(1.9) contrast(1.15)' }, { filter: 'none' }], { duration: ms + 140, easing: 'ease-out' });
        await new Promise<void>(r => window.setTimeout(r, ms));
        an.forEach(a => { try { a.play(); } catch { /* 同上 */ } });
    };
    const tell = async (t: string, ms = 850) => { setMsg(t); await sleep(ms); };
    const M = () => S.me[S.mi], E = () => S.foe[S.fi];
    // 手もとの確認用(localhost だけ): 演出を1つずつ呼べるようにする
    useEffect(() => { if (window.location.hostname === 'localhost') (window as unknown as { __fx?: unknown }).__fx = { cast, aura, vanish, summon, encounter, ready, ail, victory, ambient, grandEntry, me: meRef, foe: foeRef }; });
    const ownerOf = owner ? `${owner}は` : '';

    const finish = (k: 'win' | 'lose' | 'flee') => {
        if (done.current) return; done.current = true;
        if (timer.current) window.clearTimeout(timer.current);
        setEnd(k); setPhase('end'); setQ(null); sfx(k === 'win' ? 'win' : 'end');
        if (k === 'win') { victory(meRef.current, fxOf(M().u.type), kind !== 'wild'); window.setTimeout(() => confetti(fxOf(M().u.type), 40), 200); }
        else if (k === 'lose') rootRef.current?.animate([{ filter: 'none' }, { filter: 'grayscale(.9) brightness(.62)' }], { duration: 900, fill: 'forwards', easing: 'ease-out' });
        // 惜しい負け(2026-12-09 アディクティブに): 相手が最後の1体で、体力が3割5分以下なら「あと一撃」
        const alive = S.foe.filter(x => x.hp > 0), left = alive.length === 1 ? alive[0].hp / alive[0].max : 1;
        if (k === 'lose' && left <= .35) setNear(Math.max(1, Math.round(left * 100)));
        window.setTimeout(() => onDone(k === 'win', S.right, S.wrong, S.used, S.foe.filter(x => x.hp <= 0).map(x => x.u.lv), left, S.me.map(x => x.hp / x.max)), k === 'win' ? 1500 : k === 'lose' && left <= .35 ? 2300 : 1300);
    };
    useEffect(() => { if (skip && !done.current) finish('win'); }, [skip]);   // eslint-disable-line react-hooks/exhaustive-deps
    const mult = (mt: string, target: string) => (mt === 'none' ? 1 : BEATS[mt]?.includes(target) ? 1.6 : BEATS[target]?.includes(mt) ? .65 : 1);
    const hit = (a: F, d: F, mv: Move, crit: boolean, scale: number) => {
        const m = mult(mv.type, d.u.type);
        if (mods) scale *= (S.me.includes(a) ? mods.dmg || 1 : 1) * (S.me.includes(d) ? mods.taken || 1 : 1);
        const raw = (mv.pow / 10) * (2 + a.u.lv * .6) * m * Math.pow(a.b.atk / d.b.def, .6) * (a.st.up?.m || 1) * (a.st.down ? .7 : 1) * (crit ? 1.8 : 1) * (.9 + Math.random() * .2) * scale * (d.st.guard ? .5 : 1);
        const dmg = Math.max(1, Math.round(raw));
        d.hp = Math.max(0, d.hp - dmg);
        return { dmg, m };
    };
    const applyEff = (a: F, d: F, mv: Move, dealt: number, mine: boolean): string => {
        const heal = (n: number) => { a.hp = Math.min(a.max, a.hp + Math.round(n)); };
        switch (mv.eff) {
            case 'burn': if (d.hp > 0 && !d.st.dot) { d.st.dot = { k: 'burn', f: .1, t: 4 }; return `${d.u.name}は やけどを負った`; } return '';
            case 'poison': if (d.hp > 0 && !d.st.dot) { d.st.dot = { k: 'poison', f: .125, t: 5 }; return `${d.u.name}に 毒がまわった`; } return '';
            case 'heal': heal(a.max * .4); return `${a.u.name}の 体力が回復した`;
            case 'drain': heal(dealt / 2); return `${a.u.name}は 体力を吸いとった`;
            case 'para': if (d.hp > 0) { d.st.para = 3; return mine ? `${d.u.name}は しびれた` : `${d.u.name}は しびれた ・ 持ち時間が半分`; } return '';
            case 'freeze': if (d.hp > 0) { if (mine && d.st.thaw) return `${d.u.name}は 凍りかけて すぐ溶けた`; if (mine) d.st.frozen = true; else d.st.para = 2; return mine ? `${d.u.name}は 凍りついた` : `${d.u.name}は 凍えた ・ 持ち時間が半分`; } return '';
            case 'guard': a.st.guard = 3; return `${a.u.name}は 守りを固めた`;
            case 'haste': a.st.up = { m: 1.5, t: 3 }; return `${a.u.name}は 追い風に乗った`;
            case 'power': a.st.up = { m: 1.3, t: 4 }; heal(a.max * .2); return `${a.u.name}に 力がみなぎった`;
            case 'weaken': if (d.hp > 0) { d.st.down = 3; return `${d.u.name}は おびえた`; } return '';
            default: return '';
        }
    };
    const effect = async (mlt: number, crit: boolean) => { if (crit) await tell('会心の一撃', 600); if (mlt > 1) await tell('効果ばつぐん', 600); else if (mlt < 1) await tell('効きはいまひとつ', 600); };

    const cutIn = async (x: F, name: string, foe: boolean) => {
        setCut({ n: Date.now(), img: x.u.img, name, color: x.u.color, foe }); sfx('win');
        await sleep(1150); setCut(null);
    };
    /** 相手の番。pen = こちらが外した(相手の一撃が重い) */
    /** 相手の次の手(12/9 先に見せる。見えていれば交代や本気で読み合いになる) */
    const pickFoe = (g: number): Move => {
        const f = E();
        const bigMv = g >= GAUGE ? f.mv.find(x => x.id === 'big') : undefined;
        const effMv = f.mv.find(x => x.eff), atk = f.mv.filter(x => x.pow > 0 && !x.eff && !x.cost);
        const useEff = effMv && Math.random() < .28 && !(effMv.eff === 'heal' && f.hp > f.max * .6) && !(effMv.eff === 'guard' && f.st.guard) && !((effMv.eff === 'haste' || effMv.eff === 'power') && f.st.up);
        return bigMv || (useEff && effMv ? effMv : atk[Math.floor(Math.random() * atk.length)] || f.mv[0]);
    };
    const foeAct = async (pen: boolean) => {
        const f = E(), m = M();
        const plan = intentRef.current; intentRef.current = null; setIntent(null);
        if (f.st.frozen) { f.st.frozen = false; f.st.thaw = 2; re(); await tell(`${f.u.name}は 凍りついて動けない`); return; }
        if (f.st.para && Math.random() < .4) { await tell(`${f.u.name}は しびれて動けない`); return; }
        f.g = Math.min(GAUGE, f.g + 1);
        let mv = plan && f.mv.includes(plan) && !(plan.id === 'big' && f.g < GAUGE) ? plan : pickFoe(f.g);
        const bigMv = mv.id === 'big' && f.g >= GAUGE ? mv : undefined;
        if (mv.id === 'rush') mv = { ...mv, pow: 60 };
        if (bigMv) { f.g = 0; await cutIn(f, mv.name, true); }
        await tell(`${f.u.name}の ${mv.name}`, 520);
        let dealt = 0, mlt = 1;
        if (mv.pow > 0) {
            const r = hit(f, m, mv, false, (kind === 'wild' ? .6 : .85) * (pen ? 1.3 : 1)); dealt = r.dmg; mlt = r.m;
            // 当たる瞬間まで待ってから、体力の棒を減らす
            const t = cast(castKind(mv), foeRef.current, meRef.current, fxOf(mv.type), { power: mv.pow >= 80 ? 3 : 2, text: `-${dealt}`, hurt: true, root: rootRef.current, name: mv.name, img: f.u.img, eff: mlt > 1 ? 1 : mlt < 1 ? -1 : 0, kill: m.hp <= 0, mon: mv.id === 'cover' ? undefined : f.u.id, tier: mv.pow >= 80 ? 3 : 2 });
            await sleep(t); re(); await hitStop(dealt, m.max, !!bigMv || m.hp <= 0);
            await sleep(560); await effect(mlt, false);
        }
        const em = applyEff(f, m, mv, dealt, false);
        if (em) { aura(mv.eff || '', foeRef.current, meRef.current, fxOf(mv.type)); re(); await tell(em, 900); }
    };
    const foeDown = async (): Promise<boolean> => {
        const f = E();
        if (foeRef.current) burst(foeRef.current, fxOf(M().u.type), 3, en('とどめ')); vanish(foeRef.current, fxOf(f.u.type)); sfx('win');
        await tell(`${f.u.name}は 倒れた`, 950);
        if (S.fi + 1 < S.foe.length) { S.fi += 1; re(); window.setTimeout(() => summon(foeRef.current, fxOf(E().u.type)), 60); await tell(`${ownerOf} ${E().u.name}を くり出した`, 950); return true; }
        finish('win'); return false;
    };
    const meDown = async (): Promise<boolean> => {
        vanish(meRef.current, fxOf(M().u.type));
        await tell(`${M().u.name}は 倒れた`, 950);
        if (S.me.some(x => x.hp > 0)) { setPhase('forced'); setMsg('次に出す子を えらべ'); return false; }
        finish('lose'); return false;
    };
    const toMenu = () => { if (done.current) return; const f = E(); if (f.hp > 0) { intentRef.current = pickFoe(Math.min(GAUGE, f.g + 1)); setIntent(intentRef.current); } setPhase('menu'); setMsg(`${M().u.name}は どうする？`); };
    /** 1ターンのしめ: 相手の番 → やけど・毒 → 次の番へ */
    const endTurn = async (pen: boolean, foeDone = false) => {
        if (E().hp <= 0) { if (await foeDown()) toMenu(); return; }
        if (!foeDone) await foeAct(pen);
        if (M().hp <= 0) { await meDown(); return; }
        for (const x of [M(), E()]) {
            if (x.st.dot && x.hp > 0) { const d = Math.max(1, Math.ceil(x.max * x.st.dot.f)); x.hp = Math.max(0, x.hp - d); const w = x.st.dot.k === 'burn' ? 'やけど' : '毒'; x.st.dot.t -= 1; if (x.st.dot.t <= 0) delete x.st.dot; re(); await tell(`${x.u.name}は ${w}で 体力が減った`, 650); }
            if (x.st.para) { x.st.para -= 1; if (!x.st.para) delete x.st.para; }
            if (x.st.guard) { x.st.guard -= 1; if (!x.st.guard) delete x.st.guard; }
            if (x.st.down) { x.st.down -= 1; if (!x.st.down) delete x.st.down; }
            if (x.st.thaw) { x.st.thaw -= 1; if (!x.st.thaw) delete x.st.thaw; }
            if (x.st.up) { x.st.up.t -= 1; if (x.st.up.t <= 0) delete x.st.up; }
        }
        // やけど・毒で両方が同時に倒れたら、相手の次を出したあと、こちらの交代も必ず通す(体力0の子で技を選べていた)
        if (E().hp <= 0) { const more = await foeDown(); if (!more || done.current) return; if (M().hp <= 0) { await meDown(); return; } toMenu(); return; }
        if (M().hp <= 0) { await meDown(); return; }
        if (E().g >= GAUGE && E().mv.some(x => x.id === 'big')) await tell(`${E().u.name}は 必殺技の構えに入った`, 900);
        toMenu();
    };
    /** 1問出して答えを待つ。true=当てた / false=外した / null=やめた。問題が出せないときは true */
    const quiz = async (mv: Move, label: string, lim0: number, quick: boolean, wordId?: string): Promise<boolean | null> => {
        const m = M();
        const qq = ask(mv.hard, wordId);
        if (!qq) return true;
        const lim = (slow && !quick ? 20000 : lim0) * (m.st.para ? .5 : 1);
        qn.current += 1; setLimit(lim); setMvNow(mv); setQ(qq); setPick(undefined); setPhase('ask'); setMsg(label);
        if (!qq.rev) window.setTimeout(() => { if (alive.current) say(qq.id); }, quick ? 0 : 250);
        const t0 = performance.now();
        const c = await new Promise<string | null>(res => { answerRef.current = res; const tmo = () => { if (document.hidden) { timer.current = window.setTimeout(tmo, lim); return; } res(null); }; timer.current = window.setTimeout(tmo, lim + 250); });
        if (timer.current) { window.clearTimeout(timer.current); timer.current = null; }
        answerRef.current = null;
        if (!alive.current || done.current) return null;
        setPick(c); const ok = c === qq.answer; heatNow.current = holdRef.current?.fin ?? 0; if (!ok) afterMiss();
        combo.current = ok ? combo.current + 1 : 0; setComboNow(combo.current);
        if (ok) m.g = Math.min(GAUGE, m.g + 1);
        const took = (performance.now() - t0) / lim;
        gradeRef.current = ok ? (took < .3 ? 2 : took < .6 ? 1 : 0) : 0;
        (ok ? S.right : S.wrong).push(qq.id); sfx(ok ? 'strike' : 'die');
        if (qq.rev) say(qq.id);
        if (ok && !quick) { const n = Date.now(); setStamp({ n, w: qq.word, j: qq.ja, fresh: !!qq.fresh, combo: combo.current, grade: gradeRef.current }); if (combo.current >= 3) window.setTimeout(() => sfx('strike'), 180); if (qq.fresh) window.setTimeout(() => sfx('win'), 260); window.setTimeout(() => setStamp(s => s && s.n === n ? null : s), qq.fresh ? 1500 : 1000); }
        // 外したら、例文を全文と訳で読ませる。押すまで待つ(最長7秒)。外したときが一番覚えるところ(2026-12-09 本質)
        if (!ok && qq.line && !quick) { await new Promise<void>(res => { const t = window.setTimeout(() => { goOn.current = null; res(); }, 7000); goOn.current = () => { window.clearTimeout(t); goOn.current = null; res(); }; }); if (!alive.current) return null; }
        else await sleep(quick ? (ok ? 260 : 900) : ok ? (qq.fresh ? 1100 : 620) : 1900);
        re();
        return ok;
    };
    /** 素早さが上なら相手が先に動く(凍っていたら動けない) */
    const foeFirst = () => E().b.spd > M().b.spd && E().hp > 0;
    const doMove = async (mv0: Move) => {
        if (phase !== 'menu' || done.current) return;
        const m = M();
        if (mv0.cost && m.g < mv0.cost) { sfx('ward'); setMsg(`気が足りない(${m.g} / ${mv0.cost}) ・ 当てるたびに 1つ溜まる`); return; }
        let mv = mv0;
        if (mv0.id === 'type') { const g = grownOf(m.u.type, combo.current, m.u.id); mv = { ...mv0, name: g.name, pow: g.pow }; }
        // 本気: 日本語から英語で答える。当てれば威力 x1.5(初めての人は3択のまま、慣れた人は上を狙える)
        if (boldRef.current && mv.id !== 'rush' && mv.hard < 2) mv = { ...mv, hard: 2, pow: Math.round(mv.pow * 1.5), name: tx(`本気の${mv.name}`, `All-Out ${mv.name}`) };
        ready(meRef.current, fxOf(mv.type));
        // 連撃: 3秒で3問。当てた数だけ殴る
        if (mv.id === 'rush') {
            let hits = 0; const g0 = m.g;
            for (let i = 0; i < 3; i++) {
                setRushN({ i, hits });
                const r = await quiz(mv, `${m.u.name}の ${mv.name} ・ ${i + 1} / 3 ・ 3秒`, 3000, true);
                if (r === null) return;
                if (r) hits++;
                setRushN({ i: i + 1, hits });
            }
            m.g = Math.min(GAUGE, g0 + (hits ? 1 : 0));   // 12/9 連撃で気が3つ溜まり、連撃→必殺の一択になっていた
            setRushN(null); setPhase('act'); setQ(null);
            const first = foeFirst();
            if (first) { await foeAct(false); if (M().hp <= 0) { await meDown(); return; } }
            if (!hits) { await tell(`${m.u.name}の ${mv.name}は 1発も当たらなかった`, 800); await endTurn(false, first); return; }
            const f = E(), n = hits === 3 ? 4 : hits;
            await tell(hits === 3 ? `${m.u.name}の ${mv.name} ・ 全部当てた ・ 追い打ち` : `${m.u.name}の ${mv.name} ・ ${hits}発`, 480);
            for (let k = 0; k < n && f.hp > 0; k++) {
                const last = k === n - 1;
                const r = hit(m, f, { ...mv, pow: mv.pow * (1 + k * .2) * (hits === 3 && last ? 1.6 : 1) }, false, comboM(combo.current));
                const t = cast(last && hits === 3 ? 'type' : 'rush', meRef.current, foeRef.current, fxOf(mv.type), { mon: m.u.id, tier: 2, power: Math.min(3, k + 1), text: `${k + 1} HIT -${r.dmg}`, root: rootRef.current, name: k === 0 ? mv.name : undefined, img: m.u.img, eff: r.m > 1 ? 1 : r.m < 1 ? -1 : 0, kill: f.hp <= 0 });
                await sleep(Math.round(t * (last ? 1 : .55))); re();
            }
            await sleep(420);
            await endTurn(false, first);
            return;
        }
        const ok = await quiz(mv, `${m.u.name}の ${mv.name} ・ 正解で発動`, mv.hard === 2 ? 12000 : 9000, false, mv.id === 'word' ? m.u.word?.id : undefined);
        if (ok === null) return;
        if (mv.cost) m.g = Math.max(0, m.g - mv.cost);
        setPhase('act'); setQ(null);
        const first = foeFirst();
        if (first) { await foeAct(false); if (M().hp <= 0) { await meDown(); return; } }
        // 外した: かすり傷(3割)は入る。気は減らない。受ける傷の上乗せ(1.3倍)もやめた(12/10 外すと4つ失っていた。残すのは「技の効果が出ない」と「連続が切れる」だけ)
        if (!ok) {
            if (mv.cost) m.g = Math.min(GAUGE, m.g + mv.cost);
            const f0 = E();
            if (mv.pow > 0 && f0.hp > 0) {
                const r = hit(m, f0, { ...mv, pow: mv.pow * (mods?.graze ?? .3) }, false, 1);
                await tell(`${m.u.name}の ${mv.name}は かすっただけ`, 420);
                const t = cast('tackle', meRef.current, foeRef.current, fxOf(mv.type), { power: 1, text: en(`かすり -${r.dmg}`), root: rootRef.current, img: m.u.img, eff: 0 });
                await sleep(t); re(); await sleep(380);
            } else await tell(`${m.u.name}の ${mv.name}は 失敗した`, 800);
            await endTurn(false, first); return;
        }
        const f = E();
        if (mv.id === 'big') await cutIn(m, mv.name, false);
        ready(meRef.current, fxOf(mv.type), true);
        await tell(`${m.u.name}の ${mv.name}`, 420);
        let dealt = 0;
        if (mv.pow > 0) {
            let crit = false;   // 12/9 必殺技は必ず会心だった。会心は下の回転で決める
            let reach = false;
            if (!crit && strip && strip.length >= 2 && reels.current) { const H = HEAT[heatNow.current]; const res = rollSlot(strip, H.pj, H.pr, strip[0]); await reels.current.run(res, true); crit = res.kind === 'jack'; reach = res.kind === 'reach'; afterSpin(crit); if (crit) { setJackN(Date.now()); sfx('win'); await sleep(900); } }
            // リーチ止まりでも 1.2倍(外れても手応えが残る)
            const r = hit(m, f, mv, crit, comboM(combo.current) * (reach ? 1.2 : 1) * (gradeRef.current === 2 ? 1.2 : gradeRef.current === 1 ? 1.1 : 1)); dealt = r.dmg;
            const t = cast(castKind(mv), meRef.current, foeRef.current, fxOf(mv.type), { power: crit || mv.pow >= 80 ? 3 : mv.pow >= 60 ? 2 : 1, text: crit ? en(`会心 -${dealt}`) : `-${dealt}`, mon: mv.id === 'cover' ? undefined : m.u.id, tier: mv.id === 'type' ? (mv.pow >= 110 ? 3 : mv.pow >= 88 ? 2 : 1) : undefined, root: rootRef.current, name: mv.name, img: m.u.img, eff: r.m > 1 ? 1 : r.m < 1 ? -1 : 0, crit, kill: f.hp <= 0 });
            await sleep(t); re(); await hitStop(dealt, f.max, crit || !!mv.cost || f.hp <= 0);
            await sleep(560); await effect(r.m, crit);
        }
        const em = applyEff(m, f, mv, dealt, true);
        if (em) { aura(mv.eff || '', meRef.current, foeRef.current, fxOf(mv.type)); re(); await tell(em, 900); }
        await endTurn(false, first);
    };
    const swap = async (i: number) => {
        if (done.current || i === S.mi || S.me[i].hp <= 0) return;
        const forced = phase === 'forced';
        if (!forced && phase !== 'team') return;
        setPhase('act');
        const old = M().u.name;
        S.mi = i; if (!S.used.includes(M().u.id)) S.used.push(M().u.id); re(); sfx('draw'); window.setTimeout(() => summon(meRef.current, fxOf(M().u.type)), 60);
        await tell(forced ? `いけっ ${M().u.name}` : `${old}を戻して、${M().u.name}を出した`, 850);
        if (forced) toMenu(); else await endTurn(false);
    };
    const answer = (c: string) => { if (pick === undefined && answerRef.current) answerRef.current(c); };

    // かかっている状態は、粒でずっと見せる
    useEffect(() => {
        const iv = window.setInterval(() => {
            if (done.current || document.hidden) return;
            if (air) ambient(air);
            for (const [x, r] of [[M(), meRef], [E(), foeRef]] as const) {
                if (!x || x.hp <= 0) continue;
                if (x.st.dot) ail(r.current, x.st.dot.k);
                if (x.st.frozen) ail(r.current, 'frozen'); else if (x.st.para && Math.random() < .6) ail(r.current, 'para');
            }
        }, 420);
        return () => window.clearInterval(iv);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    useEffect(() => {
        alive.current = true;
        if (started.current) return; started.current = true;
        void (async () => {
            sndWarm();
            const t0 = encounter(fxOf(E().u.type), kind !== 'wild' || !!grand);
            if (grand) { await sleep(Math.max(0, t0 - 300)); await sleep(grandEntry(foeRef.current, fxOf(E().u.type), rootRef.current) - 300); }
            else { window.setTimeout(() => summon(foeRef.current, fxOf(E().u.type)), Math.max(120, t0 - 240)); await sleep(Math.max(0, t0 - 380)); }
            await tell(kind === 'wild' ? `野生の ${E().u.name}が あらわれた` : `${owner || '相手'}が 勝負をしかけてきた`, 1000);
            if (kind !== 'wild') await tell(`${ownerOf} ${E().u.name}を くり出した`, 900);
            summon(meRef.current, fxOf(M().u.type));
            await tell(`いけっ ${M().u.name}`, 700);
            toMenu();
        })();
        return () => { alive.current = false; if (timer.current) window.clearTimeout(timer.current); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const m = M(), f = E();
    const answered = pick !== undefined, ok = answered && pick === q?.answer;
    const bar = (x: F, num: boolean) => {
        const p = x.hp / x.max, c = p > .5 ? '#22C55E' : p > .2 ? '#EAB308' : '#EF4444';
        return (
            <div data-bt-plate style={{ minWidth: 0, flex: 1, padding: '7px 10px 8px', borderRadius: 12, background: 'rgba(11,9,7,.86)', border: `1px solid ${p <= .2 && x.hp > 0 ? '#EF4444' : x.u.color}`, boxShadow: '0 6px 16px rgba(0,0,0,.5)', animation: p <= .2 && x.hp > 0 ? 'bt-danger 1s ease-in-out infinite' : undefined }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                    <span style={{ fontWeight: 900, fontSize: 14.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{x.u.name}</span>
                    <span style={{ fontSize: 11, fontWeight: 800, color: x.u.color }}>{en(x.u.el)}</span>
                    <span style={{ marginLeft: 'auto', fontSize: 11.5, color: '#E8D9A8', fontWeight: 800 }}>Lv {x.u.lv}</span>
                </div>
                <div style={{ position: 'relative', height: 9, borderRadius: 5, background: 'rgba(255,246,200,.16)', overflow: 'hidden', marginTop: 5 }}>
                    <div aria-hidden style={{ position: 'absolute', inset: 0, width: `${p * 100}%`, background: '#FFF6C8', transition: 'width .7s .45s ease-in' }} />
                    <div data-bt-hp={Math.round(p * 100)} style={{ position: 'absolute', inset: 0, width: `${p * 100}%`, background: `linear-gradient(180deg, rgba(255,255,255,.45), transparent 45%), ${c}`, transition: 'width .25s ease-out, background .3s' }} />
                </div>
                <div style={{ display: 'flex', gap: 4, marginTop: 4, minHeight: 15, alignItems: 'center' }}>
                    <span data-bt-gauge={x.g} title={en('気: 当てるたびに1つ。3つで必殺技')} style={{ display: 'inline-flex', alignItems: 'center', gap: 2, marginRight: 2 }}>
                        <span style={{ fontSize: 10, fontWeight: 900, color: x.g >= GAUGE ? '#FDE68A' : '#C9BB94' }}>{en('気')}</span>
                        {Array.from({ length: GAUGE }, (_, i) => <span key={i} style={{ width: 9, height: 9, transform: 'rotate(45deg)', borderRadius: 2, border: `1px solid ${x.u.color}`, background: i < x.g ? (x.g >= GAUGE ? '#FDE68A' : x.u.color) : 'transparent', boxShadow: x.g >= GAUGE ? '0 0 8px #FDE68A' : 'none', animation: x.g >= GAUGE ? 'bt-low 1s ease-in-out infinite' : undefined }} />)}
                    </span>
                    <span style={{ fontSize: 10, fontWeight: 900, color: '#C9BB94' }}>{en('速')} {x.b.spd}</span>
                    {tags(x.st).map(t => <span key={t} style={{ fontSize: 10, fontWeight: 900, padding: '0 6px', borderRadius: 99, background: 'rgba(185,28,28,.85)', color: '#fff' }}>{t}</span>)}
                    {num && <span style={{ marginLeft: 'auto', fontSize: 11.5, fontWeight: 800, color: '#E8D9A8' }}>{x.hp} / {x.max}</span>}
                </div>
            </div>
        );
    };
    /** 状態異常の色: 本体の形で抜いた色の膜をかぶせる(やけど=赤 / 毒=紫 / 凍り=水色 / しびれ=黄の点滅 / 守り=金のふち) */
    const tint = (x: F, flip: boolean) => {
        const c = x.st.frozen ? '#7DD3FC' : x.st.dot?.k === 'burn' ? '#F97316' : x.st.dot?.k === 'poison' ? '#A855F7' : x.st.para ? '#FDE047' : x.st.down ? '#312E81' : x.st.guard ? '#F6C85F' : x.st.up ? '#FB7185' : '';
        if (!c || x.hp <= 0) return null;
        return <div aria-hidden data-bt-tint style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: c, mixBlendMode: 'color', WebkitMaskImage: `url(${x.u.img})`, maskImage: `url(${x.u.img})`, WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat', WebkitMaskPosition: 'center', maskPosition: 'center', transform: flip ? 'scaleX(-1)' : undefined, animation: x.st.para && !x.st.frozen && !x.st.dot ? 'bt-flick .5s steps(2) infinite' : 'bt-tint 1.6s ease-in-out infinite' }} />;
    };
    const dots = (a: F[]) => <span style={{ display: 'inline-flex', gap: 4 }}>{a.map((x, i) => <span key={i} style={{ width: 11, height: 11, borderRadius: '50%', border: `2px solid ${GOLD}`, background: x.hp > 0 ? GOLD : 'transparent', opacity: x.hp > 0 ? 1 : .45 }} />)}</span>;
    const btn: React.CSSProperties = { border: '2px solid rgba(246,200,95,.75)', borderRadius: 14, background: 'linear-gradient(180deg, rgba(42,31,8,.96), rgba(20,14,4,.98))', color: '#fff', fontFamily: 'inherit', cursor: 'pointer', textAlign: 'left', padding: '10px 12px' };

    return (
        <Fit h={560} z={115}>
        <div data-battle data-phase={phase} data-miss={answered && !ok && q?.line && !rushN ? '' : undefined} data-many={m.mv.length >= 5 ? '' : undefined} style={{ position: 'fixed', inset: 0, zIndex: 115, overflow: 'hidden', color: '#FFF8E2', fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif', animation: 'bt-in .25s ease-out both' }}>
            <style>{CSS}</style>
            <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${bg})`, backgroundSize: 'cover', backgroundPosition: '50% 38%', filter: 'brightness(.96) saturate(1.08)' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(8,6,2,.42), rgba(8,6,2,0) 9%, rgba(8,6,2,0) 50%, rgba(8,6,2,.72) 64%, rgba(8,6,2,.95) 76%)' }} />
            {m.hp > 0 && m.hp / m.max <= .25 && !end && <div aria-hidden data-bt-low style={{ position: 'absolute', inset: 0, zIndex: 3, pointerEvents: 'none', boxShadow: 'inset 0 0 130px 34px rgba(220,38,38,.6)', animation: 'bt-low 1.05s ease-in-out infinite' }} />}
            <div aria-hidden style={{ position: 'absolute', inset: 0, zIndex: 60, background: '#07060c', pointerEvents: 'none', animation: 'bt-cover 200ms linear both' }} />
            {stamp && (
                <div key={stamp.n} data-bt-stamp aria-hidden style={{ position: 'absolute', left: 0, right: 0, top: '26%', zIndex: 55, pointerEvents: 'none', textAlign: 'center', padding: '14px 0 16px', background: 'linear-gradient(90deg, rgba(8,6,2,0), rgba(8,6,2,.78) 18%, rgba(8,6,2,.78) 82%, rgba(8,6,2,0))', animation: 'bt-up .2s both' }}>
                    <div data-bt-grade={stamp.grade} style={{ fontFamily: 'Arial Black, Arial, sans-serif', fontStyle: 'italic', fontSize: stamp.grade === 2 ? 30 : stamp.grade === 1 ? 24 : 19, letterSpacing: 2, marginBottom: 4, color: stamp.grade === 2 ? '#FDE68A' : stamp.grade === 1 ? '#7DD3FC' : '#E2E8F0', WebkitTextStroke: '1.5px #000', paintOrder: 'stroke fill', textShadow: stamp.grade === 2 ? '0 0 22px #F59E0B, 0 3px 0 #000' : '0 3px 0 #000', animation: 'bt-grade .18s cubic-bezier(.2,1.6,.4,1) both' }}>{['NICE', 'GREAT', 'EXCELLENT'][stamp.grade]}{stamp.grade > 0 && <span style={{ fontSize: 12, fontStyle: 'normal', marginLeft: 6 }}>{en('威力 x')}{stamp.grade === 2 ? '1.2' : '1.1'}</span>}</div>
                    {stamp.grade === 2 && <div aria-hidden style={{ position: 'absolute', left: '50%', top: '30%', width: 40, height: 40, margin: '-20px 0 0 -20px', borderRadius: '50%', border: '3px solid #FDE68A', animation: 'bt-ringx .5s ease-out both', pointerEvents: 'none' }} />}
                    {stamp.fresh && <div style={{ display: 'inline-block', marginBottom: 6, padding: '3px 14px', borderRadius: 99, background: 'linear-gradient(180deg, #F6C85F, #B8941E)', color: '#2A1F08', fontSize: 12, fontWeight: 900, letterSpacing: 3, boxShadow: `0 0 18px ${GOLD}`, animation: 'bt-new .5s cubic-bezier(.2,1.5,.4,1) both' }}>NEW WORD ・ {en('ことば +1')}</div>}
                    <div style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 900, fontStyle: 'italic', fontSize: `min(64px, 15vw, ${Math.round(150 / Math.max(6, stamp.w.length + 1))}vw)`, lineHeight: 1, whiteSpace: 'nowrap', color: '#FFF8E2', letterSpacing: 1, textShadow: `0 0 22px ${stamp.fresh ? GOLD : '#FFFFFF'}, 0 4px 0 #000`, animation: 'bt-stamp .5s cubic-bezier(.2,1.4,.4,1) both' }}>{stamp.w}!</div>
                    <div style={{ marginTop: 4, fontSize: 14, fontWeight: 800, color: '#FFF6C8', textShadow: '0 2px 4px #000', animation: 'bt-up .3s .15s both' }}>{stamp.j}</div>
                    {stamp.combo >= 2 && <div data-bt-combo style={{ marginTop: 6, fontFamily: 'Arial Black, Arial, sans-serif', fontStyle: 'italic', fontSize: stamp.combo >= 5 ? 22 : 18, letterSpacing: 1, color: stamp.combo >= 5 ? '#FDE68A' : '#86EFAC', textShadow: '0 0 12px rgba(0,0,0,.9), 0 2px 0 #000', animation: 'bt-new .35s .2s both' }}>{COMBO_WORD[Math.min(5, stamp.combo)]} {stamp.combo} COMBO <span style={{ fontSize: 12, fontStyle: 'normal', fontFamily: 'inherit' }}>{en('威力 x')}{comboM(stamp.combo).toFixed(2).replace(/0$/, '')}</span></div>}
                </div>
            )}
            <JackFlash n={jackN} sub={en('会心 ・ 確変 3回')} /><FeverFrame />
            {cut && (
                <div key={cut.n} data-bt-cut aria-hidden style={{ position: 'absolute', inset: 0, zIndex: 70, pointerEvents: 'none', overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', inset: 0, background: cut.foe ? 'rgba(60,0,0,.55)' : 'rgba(0,0,0,.55)', animation: 'bt-cutbg 1.15s ease-out both' }} />
                    <div style={{ position: 'absolute', left: '-20%', right: '-20%', top: '30%', height: '34%', transform: 'rotate(-9deg)', background: `linear-gradient(90deg, transparent, ${cut.color} 12%, #fff 50%, ${cut.color} 88%, transparent)`, boxShadow: `0 0 60px ${cut.color}`, animation: 'bt-cutband 1.15s cubic-bezier(.2,1,.3,1) both' }}>
                        <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(90deg, rgba(255,255,255,.0) 0 18px, rgba(255,255,255,.35) 18px 20px)', animation: 'bt-speed .25s linear infinite' }} />
                    </div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={cut.img} alt="" style={{ position: 'absolute', top: '18%', [cut.foe ? 'right' : 'left']: '-4%', width: 'min(62vw, 330px)', height: 'min(62vw, 330px)', objectFit: 'contain', transform: cut.foe ? 'none' : 'scaleX(-1)', filter: `drop-shadow(0 0 24px ${cut.color}) drop-shadow(0 8px 0 #000)`, animation: `${cut.foe ? 'bt-cutimgr' : 'bt-cutimg'} 1.15s cubic-bezier(.2,1,.3,1) both` }} />
                    <div style={{ position: 'absolute', top: '41%', [cut.foe ? 'left' : 'right']: '6%', fontFamily: serif, fontWeight: 900, fontSize: 'min(13vw, 64px)', color: '#fff', letterSpacing: 4, whiteSpace: 'nowrap', WebkitTextStroke: `3px ${cut.foe ? '#7F1D1D' : '#1A1206'}`, paintOrder: 'stroke fill', textShadow: `0 0 26px ${cut.color}, 0 5px 0 #000`, animation: 'bt-cutname 1.15s cubic-bezier(.2,1.4,.3,1) both' }}>{cut.name}</div>
                    <div style={{ position: 'absolute', top: '62%', left: 0, right: 0, textAlign: 'center', fontFamily: 'Arial Black, Arial, sans-serif', fontStyle: 'italic', fontSize: 18, letterSpacing: 6, color: cut.foe ? '#FCA5A5' : '#FDE68A', textShadow: '0 2px 0 #000', animation: 'bt-cutname 1.15s .1s both' }}>{cut.foe ? 'ENEMY FINISHER' : 'FINISHER'}</div>
                </div>
            )}
            <div ref={rootRef} data-fit-grow style={{ position: 'relative', maxWidth: 560, margin: '0 auto', height: '100%', display: 'flex', flexDirection: 'column', padding: '8px 12px 10px', boxSizing: 'border-box', overflowY: 'auto', overflowX: 'hidden' }}>
                {comboNow >= 2 && <div data-bt-combo-chip key={comboNow} style={{ position: 'absolute', left: '50%', top: 52, transform: 'translateX(-50%)', zIndex: 5, padding: '2px 12px', borderRadius: 99, background: 'rgba(8,6,2,.8)', border: `1px solid ${comboNow >= 5 ? '#FDE68A' : '#86EFAC'}`, color: comboNow >= 5 ? '#FDE68A' : '#86EFAC', fontFamily: 'Arial Black, Arial, sans-serif', fontStyle: 'italic', fontSize: 12, letterSpacing: 1, whiteSpace: 'nowrap', pointerEvents: 'none', animation: 'bt-new .3s both' }}>{comboNow} COMBO ・ x{comboM(comboNow).toFixed(2).replace(/0$/, '')}</div>}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <button data-bt-flee onClick={() => { if (kind !== 'wild' && !quitArm) { setQuitArm(true); return; } finish('flee'); }} style={{ border: `1px solid ${quitArm ? '#F87171' : 'rgba(255,246,200,.4)'}`, background: 'rgba(11,9,7,.6)', color: quitArm ? '#FCA5A5' : '#E8D9A8', borderRadius: 99, padding: '10px 16px', minHeight: 44, fontSize: 12.5, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>{kind === 'wild' ? en('逃げる') : quitArm ? en('負けになる。やめるなら、もう一度') : en('やめる')}</button>
                    <span style={{ fontSize: 12, fontWeight: 800, color: '#E8D9A8', marginLeft: 'auto' }}>{owner || en('野生')}</span>{dots(S.foe)}
                </div>

                {/* 相手 */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginTop: 8 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        {bar(f, false)}
                        {intent && phase === 'menu' && f.hp > 0 && (() => {
                            const big = intent.id === 'big', ty = types[intent.type], hurt = intent.pow > 0 ? mult(intent.type, m.u.type) : 1;
                            return (
                                <div data-bt-intent={intent.id} style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, padding: '3px 9px', borderRadius: 8, fontSize: 11.5, fontWeight: 800, background: big ? 'rgba(127,29,29,.88)' : 'rgba(11,9,7,.8)', border: `1px solid ${big ? '#F87171' : 'rgba(255,246,200,.25)'}`, color: '#FFF8E2', animation: big ? 'bt-pulse 1s ease-in-out infinite' : 'bt-up .25s ease-out both' }}>
                                    <span style={{ color: big ? '#FECACA' : '#C9BB94', letterSpacing: 1, flex: 'none' }}>{big ? en('必殺が来る') : en('次の手')}</span>
                                    <b style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{intent.name}</b>
                                    {ty && <span style={{ color: ty.color, flex: 'none' }}>{en(ty.ja)}</span>}
                                    {hurt > 1 && <span style={{ marginLeft: 'auto', flex: 'none', color: '#FCA5A5' }}>{en('こちらに効く')}</span>}
                                    {hurt < 1 && <span style={{ marginLeft: 'auto', flex: 'none', color: '#86EFAC' }}>{en('こちらは平気')}</span>}
                                </div>
                            );
                        })()}
                    </div>
                    <div key={f.u.id} style={{ flex: 'none', position: 'relative', animation: f.hp <= 0 ? 'bt-down .7s ease-in both' : 'bt-enter .4s cubic-bezier(.2,1.4,.4,1) both' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <div aria-hidden style={{ position: 'absolute', left: '4%', right: '4%', bottom: '-3%', height: '26%', borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(20,40,16,.62), rgba(20,40,16,.28) 55%, transparent 72%)', boxShadow: '0 0 0 2px rgba(255,246,200,.16) inset' }} />
                        <div aria-hidden className="bt-ring" /><div aria-hidden className="bt-pillar" />
                        <img ref={foeRef} data-bt-foe src={f.u.img} alt="" style={{ position: 'relative', display: 'block', width: phase === 'ask' ? 'min(200px, 17vh, 40vw)' : 'min(260px, 25vh, 50vw)', height: phase === 'ask' ? 'min(200px, 17vh, 40vw)' : 'min(260px, 25vh, 50vw)', transition: 'width .25s, height .25s', objectFit: 'contain', filter: `${f.u.shiny ? 'hue-rotate(150deg) saturate(1.5) brightness(1.08) ' : ''}drop-shadow(0 8px 14px rgba(0,0,0,.7))`, animation: 'bt-float 3s ease-in-out infinite' }} />
                        {tint(f, false)}
                    </div>
                </div>
                {/* こちら */}
                <div style={{ flex: 1, minHeight: 0, maxHeight: 40 }} />
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, marginTop: 2 }}>
                    <div key={m.u.id} style={{ flex: 'none', position: 'relative', animation: m.hp <= 0 ? 'bt-down .7s ease-in both' : 'bt-enter .4s cubic-bezier(.2,1.4,.4,1) both' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <div aria-hidden style={{ position: 'absolute', left: '4%', right: '4%', bottom: '-3%', height: '26%', borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(20,40,16,.62), rgba(20,40,16,.28) 55%, transparent 72%)', boxShadow: '0 0 0 2px rgba(255,246,200,.16) inset' }} />
                        <div aria-hidden className="bt-ring" /><div aria-hidden className="bt-pillar" />
                        <img ref={meRef} data-bt-me src={m.u.img} alt="" style={{ position: 'relative', display: 'block', width: phase === 'ask' ? 'min(170px, 14vh, 36vw)' : 'min(230px, 21vh, 44vw)', height: phase === 'ask' ? 'min(170px, 14vh, 36vw)' : 'min(230px, 21vh, 44vw)', transition: 'width .25s, height .25s', objectFit: 'contain', transform: 'scaleX(-1)', filter: `drop-shadow(0 6px 10px rgba(0,0,0,.7)) drop-shadow(0 0 10px ${m.u.color}88)`, animation: 'bt-breathe 2.8s ease-in-out infinite' }} />
                        {tint(m, true)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}><div style={{ textAlign: 'right', marginBottom: 4 }}>{dots(S.me)}</div>{bar(m, true)}</div>
                </div>

                <div style={{ flex: 1, minHeight: 0 }} />
                {/* 台: 当てるたびにまわる。保留の色が上なほど そろいやすい */}
                <div className="bt-slotmsg">
                {strip && strip.length >= 2 && <div data-bt-slot style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, margin: '4px 0 6px' }}><Reels ref={reels} strip={strip} size={36} compact cutin={m.u.img} sfx={sfx} idle={[strip[1], strip[0], strip[2 % strip.length]]} />{hold ? <HoldLamp heat={hold.shown} size={20} /> : null}</div>}
                {/* 言葉の帯 */}
                <div data-bt-msg style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6, padding: '7px 12px', minHeight: 20, flex: 'none', borderRadius: 12, background: 'rgba(11,9,7,.9)', border: `1px solid ${GOLD}`, fontSize: 14.5, fontWeight: 800, lineHeight: 1.45 }}>{end ? (end === 'win' ? (kind === 'wild' ? en('勝った ・ 白い札で、言葉を刻む') : en(`${owner || en('相手')}に 勝った`)) : end === 'flee' ? en('その場を はなれた') : en('隊が 全員たおれた')) : msg}{phase === 'menu' && !end && <button data-bt-bold aria-pressed={bold} onClick={() => { const v = !bold; setBold(v); setMsg(v ? en('本気: 日本語を見て英語を選ぶ。当てれば威力 x1.5') : en(`${M().u.name}は どうする？`)); }} style={{ flex: 'none', padding: '9px 12px', margin: '-6px 0 -6px auto', borderRadius: 99, cursor: 'pointer', fontFamily: 'inherit', fontSize: 12.5, fontWeight: 900, letterSpacing: 1, whiteSpace: 'nowrap', color: bold ? '#1A0B02' : '#FDE68A', background: bold ? 'linear-gradient(180deg, #FDBA74, #EA580C)' : 'rgba(255,255,255,.06)', border: bold ? '1.5px solid #FDE68A' : '1px dashed rgba(253,230,138,.6)', boxShadow: bold ? '0 0 12px #F97316' : 'none' }}>{bold ? en('本気 ON x1.5') : en('本気 x1.5')}</button>}</div>
                </div>

                <div style={{ flex: 'none', marginTop: 6, minHeight: 'min(150px, 24vh)' }}>
                    {phase === 'menu' && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, animation: 'bt-up .2s ease-out both' }}>
                            {m.mv.map(mv0 => {
                                const gr = mv0.id === 'type' ? grownOf(m.u.type, comboNow, m.u.id) : null;
                                const mv1 = gr ? { ...mv0, name: gr.name, pow: gr.pow } : mv0;
                                const mv = bold && mv1.id !== 'rush' && mv1.hard < 2 ? { ...mv1, pow: Math.round(mv1.pow * 1.5) } : mv1;
                                const short = !!mv.cost && m.g < mv.cost;
                                const ty = types[mv.type], mlt = mult(mv.type, f.u.type);
                                return (
                                    <button key={mv.id} data-bt-move={mv.id} onClick={() => void doMove(mv0)} style={{ ...btn, padding: 'min(16px, 1.5vh) 10px', minWidth: 0, borderColor: ty?.color || 'rgba(246,200,95,.75)', ...(short ? { opacity: .45 } : {}), ...(mv.id === 'big' && !short ? { background: `linear-gradient(180deg, ${ty?.color || GOLD}66, rgba(20,14,4,.98))`, boxShadow: `0 0 20px ${ty?.color || GOLD}`, animation: 'bt-wordglow 1.2s ease-in-out infinite' } : {}), ...(gr && gr.lv > 0 ? { boxShadow: `0 0 ${10 + gr.lv * 8}px ${ty?.color || GOLD}` } : {}), ...(mv.id === 'word' ? { gridColumn: '1 / -1', border: `2px solid ${GOLD}`, background: 'linear-gradient(180deg, rgba(90,66,14,.95), rgba(30,22,6,.95))', boxShadow: `0 0 18px ${GOLD}66`, animation: 'bt-wordglow 2s ease-in-out infinite' } : {}) }}>
                                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 5 }}>
                                            <span style={{ fontFamily: serif, fontWeight: 900, fontSize: mv.name.length > 4 ? 14.5 : 16, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>{mv.name}</span>
                                            <span style={{ fontSize: 11, fontWeight: 900, color: ty?.color || '#E8D9A8' }}>{en(ty?.ja || '無')}</span>
                                            <span style={{ marginLeft: 'auto', fontSize: 11.5, fontWeight: 800, color: GOLD, whiteSpace: 'nowrap' }}>{mv.cost ? en(`気 ${m.g}/${mv.cost}`) : mv.id === 'rush' ? `${mv.pow}x3` : mv.pow > 0 ? mv.pow : en('変化')}</span>
                                        </div>
                                        <div style={{ fontSize: 10.5, color: gr && gr.lv > 0 ? '#FDE68A' : '#C9BB94', marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{mv.pow > 0 && mlt !== 1 && <b style={{ color: mlt > 1 ? '#86EFAC' : '#FCA5A5' }}>{mlt > 1 ? en('よく効く') : en('効きにくい')} ・ </b>}{gr ? (gr.lv === 2 ? en('覚醒 ・ 5連続正解') : gr.lv === 1 ? en(`育った ・ あと${5 - comboNow}連続で覚醒`) : en(`あと${3 - comboNow}連続で 上の技に育つ`)) : en(mv.note)}</div>
                                    </button>
                                );
                            })}
                            <button data-bt-team disabled={S.me.filter(x => x.hp > 0).length < 2} onClick={() => { setPhase('team'); setMsg(en('だれと交代する？(1手使う)')); }} style={{ ...btn, textAlign: 'center', padding: 'min(16px, 1.5vh) 10px', fontSize: 14, fontWeight: 800, gridColumn: m.mv.length % 2 === 0 ? '1 / -1' : undefined, opacity: S.me.filter(x => x.hp > 0).length < 2 ? .4 : 1 }}>{en('交代する')}</button>
                        </div>
                    )}
                    {(phase === 'team' || phase === 'forced') && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 5, animation: 'bt-up .2s ease-out both' }}>
                            {S.me.map((x, i) => {
                                const off = x.hp <= 0 || i === S.mi;
                                return (
                                    <button key={x.u.id} data-bt-swap={i} disabled={off} onClick={() => void swap(i)} style={{ ...btn, padding: '5px 10px', display: 'flex', alignItems: 'center', gap: 10, opacity: off ? .4 : 1, borderColor: x.u.color }}>
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={x.u.img} alt="" style={{ width: 34, height: 34, objectFit: 'contain', flex: 'none' }} />
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ fontWeight: 900, fontSize: 15 }}>{x.u.name} <span style={{ fontSize: 11, color: x.u.color }}>{en(x.u.el)}</span> <span style={{ fontSize: 11.5, color: '#E8D9A8' }}>Lv {x.u.lv}</span> <span style={{ fontSize: 10.5, color: '#C9BB94', fontWeight: 700 }}>{en('攻')}{x.b.atk} {en('防')}{x.b.def} {en('速')}{x.b.spd}{x.b.spd > f.b.spd ? en(' ・ 先手') : ''}</span></div>
                                            <div style={{ height: 6, borderRadius: 4, background: 'rgba(255,246,200,.16)', overflow: 'hidden', marginTop: 4 }}><div style={{ height: '100%', width: `${(x.hp / x.max) * 100}%`, background: x.hp / x.max > .5 ? '#22C55E' : x.hp / x.max > .2 ? '#EAB308' : '#EF4444' }} /></div>
                                        </div>
                                        <span style={{ fontSize: 11.5, color: '#C9BB94', flex: 'none' }}>{x.hp <= 0 ? en('たおれた') : i === S.mi ? en('出ている') : `${x.hp} / ${x.max}`}</span>
                                    </button>
                                );
                            })}
                            {phase === 'team' && <button data-bt-back onClick={toMenu} style={BACK}>{en('もどる')}</button>}
                        </div>
                    )}
                    {phase === 'ask' && q && (
                        <div key={q.id + (mvNow?.id || '')} style={{ animation: 'bt-up .25s cubic-bezier(.2,1.3,.4,1) both' }}>
                            <div style={{ position: 'relative', textAlign: 'center', padding: '6px 12px 11px', borderRadius: 14, background: 'linear-gradient(180deg, rgba(34,26,10,.96), rgba(14,11,5,.97))', border: `2px solid ${GOLD}` }}>
                                {rushN ? (
                                    <div data-bt-rush style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, margin: '2px 0 2px' }}>
                                        <span style={{ fontFamily: 'Arial Black, Arial, sans-serif', fontStyle: 'italic', fontSize: 13, letterSpacing: 2, color: '#FDE68A' }}>RUSH</span>
                                        {[0, 1, 2].map(i => <span key={i} style={{ width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 12, color: '#fff', background: i < rushN.i ? (i < rushN.hits ? '#16A34A' : '#7F1D1D') : i === rushN.i ? GOLD : 'rgba(255,255,255,.12)', border: '2px solid #fff', boxShadow: i === rushN.i ? `0 0 12px ${GOLD}` : 'none' }}>{i + 1}</span>)}
                                        <span style={{ fontSize: 11, fontWeight: 900, color: '#FDE68A' }}>{en('3秒')}</span>
                                    </div>
                                ) : <div style={{ fontSize: 10.5, fontWeight: 900, letterSpacing: 3, color: GOLD }}>{q.tag}</div>}
                                <button data-bt-word onClick={() => say(q.id)} style={{ display: 'block', width: '100%', border: 'none', background: 'none', color: '#FFFDF2', fontFamily: serif, fontWeight: 900, fontSize: q.rev ? (q.prompt.length > 14 ? 17 : 21) : q.prompt.length > 14 ? 22 : 28, letterSpacing: 1, margin: '0', cursor: 'pointer', textShadow: '0 2px 10px #000' }}>{q.prompt}</button>
                                {answered && <div style={{ marginTop: 3, fontSize: 14.5, fontWeight: 800, color: ok ? '#86EFAC' : '#FCA5A5' }}>{ok ? en('正解') : pick === null ? en('時間切れ') : en('ちがう')} ・ {q.word} = {q.ja}</div>}
                                {answered && !ok && q.line && !rushN && (
                                    <div data-bt-miss-line style={{ marginTop: 6, padding: '7px 9px', borderRadius: 10, background: 'rgba(255,246,200,.07)', textAlign: 'left' }}>
                                        <div style={{ fontFamily: serif, fontSize: 14, lineHeight: 1.45, color: '#FFF8E2' }}>{splitWord(q.line, q.word).map((p, i) => i % 2 ? <b key={i} style={{ color: GOLD, textDecoration: 'underline', textUnderlineOffset: 3 }}>{p}</b> : <span key={i}>{p}</span>)}</div>
                                        {q.lineJa && <div style={{ marginTop: 3, fontSize: 12, lineHeight: 1.45, color: '#C9BB94' }}>{q.lineJa}</div>}
                                        <button data-bt-goon onClick={() => goOn.current?.()} style={{ display: 'block', margin: '7px auto 2px', minHeight: 44, padding: '6px 26px', borderRadius: 99, border: `1px solid ${GOLD}`, background: 'rgba(120,90,20,.6)', color: '#FFF8E2', fontWeight: 900, fontSize: 13, fontFamily: 'inherit', cursor: 'pointer' }}>{en('わかった')}</button>
                                    </div>
                                )}
                                <div style={{ position: 'absolute', left: 14, right: 14, bottom: 5, height: 3, borderRadius: 2, background: 'rgba(255,246,200,.15)', overflow: 'hidden' }}>
                                    {!answered && <div style={{ height: '100%', background: m.st.para ? '#EF4444' : GOLD, transformOrigin: '0 50%', animation: `bt-time ${limit}ms linear .25s both` }} />}
                                </div>
                            </div>
                            <div className="bt-choices" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 6 }}>
                                {q.choices.map((c, ci) => {
                                    const isRight = c === q.answer, mine = pick === c;
                                    const st: React.CSSProperties = !answered ? {} : isRight ? { borderColor: '#22C55E', background: 'linear-gradient(180deg, rgba(21,128,61,.95), rgba(6,60,26,.98))' } : mine ? { borderColor: '#EF4444', background: 'linear-gradient(180deg, rgba(153,27,27,.95), rgba(69,10,10,.98))' } : { borderColor: 'rgba(255,246,200,.2)', background: 'rgba(20,14,4,.7)', opacity: .5 };
                                    return <button key={c} data-bt-choice={process.env.NODE_ENV !== 'production' ? (isRight ? 'right' : 'wrong') : undefined /* 正解の印は検査用。本番では出さない(画面のコードから答えが読めてしまう) */} disabled={answered} onClick={() => answer(c)} style={{ ...btn, minWidth: 0, textAlign: 'center', padding: '8px 8px', minHeight: 'max(46px, 7vh)', fontSize: q.rev ? 16 : c.length > 12 ? 12.5 : 14.5, fontWeight: 800, lineHeight: 1.25, gridColumn: q.choices.length % 2 === 1 && ci === q.choices.length - 1 ? '1 / -1' : undefined, ...st }}>{c}</button>;
                                })}
                            </div>
                        </div>
                    )}
                    {phase === 'end' && <div style={{ textAlign: 'center', padding: '10px 0', fontFamily: serif, fontWeight: 900, fontSize: 30, letterSpacing: 6, color: end === 'win' ? '#FFF6C8' : '#E8D9A8', textShadow: end === 'win' ? `0 0 24px ${GOLD}, 0 2px 0 #000` : '0 2px 0 #000', animation: 'bt-up .35s cubic-bezier(.2,1.4,.4,1) both' }}>{end === 'win' ? en('勝利') : end === 'flee' ? en('撤退') : near ? en('惜しい') : en('敗北')}{near > 0 && end === 'lose' && <div data-bt-near style={{ marginTop: 4, fontSize: 15, letterSpacing: 1, color: '#FCA5A5', animation: 'bt-up .4s .25s both' }}>{en('あと一撃だった ・ 相手の体力 残り')}{near}%</div>}</div>}
                </div>
            </div>
        </div>
        </Fit>
    );
}

const CSS = `
/* 背の低い画面(横長のノートPCなど)では、台を言葉の帯の左に並べて1段に収める */
@media (max-height: 620px) { .bt-slotmsg { display: flex; align-items: center; gap: 8px; margin-top: 4px } .bt-slotmsg > [data-bt-slot] { margin: 0 !important; flex: none } .bt-slotmsg > [data-bt-msg] { flex: 1 !important; margin-top: 0 !important; min-width: 0 }
  /* 保留の字(赤保留 激アツ ・ 天井まで 24)が 言葉の帯を押しつぶし、帯が1文字ずつの縦の柱になって 問題と選択肢を画面の下へ押し出していた(2026-12-24 テスターの画面)。1段に並べる時は 玉だけにする */
  .bt-slotmsg [data-hold-t] { display: none } }
/* 外して例文が出る時は、選択肢の場所を 例文にゆずる(答えは 上の札に出ている)。例文と選択肢を両方出すと ふつうのスマホ(高さ 620〜860)でも あふれ、戦いが終わるまで 画面ぜんぶが 1割 縮んだままになる。
   技が5つ以上ある相棒は 技を選ぶ画面が長い。相手と相棒の絵を 問題の時と同じ大きさにして、技が全部見えるようにする */
@media (max-height: 860px) { [data-battle][data-miss] .bt-choices { display: none !important }
  [data-battle][data-many] [data-bt-foe] { width: min(200px, 17vh, 40vw) !important; height: min(200px, 17vh, 40vw) !important }
  [data-battle][data-many] [data-bt-me] { width: min(170px, 14vh, 36vw) !important; height: min(170px, 14vh, 36vw) !important } }
@keyframes bt-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes bt-wordglow { 0%,100% { box-shadow: 0 0 10px rgba(246,200,95,.35); } 50% { box-shadow: 0 0 24px rgba(246,200,95,.8); } }
@keyframes bt-up { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
@keyframes bt-pulse { 0%,100% { box-shadow: 0 0 0 rgba(248,113,113,0); } 50% { box-shadow: 0 0 14px rgba(248,113,113,.8); } }
@keyframes bt-stamp { 0% { opacity: 0; transform: scale(2.4) rotate(-6deg); filter: blur(6px); } 60% { opacity: 1; transform: scale(.94) rotate(-3deg); filter: none; } 100% { opacity: 1; transform: scale(1) rotate(-3deg); } }
@keyframes bt-new { from { opacity: 0; transform: translateY(-14px) scale(.6); } to { opacity: 1; transform: none; } }
@keyframes bt-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
@keyframes bt-enter { from { opacity: 0; transform: scale(.3); filter: brightness(4); } to { opacity: 1; transform: none; filter: none; } }
@keyframes bt-down { 0% { opacity: 1; transform: none; } 30% { filter: brightness(2.4); } 100% { opacity: 0; transform: translateY(30px) scale(.7); } }
@keyframes bt-low { 0%, 100% { opacity: .3 } 50% { opacity: 1 } }
@keyframes bt-cover { 0%, 70% { opacity: 1 } 100% { opacity: 0 } }
@keyframes bt-breathe { 0%,100% { transform: scaleX(-1) scaleY(1); } 50% { transform: scaleX(-1) scaleY(1.025) translateY(-1px); } }
@keyframes bt-tint { 0%,100% { opacity: .38; } 50% { opacity: .62; } }
@keyframes bt-flick { 0% { opacity: .15; } 100% { opacity: .6; } }
@keyframes bt-danger { 0%,100% { box-shadow: 0 6px 16px rgba(0,0,0,.5); } 50% { box-shadow: 0 0 18px 2px rgba(239,68,68,.75); } }
.bt-ring { position: absolute; left: -10%; right: -10%; bottom: -12%; height: 44%; border-radius: 50%; border: 3px solid #FFF6C8; box-shadow: 0 0 18px #F6C85F, inset 0 0 18px #F6C85F; pointer-events: none; animation: bt-ring .7s ease-out both; }
.bt-pillar { position: absolute; left: 22%; right: 22%; bottom: 4%; top: -40%; background: linear-gradient(0deg, rgba(255,246,200,.95), rgba(246,200,95,.5) 45%, transparent); filter: blur(6px); mix-blend-mode: screen; pointer-events: none; transform-origin: 50% 100%; animation: bt-pillar .6s ease-out both; }
@keyframes bt-ring { 0% { transform: scale(.2); opacity: 0; } 30% { opacity: 1; } 100% { transform: scale(1.5); opacity: 0; } }
@keyframes bt-pillar { 0% { transform: scaleX(.2) scaleY(.2); opacity: 0; } 25% { transform: scaleX(1) scaleY(1); opacity: 1; } 100% { transform: scaleX(.05) scaleY(1.2); opacity: 0; } }
@keyframes bt-cutbg { 0% { opacity: 0 } 15% { opacity: 1 } 80% { opacity: 1 } 100% { opacity: 0 } }
@keyframes bt-cutband { 0% { transform: rotate(-9deg) scaleY(0); } 14% { transform: rotate(-9deg) scaleY(1.15); } 24% { transform: rotate(-9deg) scaleY(1); } 82% { transform: rotate(-9deg) scaleY(1); opacity: 1 } 100% { transform: rotate(-9deg) scaleY(0); opacity: 0 } }
@keyframes bt-cutimg { 0% { transform: scaleX(-1) translateX(80%); opacity: 0 } 18% { transform: scaleX(-1) translateX(0); opacity: 1 } 78% { transform: scaleX(-1) translateX(-6%); opacity: 1 } 100% { transform: scaleX(-1) translateX(-60%); opacity: 0 } }
@keyframes bt-cutimgr { 0% { transform: translateX(80%); opacity: 0 } 18% { transform: translateX(0); opacity: 1 } 78% { transform: translateX(-6%); opacity: 1 } 100% { transform: translateX(-60%); opacity: 0 } }
@keyframes bt-cutname { 0% { opacity: 0; transform: scale(2.2); filter: blur(8px) } 22% { opacity: 1; transform: scale(.96); filter: none } 30% { transform: scale(1) } 82% { opacity: 1 } 100% { opacity: 0; transform: scale(1.1) } }
@keyframes bt-speed { from { background-position: 0 0 } to { background-position: 40px 0 } }
@keyframes bt-grade { from { opacity: 0; transform: scale(1.6); } to { opacity: 1; transform: scale(1); } }
@keyframes bt-ringx { from { transform: scale(.3); opacity: 1; } to { transform: scale(9); opacity: 0; } }
@keyframes bt-time { from { transform: scaleX(1); } to { transform: scaleX(0); } }
`;
