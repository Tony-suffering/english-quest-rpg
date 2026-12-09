'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { strike, burst, word, shake, rim, confetti, fxEl } from './Fx';
import { emit, ring, beam, bolt, shot as orb, rgb } from './FxGL';
import Reels, { rollSlot, type ReelsHandle, type Sym } from '../spin/Reels';
import { HEAT, useHold, afterSpin, afterMiss, HoldLamp, JackFlash, FeverFrame } from './Pachi';

/**
 * 一騎: 野生との短い勝負。本人(2026-12-07)「いちいち野生のモンスターとデュエルする必要はないよね？」「ラディカルに早く、スピーディに終わる仕組み」。
 * 地図の上でそのまま始まり、10〜20秒で終わる。野生が英単語を1つずつ投げる → 意味を3択(1問7秒)。
 *
 * 引っぱりバトル(2026-12-09 本人「モンスト機能もだめだめ」。仕組みだけ借りて、名前・絵・画面は自前):
 *   - 当てると1発撃てる。外すと撃てず、野生に反撃される(2問外すと逃げられる)。言葉を当てることが、弾く権利
 *   - 場に隊の3体が立っている。順番に1体ずつ引っぱって弾く。止まった所に残る
 *   - 壁ではね返るたびに光って鳴り、その1発の威力が +8%(最大 +50%)。狙いの線は壁ではね返る2回先まで見える
 *   - 動いている子が立っている仲間に触れると、その仲間が「友情コンボ」を撃つ(属性で形が変わる: 雷 = 落雷 / 炎・地・毒 = 弧を描く弾 / 水・氷・空 = 太い光線 / ほか = 三方向の光線)
 *   - 野生の体のふちに、脈打つ弱点。弱点の側から当てると3倍で、大きく「弱点」と出る。弱点の位置は1発ごとに変わる(上なら壁を使う)
 *   - 1発の中の当たりは HIT 1, 2, 3… と数え、1つごとに +15%。数が増えるほど大きく、画面が強くゆれる。1発の終わりに合計ダメージを出す
 *   - 連続で当てると威力が上がる(2問目から1つごとに +25%)。新しい語は 1.2倍。当てると上の台が回り、3つそろえば「会心」でその1発が3倍
 *   - 1発で削れるのは2000まで(届くと「耐えた」で1発が終わる)。名無しの子(3問ぶん)は最低2問当てないと倒せない
 *   - 体力 = 勝ちに要る正解の数 × 1000。1発が1000に届かなかった分は、最後に「言葉の力」で埋める(正解の数がそろえば、腕前にかかわらず必ず勝てる。うまく弾けば、少ない問題で勝てる)
 * 名無しの子(2026-12-09 第2巡): 白紙団に札を抜かれて名前を失った子。削った体力の分だけ名前が1文字ずつ戻り、色も戻る。倒して名前を呼べた瞬間だけ、暗転と間を置いて大きく見せる。
 * カードのデュエルは、ジム・ライバル・白紙団・団長・伝説だけに残す。設計は iwasaki の claudedocs/word-duel-rpg-plan.md「続き12」。
 */
export type SkQ = { id: string; word: string; ja: string; choices: string[]; line?: string; lineJa?: string; fresh?: boolean };   // fresh: まだ当てたことのない語
type Mate = { name: string; img: string; el?: string; color?: string };
type Tally = { body: number; weak: number; friend: number; word: number; total: number; hits: number; walls: number; kill: boolean; grade?: number; one?: boolean };
type RGB = [number, number, number];

const GOLD = '#F6C85F';
const serif = '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif';
const LIMIT = 7000;
const HP1 = 1000;                  // 正解1問ぶんの体力
const BODY = 55, WEAK = 3, FRIEND = 140, COMBO = .15, WALL = .08, WALL_MAX = .5, STREAK = .25, FRESH = 1.2, CRIT = 3;
const CAP = 99 * HP1;              // 12/9 上限を外す。2問ぶんで止めていたので、上手な1発も下手な1発も同じ結果だった。うまく弾けば1問で倒せる(瞬殺)
const PANEL = 'min(270px, 40vh)';
const WHITE: RGB = [255, 255, 255], GLD: RGB = [255, 214, 110];
/** 弱点の向き(野生の中心から。0 = 右、-90 = 真上)。真下は当たりやすすぎるので入れない */
const WEAK_AT = [-90, -40, -140, 0, 180, 35, 145].map(d => d * Math.PI / 180);
const wrapA = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const buzz = (ms: number | number[]) => { try { navigator.vibrate?.(ms); } catch { /* 震えない端末 */ } };
const fmt = (v: number) => Math.round(v).toLocaleString('en-US');

export default function Skirmish({ mon, lead, team, qs, need, bg, strip, onDone, say, sfx, nameless }: {
    mon: { name: string; img: string; el: string; color: string; lv: number; shiny?: boolean; had: boolean; trait?: string; quirk?: string };
    lead: { name: string; img: string; el?: string; color?: string };
    team?: Mate[];                                   // 場に立つ隊(先頭から3体)。無ければ相棒だけ
    qs: SkQ[];
    need: number;                                    // 勝ちに要る正解の数(まだの子 2、封済 1)。体力 = need × 1000
    bg: string;
    strip?: Sym[];                                   // 台に流れる絵。先頭が野生
    onDone: (win: boolean, right: string[], wrong: string[]) => void;
    say: (id: string) => void;
    sfx: (n: string) => void;
    nameless?: boolean;                              // 名無しの子: 削るたびに名前が戻る
}) {
    // はじめの2回は、ゆっくり(20秒)。何をする画面か分かる前に時間切れで逃げられないように(2026-12-07 広告の初日)
    const [slow] = useState(() => { try { const K = 'duel:quest:skn:v1', n = Number(localStorage.getItem(K) || 0); localStorage.setItem(K, String(n + 1)); return n < 2; } catch { return false; } });
    const limit = slow ? 20000 : LIMIT;
    const maxHp = need * HP1;
    // 場に立つ子。隊が3体に足りなければ、その土地の子が助っ人に入る(1体だけだと友情コンボが起きない)
    const mates = useMemo<Mate[]>(() => {
        const t: Mate[] = (team && team.length ? team : [lead]).slice(0, 3);
        for (const x of (strip || []).slice(1)) { if (t.length >= 3) break; if (!t.some(m => m.img === x.img)) t.push({ name: '助っ人', img: x.img, color: '#E8D9A8' }); }
        return t;
    }, [team, lead, strip]);
    const n = Math.max(1, mates.length);

    const [i, setI] = useState(0);
    const [phase, setPhase] = useState<'ask' | 'aim' | 'shot' | 'tally'>('ask');
    const [pick, setPick] = useState<string | null | undefined>(undefined);   // undefined = まだ / null = 時間切れ
    const [right, setRight] = useState<string[]>([]);
    const [wrong, setWrong] = useState<string[]>([]);
    const [end, setEnd] = useState<'win' | 'lose' | 'flee' | null>(null);
    const [hp, setHp] = useState(maxHp);
    const [combo, setCombo] = useState(0);
    const [tally, setTally] = useState<Tally | null>(null);
    /** 1発の出来(言葉の力を足す前の、自分で削った量): 0 なし / 1 NICE / 2 GREAT / 3 EXCELLENT */
    const gradeOf = (raw: number) => (raw >= 2500 ? 3 : raw >= 1500 ? 2 : raw >= 800 ? 1 : 0);
    const [boost, setBoost] = useState({ streak: 0, fresh: false, crit: false });
    const [crit, setCrit] = useState(false);
    const [jackN, setJackN] = useState(0);   // 大当たりの演出
    const [call, setCall] = useState(0);   // 名無しの子の名前を呼ぶ場面: 0 まだ / 1 暗転と間 / 2 名前が出る
    const [hint, setHint] = useState(true);
    const [shooter, setShooter] = useState(0);
    const [size, setSize] = useState({ w: 0, h: 0 });

    const timer = useRef<number | null>(null);
    const timers = useRef<number[]>([]);
    const later = (ms: number, f: () => void) => { timers.current.push(window.setTimeout(f, ms)); };
    const reels = useRef<ReelsHandle | null>(null);
    const rootRef = useRef<HTMLDivElement | null>(null), arenaRef = useRef<HTMLDivElement | null>(null), frameRef = useRef<HTMLDivElement | null>(null);
    const monRef = useRef<HTMLDivElement | null>(null), weakRef = useRef<HTMLDivElement | null>(null);
    const unitRef = useRef<(HTMLDivElement | null)[]>([]);
    const aimRef = useRef<SVGPolylineElement>(null), arrowRef = useRef<SVGPolygonElement>(null), dotsRef = useRef<SVGGElement>(null);
    const done = useRef(false);
    const RW = useRef({ r: [] as string[], w: [] as string[], i: 0, streak: 0 });
    const q = qs[i];
    const maxMiss = need === 1 ? 1 : 2;

    // 動くものは全部ここ(毎コマ React を通さない)
    const S = useRef({
        u: [] as { x: number; y: number }[], ai: 0, vx: 0, vy: 0, moving: false, settle: false, pending: 0, mx: 0, my: 0, t: 0,
        combo: 0, hits: 0, walls: 0, mult: 1, used: [false, false, false], lastHit: 0, lastWall: 0, stop: 0, shotAt: 0,
        weakA: -Math.PI / 2, hp: maxHp, sd: 0, part: { body: 0, weak: 0, friend: 0 }, kill: false, ph: 'ask' as 'ask' | 'aim' | 'shot' | 'tally' | 'end',
        drag: null as null | { sx: number; sy: number; step: number; id: number }, ox: 0, oy: 0, ow: 0, oh: 0, ax: 0, ay: 0,
    });

    // 場の大きさ。立っている子は同じ割合で置き直す
    useEffect(() => {
        const fit = () => {
            const a = arenaRef.current; if (!a) return;
            const rc = a.getBoundingClientRect(), w = rc.width, h = rc.height, s = S.current;
            s.ax = rc.left; s.ay = rc.top;
            if (!s.u.length) { const xs = n === 1 ? [.5] : n === 2 ? [.3, .7] : [.2, .5, .8]; s.u = xs.map(k => ({ x: w * k, y: h * .84 })); }
            else if (s.ow && (s.ow !== w || s.oh !== h)) { const kx = w / s.ow, ky = h / s.oh; s.u.forEach(p => { p.x *= kx; p.y *= ky; }); }
            s.ow = w; s.oh = h;
            setSize({ w, h });
        };
        fit(); window.addEventListener('resize', fit);
        const tm = timers.current;
        return () => { window.removeEventListener('resize', fit); tm.forEach(t => window.clearTimeout(t)); if (timer.current) window.clearTimeout(timer.current); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const geo = useMemo(() => {
        const { w, h } = size;
        return { R: Math.max(30, Math.min(w * .17, h * .15, 72)), r: Math.max(19, Math.min(25, w * .062)), mx: w / 2, my: h * .3 };
    }, [size]);
    const G = useRef(geo); G.current = geo;
    const SZ = useRef(size); SZ.current = size;
    const abs = (x: number, y: number) => ({ x: x + S.current.ax, y: y + S.current.ay });
    const weakAng = () => S.current.weakA + Math.sin(S.current.t * .9) * .35;
    const elOf = (k: number) => fxEl(mates[k]?.el || lead.el);

    const finish = (kind: 'win' | 'lose' | 'flee', r: string[], w: string[]) => {
        if (done.current) return; done.current = true; S.current.ph = 'end'; S.current.moving = false; S.current.drag = null; clearAim();
        if (timer.current) { window.clearTimeout(timer.current); timer.current = null; }   // 逃げたあとに「時間切れ」が走っていた
        setEnd(kind);
        if (nameless && kind === 'win') {
            // 節目: 音を止めて暗くし、一拍おいてから名前を呼ぶ。ここだけ紙ふぶき
            setCall(1);
            window.setTimeout(() => { setCall(2); sfx('win'); const m = monRef.current; if (m) burst(m, fxEl(lead.el), 3, '名前'); confetti(fxEl(lead.el), 60); }, 1400);
            window.setTimeout(() => onDone(true, r, w), 4400);
            return;
        }
        sfx(kind === 'win' ? 'win' : 'end');
        // ふだんの勝ちは短く静かに(紙ふぶきは節目だけ)
        if (kind === 'win') window.setTimeout(() => { const m = monRef.current; if (m) burst(m, fxEl(lead.el), 2, 'とどめ'); }, 300);
        window.setTimeout(() => onDone(kind === 'win', r, w), kind === 'win' ? 1100 : 1200);
    };
    const nextQ = () => {
        const R = RW.current;
        if (R.i + 1 >= qs.length) { finish('lose', R.r, R.w); return; }
        R.i += 1; S.current.ph = 'ask';
        setPick(undefined); setI(R.i); setPhase('ask'); setBoost(b => ({ ...b, crit: false }));
    };

    // 保留: 問題が出るたびに点き、考えている間に色が上がることがある(Pachi.tsx)
    const hold = useHold(q && phase === 'ask' && !end && !nameless ? i : null, right.length, sfx);
    const answer = (c: string | null) => {
        const s = S.current;
        if (done.current || pick !== undefined || !q || end || s.ph !== 'ask') return;
        if (timer.current) { window.clearTimeout(timer.current); timer.current = null; }
        setPick(c);
        const ok = c === q.ja, R = RW.current;
        if (ok) R.r = [...R.r, q.id]; else R.w = [...R.w, q.id];
        setRight(R.r); setWrong(R.w);
        const me = unitRef.current[s.ai];
        if (ok) {
            // 当てた: 弾く子に力がたまる。連続で当てるほど、新しい語ほど強い
            R.streak += 1;
            // 即答: 2秒以内 x1.5 / 4秒以内 x1.2(覚えている語ほど強く弾ける)
            const took = performance.now() - askAt.current, quick = took < 2000 ? 1.5 : took < 4000 ? 1.2 : 1;
            s.mult = (1 + (R.streak - 1) * STREAK) * (q.fresh ? FRESH : 1) * quick;
            if (quick > 1 && me) burst(me, 'light', 1.4, quick > 1.2 ? '即答 x1.5' : '速い x1.2');
            setBoost({ streak: R.streak, fresh: !!q.fresh, crit: false });
            sfx('strike'); buzz(18);
            if (me) { burst(me, elOf(s.ai), 2, 'チャージ'); const r = me.getBoundingClientRect(); ring(r.left + r.width / 2, r.top + r.height / 2, rgb(mates[s.ai]?.color || GOLD), 110, 420, 7); }
            // 台が1回まわる。野生の絵が3つそろえば会心(この1発が3倍)
            if (!nameless && strip && strip.length >= 2 && reels.current) {
                const fin = hold?.fin ?? 0, res = rollSlot(strip, HEAT[fin].pj, HEAT[fin].pr, strip[0]);
                afterSpin(res.kind === 'jack');
                void reels.current.run(res, true).then(() => {
                    if (done.current || res.kind !== 'jack') return;
                    const t = S.current; t.mult *= CRIT;
                    setCrit(true); setJackN(Date.now()); setBoost(b => ({ ...b, crit: true })); sfx('win'); buzz([30, 40, 30, 40, 120]);
                    const u = unitRef.current[t.ai]; if (u) burst(u, elOf(t.ai), 3, '会心');
                });
            }
            later(650, () => { if (done.current) return; s.weakA = WEAK_AT[Math.floor(Math.random() * WEAK_AT.length)]; s.ph = 'aim'; setPhase('aim'); sfx('draw'); });
        } else {
            // 外した: 撃てない。野生の反撃
            R.streak = 0;
            if (!nameless) afterMiss();
            sfx('die'); buzz(60);
            strike(monRef.current, me, fxEl(mon.el), { power: 2, text: c === null ? '時間切れ' : 'ちがう', hurt: true, root: rootRef.current });
            const over = R.w.length >= maxMiss || R.i + 1 >= qs.length;
            later(1900, () => { if (done.current) return; if (over) finish('lose', R.r, R.w); else nextQ(); });
        }
    };
    // 1問ごとに声と時間
    const askAt = useRef(0);
    useEffect(() => {
        if (!q || end) return;
        askAt.current = performance.now();
        const v = window.setTimeout(() => say(q.id), 250);
        const tmo = () => { if (document.hidden) { timer.current = window.setTimeout(tmo, limit); return; } answer(null); }; timer.current = window.setTimeout(tmo, limit + 250);   // 画面を離れている間は時間切れにしない
        return () => { window.clearTimeout(v); if (timer.current) window.clearTimeout(timer.current); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [i]);

    // ダメージを入れる。体力が尽きたら、その場で1発を止める。1発の上限に届いたら、野生が耐えて1発が終わる
    const room = () => { const s = S.current; return Math.max(0, Math.min(s.hp, CAP - s.sd)); };
    const deal = (v: number) => {
        const s = S.current;
        s.hp = Math.max(0, s.hp - v); s.sd += v; setHp(s.hp); setCombo(s.combo);
        if (s.hp > 0 && s.sd >= CAP && !s.kill) {
            s.kill = true; s.moving = false; s.settle = true; s.stop = performance.now() + 450;
            const m = monRef.current; if (m) { const r = m.getBoundingClientRect(); word(r.left + r.width / 2, r.top + r.height * .2, '耐えた', '#FFFFFF', mon.color, 2); }
            sfx('ward'); buzz(40);
        }
        if (s.hp <= 0 && !s.kill) {
            s.kill = true; s.moving = false; s.settle = true; s.stop = performance.now() + 450;
            const m = monRef.current; if (m) { burst(m, fxEl(mon.el), 3); const r = m.getBoundingClientRect(); ring(r.left + r.width / 2, r.top + r.height / 2, WHITE, 260, 600, 10); }
            rim('rgba(255,246,200,.9)', 700); shake(rootRef.current, 3); buzz([40, 30, 80]);
        }
    };
    const hitMon = (nx: number, ny: number, speed: number, now: number) => {
        const s = S.current, g = G.current;
        if (now - s.lastHit < 90 || s.kill) return;
        s.lastHit = now; s.combo++; s.hits++;
        const weak = Math.abs(wrapA(Math.atan2(ny, nx) - weakAng())) < .5;
        const v = Math.min(room(), Math.round(BODY * (1 + speed / 1600) * (1 + (s.combo - 1) * COMBO) * (1 + Math.min(WALL_MAX, s.walls * WALL)) * s.mult * (weak ? WEAK : 1)));
        const p = abs(s.mx + nx * g.R, s.my + ny * g.R), el = elOf(s.ai);
        s.stop = now + (weak ? 140 : 55);   // 当たった瞬間、一拍止める
        if (weak) {
            s.part.weak += v;
            word(p.x, p.y - 46, '弱点', '#FFFFFF', '#B91C1C', 3.2);
            burst(p, el, 3, fmt(v)); rim('rgba(239,68,68,.6)', 420);
            ring(p.x, p.y, WHITE, 190, 420, 9); emit({ x: p.x, y: p.y, n: 34, c: [WHITE, GLD, [239, 68, 68]], speed: [200, 620], life: [.25, .6], size: [2, 5], kind: 1 });
            weakRef.current?.animate([{ scale: '2.4', opacity: 1 }, { scale: '1', opacity: 1 }], { duration: 360, easing: 'ease-out' });
            sfx('strike'); buzz([20, 20, 50]);
        } else {
            s.part.body += v;
            burst(p, el, s.combo >= 4 ? 2 : 1, fmt(v)); sfx('hit'); buzz(14);
        }
        shake(rootRef.current, weak ? 2.4 : .5 + Math.min(2, s.combo * .2));
        monRef.current?.querySelector('img')?.animate([{ scale: '1 1', filter: 'brightness(2.6)' }, { scale: weak ? '1.25 .78' : '1.12 .9', filter: 'brightness(1.5)', offset: .3 }, { scale: '1 1', filter: 'none' }], { duration: weak ? 380 : 240, easing: 'ease-out' });
        deal(v);
    };
    // 友情コンボ: 触れられた仲間が、属性の形で野生を撃つ。当たりは HIT に数える
    const friend = (k: number) => {
        const s = S.current, m = mates[k], mp = s.u[k]; if (!m || !mp) return;
        s.used[k] = true;
        const a = abs(mp.x, mp.y), t2 = abs(s.mx, s.my), c = rgb(m.color || GOLD), fe = fxEl(m.el), R = G.current.R;
        unitRef.current[k]?.animate([{ scale: '1.7', filter: 'brightness(2)' }, { scale: '1', filter: 'none' }], { duration: 420, easing: 'ease-out' });
        ring(a.x, a.y, c, 130, 380, 8); emit({ x: a.x, y: a.y, n: 24, c: [WHITE, c], speed: [120, 420], life: [.2, .5], size: [2, 5], kind: 1 });
        word(a.x, a.y - 44, '友情コンボ', '#FFFFFF', m.color || '#B8841E', 1);
        sfx('swing'); buzz(16);
        const hit = (ms: number, share: number) => {
            s.pending++;
            later(ms, () => {
                s.pending--; if (done.current || s.kill) return;
                s.combo++; s.hits++;
                const v = Math.min(room(), Math.round(FRIEND * share * (1 + (s.combo - 1) * COMBO) * s.mult));
                s.part.friend += v;
                const p = abs(S.current.mx, S.current.my);
                burst({ x: p.x + (Math.random() - .5) * R, y: p.y + (Math.random() - .5) * R * .6 }, fe, 2, fmt(v));
                shake(rootRef.current, .8 + Math.min(2, s.combo * .2)); sfx('strike'); buzz(18);
                deal(v);
            });
        };
        if (fe === 'thunder') {
            [0, 130, 260].forEach((d, j) => later(d, () => { const p = abs(S.current.mx, S.current.my), x = p.x + (j - 1) * R * .5; bolt(x + (Math.random() - .5) * 40, S.current.ay - 10, x, p.y, c, 300, 7); bolt(a.x, a.y, x, p.y, WHITE, 200, 3); }));
            [60, 190, 320].forEach(d => hit(d, .42));
        } else if (fe === 'fire' || fe === 'earth' || fe === 'poison') {
            [-70, 0, 70].forEach((bow, j) => later(j * 90, () => { const p = abs(S.current.mx, S.current.my); orb(a, p, [WHITE, c], 300, { bow, size: 20, kind: 1, n: 6 }); }));
            [300, 390, 480].forEach(d => hit(d, .42));
        } else if (fe === 'water' || fe === 'ice' || fe === 'sky') {
            beam(a.x, a.y, t2.x, t2.y, c, 560, 30); beam(a.x, a.y, t2.x, t2.y, WHITE, 420, 10);
            later(200, () => { const p = abs(S.current.mx, S.current.my); beam(a.x, a.y, p.x, p.y, c, 400, 22); ring(p.x, p.y, c, 150, 420, 8); });
            [90, 290].forEach(d => hit(d, .63));
        } else {
            const ang0 = Math.atan2(t2.y - a.y, t2.x - a.x), L = Math.hypot(t2.x - a.x, t2.y - a.y);
            [-.22, 0, .22].forEach(da => beam(a.x, a.y, a.x + Math.cos(ang0 + da) * L, a.y + Math.sin(ang0 + da) * L, c, 480, da ? 12 : 22));
            ring(a.x, a.y, c, 200, 520, 10);
            hit(120, 1.26);
        }
    };
    // 1発の終わり: 合計を出す。1000に届かなかった分は「言葉の力」で埋める
    const endShot = () => {
        const s = S.current; s.settle = false; s.ph = 'tally';
        const raw = s.part.body + s.part.weak + s.part.friend;
        let wp = 0;
        if (raw < HP1 && s.hp > 0) {
            wp = Math.min(s.hp, HP1 - raw); s.hp -= wp; setHp(s.hp);
            const m = monRef.current; if (m) burst(m, 'light', 2, `言葉の力 ${fmt(wp)}`);
            if (s.hp <= 0) { s.kill = true; rim('rgba(255,246,200,.9)', 700); shake(rootRef.current, 2.5); }
        }
        setTally({ body: s.part.body, weak: s.part.weak, friend: s.part.friend, word: wp, total: raw + wp, hits: s.hits, walls: s.walls, kill: s.hp <= 0, grade: gradeOf(raw), one: s.hp <= 0 && RW.current.r.length <= 1 && need >= 2 });
        setPhase('tally'); sfx(s.hp <= 0 ? 'win' : 'turn'); buzz(s.hp <= 0 ? [30, 30, 90] : 20);
        // 止まった子は野生に重ならない所へ
        const g = G.current, b = s.u[s.ai];
        if (b) { const dx = b.x - g.mx, dy = b.y - g.my, d = Math.hypot(dx, dy) || 1; if (d < g.R + g.r + 30) { b.x = g.mx + dx / d * (g.R + g.r + 30); b.y = Math.min(SZ.current.h - g.r, g.my + Math.abs(dy / d) * (g.R + g.r + 30)); } }
        s.ai = (s.ai + 1) % n; setShooter(s.ai);
        s.mult = 1;
        later(s.hp <= 0 ? 1600 : 1150, () => { if (done.current) return; setTally(null); setCombo(0); if (S.current.hp <= 0) finish('win', RW.current.r, RW.current.w); else nextQ(); });
    };
    const trail = useRef<{ x: number; y: number }[]>([]);
    const spin = useRef(0);
    const trailRef = useRef<SVGPathElement>(null);
    const trailIn = useRef<SVGPathElement>(null);
    const L = useRef({ hitMon, friend, endShot }); L.current = { hitMon, friend, endShot };

    // 毎コマ
    useEffect(() => {
        if (!size.w) return;
        let raf = 0, prev = performance.now();
        const flashWall = () => frameRef.current?.animate([{ boxShadow: `inset 0 0 0 3px #fff, inset 0 0 40px rgba(255,255,255,.8)` }, { boxShadow: `inset 0 0 0 1px rgba(255,246,200,.3), inset 0 0 30px rgba(246,200,95,.15)` }], { duration: 260, easing: 'ease-out' });
        const tick = (now: number) => {
            raf = requestAnimationFrame(tick);
            const s = S.current, g = G.current, { w, h } = SZ.current;
            const dt = Math.min(.033, (now - prev) / 1000); prev = now;
            if (now >= s.stop) s.t += dt;
            // 野生はゆっくり左右に揺れる(当たった瞬間は止まる)
            if (now >= s.stop && !s.kill) { s.mx = g.mx + Math.sin(s.t * .8) * w * .12; s.my = g.my + Math.sin(s.t * 1.6) * 6; }
            const b = s.u[s.ai];
            if (s.moving && b && now >= s.stop) {
                const N = 6, d = dt / N;
                for (let k = 0; k < N && s.moving; k++) {
                    b.x += s.vx * d; b.y += s.vy * d;
                    let wall = false;
                    if (b.x < g.r) { b.x = g.r; s.vx = Math.abs(s.vx); wall = true; } else if (b.x > w - g.r) { b.x = w - g.r; s.vx = -Math.abs(s.vx); wall = true; }
                    if (b.y < g.r) { b.y = g.r; s.vy = Math.abs(s.vy); wall = true; } else if (b.y > h - g.r) { b.y = h - g.r; s.vy = -Math.abs(s.vy); wall = true; }
                    if (wall && now - s.lastWall > 50) {
                        s.lastWall = now; s.walls++; s.vx *= .98; s.vy *= .98;
                        const cx = b.x <= g.r + 1 ? 0 : b.x >= w - g.r - 1 ? w : b.x, cy = b.y <= g.r + 1 ? 0 : b.y >= h - g.r - 1 ? h : b.y, p = abs(cx, cy);
                        emit({ x: p.x, y: p.y, n: 14, c: [WHITE, GLD], speed: [80, 360], life: [.18, .4], size: [2, 4], kind: 1 }); ring(p.x, p.y, GLD, 60, 240, 5);
                        flashWall(); sfx('click'); buzz(6);
                    }
                    // 野生
                    const dx = b.x - s.mx, dy = b.y - s.my, dist = Math.hypot(dx, dy);
                    if (dist < g.R + g.r && dist > 0) {
                        const nx = dx / dist, ny = dy / dist, dot = s.vx * nx + s.vy * ny, speed = Math.hypot(s.vx, s.vy);
                        b.x = s.mx + nx * (g.R + g.r + .5); b.y = s.my + ny * (g.R + g.r + .5);
                        // 向かって当たったときだけ数える。当たるたびに少し遅くなる
                        if (dot < 0) { s.vx -= 2 * dot * nx; s.vy -= 2 * dot * ny; s.vx *= .93; s.vy *= .93; if (speed > 120) L.current.hitMon(nx, ny, speed, now); }
                        else if (speed < 140) { s.vx += nx * 160; s.vy += ny * 160; }
                        if (!s.moving) break;
                    }
                    // 立っている仲間: 触れると友情コンボ(1発に1回ずつ。弾いた直後は数えない)
                    if (now - s.shotAt > 120) for (let j = 0; j < s.u.length; j++) {
                        if (j === s.ai || s.used[j] || !mates[j]) continue;
                        if (Math.hypot(b.x - s.u[j].x, b.y - s.u[j].y) < g.r * 2) L.current.friend(j);
                    }
                }
                // 速いうちは勢いが続き、遅くなったらすぐ止まる
                const sp0 = Math.hypot(s.vx, s.vy), kd = Math.exp(-(sp0 < 380 ? 2.6 : .5) * dt); s.vx *= kd; s.vy *= kd;
                const sp = Math.hypot(s.vx, s.vy);
                if (sp > 480) { const p = abs(b.x, b.y); emit({ x: p.x, y: p.y, n: 2, c: [WHITE, GLD, rgb(mates[s.ai]?.color || GOLD)], speed: [10, 70], life: [.2, .45], size: [5, 13], grow: -14, spread: 8 }); }
                if (s.moving && (sp < 70 || now - s.shotAt > 6500)) { s.moving = false; s.settle = true; }
            }
            if (s.settle && s.pending <= 0 && now >= s.stop && s.ph === 'shot') L.current.endShot();
            // 画面へ。飛んでいる子は 回る・伸びる・光の尾を引く(12/9 本人「モンストのモーションがしょぼい」)
            const TR = trail.current, cur = s.u[s.ai], spd = Math.hypot(s.vx, s.vy);
            if (s.moving && cur) { TR.push({ x: cur.x, y: cur.y }); if (TR.length > 16) TR.shift(); spin.current += spd * dt / g.r * 57.3; }
            else if (TR.length) TR.splice(0, Math.max(1, Math.ceil(TR.length / 4)));
            if (trailRef.current && trailIn.current) {
                const d = TR.length > 1 ? 'M' + TR.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L') : '';
                trailRef.current.setAttribute('d', d); trailIn.current.setAttribute('d', d);
                trailRef.current.setAttribute('stroke-width', String(g.r * (s.moving ? 1.5 : 1.1)));
            }
            s.u.forEach((p, k) => {
                const e = unitRef.current[k]; if (!e) return;
                const me = k === s.ai, ox = me && s.drag ? s.ox : 0, oy = me && s.drag ? s.oy : 0;
                const fly = me && s.moving, st = fly ? Math.min(.28, spd / 4200) : 0, ang = Math.atan2(s.vy, s.vx) * 57.3;
                e.style.transform = `translate(${p.x + ox - g.r}px,${p.y + oy - g.r}px)` + (fly ? ` rotate(${ang}deg) scale(${1 + st},${1 - st * .7}) rotate(${-ang}deg)` : '');
                const disc = e.children[2] as HTMLElement | undefined; if (disc) disc.style.transform = fly ? `rotate(${spin.current % 360}deg)` : '';
                e.dataset.on = me && s.ph === 'aim' ? '1' : '0';
            });
            if (monRef.current) monRef.current.style.transform = `translate(${s.mx - g.R}px,${s.my - g.R}px)`;
            if (weakRef.current) { const a = weakAng(); weakRef.current.style.transform = `translate(${s.mx + Math.cos(a) * g.R * .92 - 17}px,${s.my + Math.sin(a) * g.R * .92 - 17}px)`; }
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [size.w, size.h]);

    // 引っぱる(画面のどこからでも)
    const MAXP = 150;
    const pull = (e: React.PointerEvent) => {
        const d = S.current.drag; if (!d) return { dx: 0, dy: 0, len: 0, p: 0 };
        const dx = d.sx - e.clientX, dy = d.sy - e.clientY, len = Math.hypot(dx, dy);
        return { dx, dy, len, p: Math.min(1, len / MAXP) };
    };
    function clearAim() { aimRef.current?.setAttribute('points', ''); arrowRef.current?.setAttribute('points', ''); if (dotsRef.current) dotsRef.current.innerHTML = ''; }
    const down = (e: React.PointerEvent) => {
        const s = S.current; if (s.ph !== 'aim' || s.moving || done.current || s.drag) return;
        try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* 古い端末 */ }
        s.drag = { sx: e.clientX, sy: e.clientY, step: 0, id: e.pointerId }; s.ox = s.oy = 0; setHint(false);
    };
    const move = (e: React.PointerEvent) => {
        const s = S.current, g = G.current, b = s.u[s.ai]; if (!s.drag || !b || e.pointerId !== s.drag.id) return;
        const { dx, dy, len, p } = pull(e); const { w, h } = SZ.current;
        const ux = len ? dx / len : 0, uy = len ? dy / len : 0;
        s.ox = -ux * p * 22; s.oy = -uy * p * 22;   // 弾く子は指の方へ少し引かれる
        const step = Math.floor(p * 4); if (step !== s.drag.step) { s.drag.step = step; buzz(4 + step * 3); if (step > 0) sfx('click'); }
        if (len < 14) { clearAim(); return; }
        // 太い矢印: 引くほど長く太く
        const Lh = 40 + p * 90, wd = 8 + p * 9, hd = wd * 2.1, hl = 22 + p * 12;
        const x0 = b.x + s.ox + ux * (g.r + 4), y0 = b.y + s.oy + uy * (g.r + 4), x1 = x0 + ux * Lh, y1 = y0 + uy * Lh, px = -uy, py = ux;
        const xs = x1 - ux * hl, ys = y1 - uy * hl;
        const P = (x: number, y: number) => `${x.toFixed(1)},${y.toFixed(1)}`;
        arrowRef.current?.setAttribute('points', [P(x0 + px * wd * .45, y0 + py * wd * .45), P(xs + px * wd, ys + py * wd), P(xs + px * hd, ys + py * hd), P(x1, y1), P(xs - px * hd, ys - py * hd), P(xs - px * wd, ys - py * wd), P(x0 - px * wd * .45, y0 - py * wd * .45)].join(' '));
        // その先の道すじ: 壁で2回はね返る所まで。はね返る所に輪
        let x = b.x, y = b.y, vx = ux, vy = uy, left = 260 + p * 520; const pts = [P(x1, y1)], marks: string[] = [];
        for (let k = 0; k < 3 && left > 0; k++) {
            const tx = vx > 0 ? (w - g.r - x) / vx : vx < 0 ? (g.r - x) / vx : 1e9, ty = vy > 0 ? (h - g.r - y) / vy : vy < 0 ? (g.r - y) / vy : 1e9;
            const t = Math.max(0, Math.min(tx, ty, left)); x += vx * t; y += vy * t; left -= t; pts.push(P(x, y));
            if (t === tx) { vx = -vx; marks.push(P(x, y)); } else if (t === ty) { vy = -vy; marks.push(P(x, y)); } else break;
        }
        aimRef.current?.setAttribute('points', pts.join(' '));
        if (dotsRef.current) dotsRef.current.innerHTML = marks.slice(0, 2).map(m => { const [cx, cy] = m.split(','); return `<circle cx="${cx}" cy="${cy}" r="9" fill="none" stroke="#FFF6C8" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="3" fill="#fff"/>`; }).join('');
    };
    const up = (e: React.PointerEvent) => {
        const s = S.current, b = s.u[s.ai]; if (!s.drag || !b || e.pointerId !== s.drag.id) return;
        const { dx, dy, len, p } = pull(e); s.drag = null; clearAim(); s.ox = s.oy = 0;
        if (len < 22 || s.ph !== 'aim' || done.current || s.moving) return;   // 短すぎる引きは撃たない
        const a = arenaRef.current?.getBoundingClientRect(); if (a) { s.ax = a.left; s.ay = a.top; }
        const sp = 950 + p * 1550; s.vx = (dx / len) * sp; s.vy = (dy / len) * sp;
        Object.assign(s, { moving: true, settle: false, pending: 0, stop: 0, shotAt: performance.now(), combo: 0, hits: 0, walls: 0, used: [false, false, false], kill: false, sd: 0, part: { body: 0, weak: 0, friend: 0 }, ph: 'shot' });
        setPhase('shot'); setCombo(0);
        sfx('swing'); buzz(22);
        const pa = abs(b.x, b.y); ring(pa.x, pa.y, WHITE, 70 + p * 80, 280, 6);
    };
    // 戻るジェスチャ・通知・着信で指が奪われたときは、撃たずに取り消す
    const cancel = (e: React.PointerEvent) => { const s = S.current; if (!s.drag || e.pointerId !== s.drag.id) return; s.drag = null; s.ox = s.oy = 0; clearAim(); };

    const answered = pick !== undefined, ok = answered && pick === q?.ja;
    // 名無しの子: 削った分だけ名前が戻る。色も、戻った分だけ戻る
    const chars = Array.from(mon.name), got = end === 'win' ? chars.length : Math.floor(chars.length * Math.min(1, (maxHp - hp) / maxHp));
    const shown = nameless ? chars.map((c, k) => k < got ? c : '■').join('') : mon.name, frac = nameless ? got / chars.length : 1;
    const g = geo, hpPct = Math.max(0, hp / maxHp * 100);
    const canFlee = !end && ((phase === 'ask' && !answered) || phase === 'aim');
    const mult = (1 + (boost.streak - 1) * STREAK) * (boost.fresh ? FRESH : 1) * (boost.crit ? CRIT : 1);
    const comboC = combo >= 10 ? '#FF6B6B' : combo >= 5 ? '#FFB347' : GOLD;
    return (
        <div ref={rootRef} data-skirmish data-sk-phase={phase} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel} onContextMenu={e => e.preventDefault()}
            style={{ position: 'fixed', inset: 0, zIndex: 115, overflow: 'hidden', color: '#FFF8E2', fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif', animation: 'sk-in .25s ease-out both', touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none', cursor: phase === 'aim' ? 'grab' : 'default' }}>
            <style>{SK_CSS}</style>
            <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${bg})`, backgroundSize: 'cover', backgroundPosition: '50% 38%', filter: 'brightness(.94) saturate(1.08)' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 26%, rgba(246,200,95,.16), transparent 46%), linear-gradient(180deg, rgba(8,6,2,.45), rgba(8,6,2,.05) 12%, rgba(8,6,2,.1) 50%, rgba(8,6,2,.86) 62%, rgba(8,6,2,.95) 72%)' }} />
            {phase === 'ask' && answered && !ok && <div style={{ position: 'absolute', inset: 0, background: 'rgba(185,28,28,.35)', animation: 'sk-flash .5s ease-out both', pointerEvents: 'none' }} />}
            {phase === 'ask' && answered && ok && <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,246,200,.5)', animation: 'sk-flash .4s ease-out both', pointerEvents: 'none' }} />}

            <JackFlash n={jackN} sub="会心 ・ この1発が3倍" /><FeverFrame />
            <div style={{ position: 'relative', maxWidth: 460, margin: '0 auto', height: '100%', display: 'flex', flexDirection: 'column', padding: '8px 10px 10px', boxSizing: 'border-box' }}>
                {/* 上: 逃げる・野生の名前と体力・外した数 */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button data-sk-flee disabled={!canFlee} onPointerDown={e => e.stopPropagation()} onClick={() => { if (!canFlee) return; finish('flee', RW.current.r, RW.current.w); }} style={{ flex: 'none', border: '1px solid rgba(255,246,200,.4)', background: 'rgba(11,9,7,.6)', color: '#E8D9A8', borderRadius: 99, minHeight: 40, opacity: canFlee ? 1 : .45, padding: '5px 13px', fontSize: 12.5, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>逃げる</button>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, fontSize: 12.5, fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textShadow: '0 1px 3px #000' }}>
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{nameless ? <span style={{ color: '#C9BB94' }}>名前を抜かれた </span> : mon.shiny ? <span style={{ color: GOLD }}>色違いの</span> : mon.had ? '' : '野生の'}{shown}</span>
                            <span style={{ color: mon.color, flex: 'none' }}>{mon.el}</span><span style={{ fontSize: 10.5, color: '#C9BB94', flex: 'none' }}>Lv {mon.lv}</span>
                            <span data-sk-hp={hp} style={{ marginLeft: 'auto', flex: 'none', fontFamily: '"Arial Black", Arial, sans-serif', fontSize: 12, color: '#FFF6C8' }}>{fmt(hp)}</span>
                        </div>
                        <div style={{ marginTop: 3, height: 10, borderRadius: 6, background: 'rgba(0,0,0,.55)', border: '1.5px solid rgba(255,246,200,.5)', overflow: 'hidden', position: 'relative' }}>
                            <div style={{ position: 'absolute', inset: 0, width: `${hpPct}%`, background: 'rgba(255,255,255,.6)', transition: 'width .9s .25s ease-out' }} />
                            <div style={{ position: 'absolute', inset: 0, width: `${hpPct}%`, background: hpPct > 50 ? 'linear-gradient(180deg,#86EFAC,#16A34A)' : hpPct > 20 ? 'linear-gradient(180deg,#FDE68A,#D97706)' : 'linear-gradient(180deg,#FCA5A5,#DC2626)', transition: 'width .18s ease-out' }} />
                            {Array.from({ length: need - 1 }, (_, k) => <span key={k} style={{ position: 'absolute', top: 0, bottom: 0, left: `${(k + 1) / need * 100}%`, width: 2, background: 'rgba(0,0,0,.5)' }} />)}
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: 4, flex: 'none' }} aria-label="外せる回数">
                        {Array.from({ length: maxMiss }, (_, k) => <span key={k} style={{ width: 12, height: 12, borderRadius: '50%', border: '2px solid rgba(239,68,68,.85)', background: k < wrong.length ? '#EF4444' : 'transparent' }} />)}
                    </div>
                </div>

                {/* 場 */}
                <div ref={arenaRef} data-sk-arena style={{ position: 'relative', flex: '1 1 0', minHeight: 220, marginTop: 8 }}>
                    <div ref={frameRef} style={{ position: 'absolute', inset: 0, borderRadius: 20, border: `2px solid ${GOLD}`, background: 'rgba(8,6,2,.18)', boxShadow: 'inset 0 0 0 1px rgba(255,246,200,.3), inset 0 0 30px rgba(246,200,95,.15)', pointerEvents: 'none' }} />
                    {size.w > 0 && <>
                        {/* 台と保留 */}
                        {strip && strip.length >= 2 && !nameless && <div data-sk-slot style={{ position: 'absolute', left: 8, top: 8, zIndex: 6, display: 'flex', alignItems: 'center', gap: 6, pointerEvents: 'none' }}>
                            <Reels ref={reels} strip={strip} size={30} compact cutin={lead.img} sfx={sfx} idle={[strip[1], strip[0], strip[2 % strip.length]]} />
                            {hold && phase === 'ask' && !end ? <span data-sk-hold style={{ padding: '3px 7px 3px 4px', borderRadius: 10, background: 'rgba(11,9,7,.82)' }}><HoldLamp heat={hold.shown} size={16} /></span> : null}
                        </div>}
                        {/* 足もとの陣 */}
                        <div style={{ position: 'absolute', left: g.mx - g.R * 1.9, top: g.my + g.R * .35, width: g.R * 3.8, height: g.R * 1.2, borderRadius: '50%', background: `radial-gradient(ellipse, ${mon.color}40, transparent 68%)`, pointerEvents: 'none' }} />
                        <svg width={size.w} height={size.h} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible', zIndex: 4 }}>
                            <defs><linearGradient id="sk-arrow" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FDE68A" /><stop offset="1" stopColor="#DC2626" /></linearGradient></defs>
                            <polyline ref={aimRef} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 13" style={{ filter: 'drop-shadow(0 0 3px #B8841E)' }} />
                            <g ref={dotsRef} style={{ filter: 'drop-shadow(0 0 4px #F6C85F)' }} />
                            <polygon ref={arrowRef} fill="#F59E0B" stroke="#fff" strokeWidth={3} strokeLinejoin="round" style={{ filter: 'drop-shadow(0 3px 4px rgba(0,0,0,.35))' }} />
                        </svg>
                        {/* 野生 */}
                        <div ref={monRef} data-sk-mon style={{ position: 'absolute', left: 0, top: 0, width: g.R * 2, height: g.R * 2, willChange: 'transform', zIndex: 2, pointerEvents: 'none', animation: end === 'win' ? 'sk-down .8s .3s ease-in both' : end ? 'sk-away .9s ease-in both' : undefined }}>
                            <div style={{ position: 'absolute', inset: -3, borderRadius: '50%', border: `2px dashed ${mon.color}`, opacity: .6, animation: 'sk-spin 9s linear infinite' }} />
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={mon.img} alt="" draggable={false} style={{ position: 'absolute', inset: '-16%', width: '132%', height: '132%', objectFit: 'contain', filter: `${mon.shiny ? 'hue-rotate(150deg) saturate(1.5) brightness(1.08) ' : ''}${nameless ? `grayscale(${1 - frac}) brightness(${1.5 - frac * .5}) ` : ''}drop-shadow(0 10px 12px rgba(0,0,0,.6))`, transition: 'filter .6s' }} />
                        </div>
                        {/* 弱点 */}
                        {!end && <div ref={weakRef} data-sk-weak style={{ position: 'absolute', left: 0, top: 0, width: 34, height: 34, zIndex: 3, pointerEvents: 'none', willChange: 'transform' }}>
                            <div style={{ position: 'absolute', inset: -6, borderRadius: '50%', border: '2px solid #FDE047', animation: 'sk-ping 1s ease-out infinite' }} />
                            <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle, #fff 18%, #FDE047 20%, #FDE047 40%, #DC2626 42%, #DC2626 66%, rgba(255,255,255,.9) 68%)', boxShadow: '0 0 16px 5px rgba(253,224,71,.8)', animation: 'sk-pulse .55s ease-in-out infinite' }} />
                            <div style={{ position: 'absolute', left: '50%', top: -15, translate: '-50% 0', fontSize: 10, fontWeight: 900, letterSpacing: 1, color: '#fff', whiteSpace: 'nowrap', textShadow: '0 0 4px #DC2626, 0 1px 2px #000' }}>弱点</div>
                        </div>}
                        {/* 光の尾 */}
                        <svg aria-hidden style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', overflow: 'visible', zIndex: 4, pointerEvents: 'none', mixBlendMode: 'screen' }}>
                            <defs><filter id="sk-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter></defs>
                            <path ref={trailRef} fill="none" stroke={mates[shooter]?.color || GOLD} strokeLinecap="round" strokeLinejoin="round" opacity={.75} filter="url(#sk-glow)" />
                            <path ref={trailIn} fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={.9} />
                        </svg>
                        {/* 隊の子 */}
                        {mates.map((m, k) => (
                            <div key={k} ref={e => { unitRef.current[k] = e; }} data-sk-unit={k} className="sk-unit" style={{ position: 'absolute', left: 0, top: 0, width: g.r * 2, height: g.r * 2, willChange: 'transform', zIndex: 5, pointerEvents: 'none' }}>
                                <div className="sk-go" style={{ position: 'absolute', left: '50%', top: -22, translate: '-50% 0', padding: '1px 8px', borderRadius: 99, background: 'linear-gradient(180deg,#F59E0B,#DC2626)', border: '2px solid #fff', color: '#fff', fontSize: 10.5, fontWeight: 900, letterSpacing: 1, whiteSpace: 'nowrap' }}>GO</div>
                                <div className="sk-ring" style={{ position: 'absolute', inset: -7, borderRadius: '50%', border: `3px solid ${GOLD}` }} />
                                <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: `radial-gradient(circle at 35% 28%, #fff, ${m.color || GOLD}55 70%, ${m.color || GOLD}aa)`, border: `3px solid ${m.color || GOLD}`, boxShadow: `0 0 0 2px #fff, 0 4px 0 rgba(0,0,0,.3), 0 0 14px ${m.color || GOLD}aa`, overflow: 'hidden' }}>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={m.img} alt="" draggable={false} style={{ position: 'absolute', inset: '-10%', width: '120%', height: '120%', objectFit: 'contain', transform: 'scaleX(-1)' }} />
                                </div>
                            </div>
                        ))}
                        {/* 1発の中の当たりの数 */}
                        {combo >= 1 && phase === 'shot' && <div data-sk-combo={combo} key={combo} style={{ position: 'absolute', right: 10, top: size.h * .46, textAlign: 'right', pointerEvents: 'none', zIndex: 6, animation: `sk-pop ${combo >= 5 ? .28 : .2}s cubic-bezier(.2,1.7,.4,1) both` }}>
                            <div style={{ fontFamily: '"Arial Black", Arial, sans-serif', fontSize: 30 + Math.min(44, combo * 4), lineHeight: 1, fontWeight: 900, color: comboC, WebkitTextStroke: '2px #5A1A08', paintOrder: 'stroke fill', textShadow: `0 4px 0 rgba(0,0,0,.4), 0 0 ${combo >= 5 ? 22 : 8}px ${comboC}` }}>{combo}<span style={{ fontSize: 15 + Math.min(10, combo) }}> HIT</span></div>
                            <div style={{ fontSize: 11.5, fontWeight: 900, color: '#fff', textShadow: '0 1px 3px #000' }}>×{(1 + (combo - 1) * COMBO).toFixed(1)}</div>
                        </div>}
                        {/* 1発の合計 */}
                        {tally && <div data-sk-tally={tally.total} style={{ position: 'absolute', left: '50%', top: '52%', translate: '-50% -50%', zIndex: 7, minWidth: 210, padding: '10px 18px 12px', borderRadius: 16, background: 'linear-gradient(180deg, rgba(34,26,10,.95), rgba(14,11,5,.96))', border: `2px solid ${GOLD}`, boxShadow: `0 10px 30px rgba(0,0,0,.6), 0 0 24px ${tally.kill ? GOLD : 'transparent'}`, textAlign: 'center', pointerEvents: 'none', animation: 'sk-pop .3s cubic-bezier(.2,1.5,.4,1) both' }}>
                            {(tally.grade || 0) > 0 && <div data-sk-grade={tally.grade} style={{ fontFamily: 'Arial Black, Arial, sans-serif', fontStyle: 'italic', fontSize: tally.grade === 3 ? 30 : tally.grade === 2 ? 25 : 20, letterSpacing: 2, lineHeight: 1.1, color: tally.grade === 3 ? '#FDE68A' : tally.grade === 2 ? '#7DD3FC' : '#E2E8F0', WebkitTextStroke: '1.5px #000', paintOrder: 'stroke fill', textShadow: tally.grade === 3 ? '0 0 20px #F59E0B' : '0 2px 0 #000', animation: 'sk-word .2s both' }}>{['', 'NICE', 'GREAT', 'EXCELLENT'][tally.grade || 0]}</div>}
                            <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: 2, color: '#E8D9A8' }}>{tally.hits} HIT ・ 反射 {tally.walls}回</div>
                            <div style={{ marginTop: 6, display: 'grid', gridTemplateColumns: 'auto auto', columnGap: 14, rowGap: 2, fontSize: 12.5, fontWeight: 800, textAlign: 'left' }}>
                                {([['ぶつかり', tally.body, '#FFF8E2'], ['弱点', tally.weak, '#FCA5A5'], ['友情コンボ', tally.friend, '#86EFAC'], ['言葉の力', tally.word, '#FDE68A']] as const).filter(x => x[1] > 0).map(([t, v, c], k) => <div key={t} style={{ display: 'contents' }}><span style={{ color: c, animation: `sk-word .25s ${k * .09}s both` }}>{t}</span><span style={{ textAlign: 'right', fontFamily: '"Arial Black", Arial, sans-serif', animation: `sk-word .25s ${k * .09}s both` }}>{fmt(v)}</span></div>)}
                            </div>
                            <div style={{ marginTop: 6, fontSize: 11, fontWeight: 900, letterSpacing: 2, color: GOLD }}>合計ダメージ</div>
                            <div style={{ fontFamily: '"Arial Black", Arial, sans-serif', fontSize: tally.total >= 2000 ? 40 : 32, lineHeight: 1.05, color: '#FFF6C8', WebkitTextStroke: '1.5px #7C2D12', paintOrder: 'stroke fill', textShadow: `0 0 18px ${GOLD}`, animation: 'sk-big .45s .3s cubic-bezier(.2,1.8,.4,1) both' }}>{fmt(tally.total)}</div>
                            {tally.kill && <div style={{ marginTop: 4, fontFamily: serif, fontSize: 20, fontWeight: 900, letterSpacing: 6, color: '#FFF6C8', textShadow: `0 0 14px ${GOLD}` }}>{tally.one ? '瞬殺' : '撃破'}</div>}
                        </div>}
                        {/* はじめの案内 */}
                        {hint && phase === 'aim' && <div style={{ position: 'absolute', left: 0, right: 0, top: size.h * .56, textAlign: 'center', pointerEvents: 'none', zIndex: 6 }}>
                            <span style={{ display: 'inline-block', padding: '7px 18px', borderRadius: 99, background: 'rgba(255,255,255,.95)', color: '#292524', border: `2px solid ${GOLD}`, fontSize: 15, fontWeight: 900, letterSpacing: 1, boxShadow: '0 4px 12px rgba(0,0,0,.2)', animation: 'sk-bob 1.2s ease-in-out infinite' }}>引っぱって はなす</span>
                        </div>}
                        {/* 決着 */}
                        {end && !(nameless && end === 'win') && <div style={{ position: 'absolute', left: 0, right: 0, top: '58%', textAlign: 'center', zIndex: 8, pointerEvents: 'none', animation: 'sk-word .35s cubic-bezier(.2,1.4,.4,1) both' }}>
                            <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 34, letterSpacing: 6, color: end === 'win' ? '#FFF6C8' : '#E8D9A8', textShadow: end === 'win' ? `0 0 24px ${GOLD}, 0 2px 0 #000` : '0 2px 0 #000' }}>{end === 'win' ? (crit ? '会心の一撃' : '勝利') : end === 'flee' ? '逃げた' : hpPct <= 25 ? '惜しい' : '逃げられた'}</div>
                            <div style={{ marginTop: 6, fontSize: 13, color: '#E8D9A8', textShadow: '0 1px 3px #000' }}>{end === 'win' ? (mon.had ? `${lead.name}が経験値を得た` : '白い札に言葉を刻む') : nameless ? `名前は まだ戻らない。${shown}は 草むらへ消えた` : end === 'lose' && hpPct <= 25 ? `あと少しだった。${mon.name}は 草むらへ消えた。また会える` : `${mon.name}は 草むらへ消えた`}</div>
                        </div>}
                    </>}
                </div>

                {/* 下: 問題 / 撃つときの情報 */}
                <div style={{ height: PANEL, flex: 'none', marginTop: 8, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
                    {q && !end && phase === 'ask' && (
                        <div key={i} style={{ animation: 'sk-word .3s cubic-bezier(.2,1.3,.4,1) both' }}>
                            <div style={{ position: 'relative', textAlign: 'center', padding: '8px 12px 11px', borderRadius: 16, background: 'linear-gradient(180deg, rgba(34,26,10,.96), rgba(14,11,5,.97))', border: `2px solid ${GOLD}`, boxShadow: '0 12px 30px rgba(0,0,0,.6), inset 0 0 0 1px rgba(255,246,200,.15)' }}>
                                <div style={{ fontSize: 10.5, fontWeight: 900, letterSpacing: 2, color: GOLD }}>{q.fresh && <span data-sk-new style={{ marginRight: 6, padding: '1px 7px', borderRadius: 99, background: GOLD, color: '#2A1F08', letterSpacing: 1 }}>NEW</span>}当てると 1発撃てる ・ {i + 1}問目</div>
                                <button data-sk-word onPointerDown={e => e.stopPropagation()} onClick={() => say(q.id)} style={{ display: 'block', width: '100%', border: 'none', background: 'none', color: '#FFFDF2', fontFamily: serif, fontWeight: 900, fontSize: q.word.length > 14 ? 25 : 32, letterSpacing: 1, margin: '2px 0 0', cursor: 'pointer', textShadow: '0 2px 10px #000' }}>{q.word}</button>
                                {answered && <div style={{ marginTop: 2, fontSize: 14, fontWeight: 800, color: ok ? '#86EFAC' : '#FCA5A5', animation: 'sk-word .25s both' }}>{ok ? (q.fresh ? '新しい言葉を手に入れた' : '見切った') : pick === null ? '時間切れ' : 'ちがう'} ・ {q.ja}</div>}
                                {answered && !ok && q.line && <div style={{ marginTop: 4, fontSize: 12, lineHeight: 1.45, color: '#E8D9A8' }}>{q.line}<br /><span style={{ color: '#C9BB94' }}>{q.lineJa}</span></div>}
                                {/* 時間 */}
                                <div style={{ position: 'absolute', left: 14, right: 14, bottom: 4, height: 3, borderRadius: 2, background: 'rgba(255,246,200,.15)', overflow: 'hidden' }}>
                                    {!answered && <div style={{ height: '100%', background: GOLD, transformOrigin: '0 50%', animation: `sk-time ${limit}ms linear .25s both` }} />}
                                </div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 8 }}>
                                {q.choices.map(c => {
                                    const isRight = c === q.ja, mine = pick === c;
                                    const st: React.CSSProperties = !answered ? { borderColor: 'rgba(246,200,95,.75)', background: 'linear-gradient(180deg, rgba(42,31,8,.96), rgba(20,14,4,.98))' }
                                        : isRight ? { borderColor: '#22C55E', background: 'linear-gradient(180deg, rgba(21,128,61,.95), rgba(6,60,26,.98))' }
                                            : mine ? { borderColor: '#EF4444', background: 'linear-gradient(180deg, rgba(153,27,27,.95), rgba(69,10,10,.98))' } : { borderColor: 'rgba(255,246,200,.2)', background: 'rgba(20,14,4,.7)', opacity: .5 };
                                    return <button key={c} data-sk-choice={process.env.NODE_ENV !== 'production' ? (isRight ? 'right' : 'wrong') : undefined /* 正解の印は検査用。本番では出さない(画面のコードから答えが読めてしまう) */} disabled={answered} onPointerDown={e => e.stopPropagation()} onClick={() => answer(c)} style={{ border: '2px solid', borderRadius: 14, minHeight: 46, padding: '8px 12px', color: '#fff', fontSize: 16, fontWeight: 800, lineHeight: 1.3, cursor: answered ? 'default' : 'pointer', fontFamily: 'inherit', transition: 'all .15s', ...st }}>{c}</button>;
                                })}
                            </div>
                        </div>
                    )}
                    {q && !end && phase !== 'ask' && (
                        <div data-sk-shotinfo style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '10px 12px', borderRadius: 16, background: 'rgba(14,11,5,.9)', border: '1.5px solid rgba(246,200,95,.6)', animation: 'sk-word .25s both' }}>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                                <span style={{ fontFamily: serif, fontSize: 22, fontWeight: 900, color: '#FFFDF2' }}>{q.word}</span>
                                <span style={{ fontSize: 14, fontWeight: 800, color: '#86EFAC' }}>{q.ja}</span>
                            </div>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                                <span style={{ fontSize: 11, fontWeight: 900, letterSpacing: 1, color: '#E8D9A8' }}>この1発</span>
                                <span data-sk-mult={mult.toFixed(2)} style={{ fontFamily: '"Arial Black", Arial, sans-serif', fontSize: 22, color: boost.crit ? '#FF6B6B' : GOLD, textShadow: boost.crit ? '0 0 12px #FF6B6B' : undefined }}>×{mult.toFixed(2)}</span>
                                {boost.streak >= 2 && <span style={chip('#F59E0B')}>{boost.streak}問連続 ×{(1 + (boost.streak - 1) * STREAK).toFixed(2)}</span>}
                                {boost.fresh && <span style={chip('#10B981')}>NEW ×{FRESH}</span>}
                                {boost.crit && <span style={chip('#DC2626')}>会心 ×{CRIT}</span>}
                            </div>
                            <div style={{ fontSize: 12, lineHeight: 1.6, color: '#E8D9A8' }}>
                                光る<b style={{ color: '#FCA5A5' }}>弱点</b>に当てると3倍。壁ではね返るほど強くなる。仲間に触れると<b style={{ color: '#86EFAC' }}>友情コンボ</b>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                                {mates.map((m, k) => {
                                    const now = k === shooter;
                                    return <div key={k} style={{ position: 'relative', width: 38, height: 38, borderRadius: 10, flex: 'none', background: `linear-gradient(180deg, rgba(255,255,255,.12), ${m.color || GOLD}44)`, border: `2px solid ${now ? '#F59E0B' : (m.color || GOLD) + '77'}`, boxShadow: now ? '0 0 10px #F59E0B' : 'none', opacity: now ? 1 : .6 }}>
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={m.img} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                    </div>;
                                })}
                                <span style={{ marginLeft: 'auto', fontSize: 12, fontWeight: 800, color: '#FFF6C8' }}>{phase === 'aim' ? `${mates[shooter]?.name || lead.name}の番` : phase === 'shot' ? '弾いている' : '集計'}</span>
                            </div>
                        </div>
                    )}
                    {!nameless && mon.quirk && phase === 'ask' && !end && i === 0 && !answered && <div data-sk-quirk style={{ marginTop: 6, fontSize: 11.5, lineHeight: 1.5, color: '#C9BB94', textAlign: 'center' }}>{mon.trait && <b style={{ color: mon.color, marginRight: 6 }}>{mon.trait}</b>}{mon.quirk}</div>}
                </div>
            </div>

            {/* 名無しの子の名前を呼ぶ場面: 暗転 → 一拍 → 名前 */}
            {call > 0 && (
                <div data-sk-call style={{ position: 'fixed', inset: 0, zIndex: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(4,3,1,.9)', animation: 'sk-in .5s ease-out both', pointerEvents: 'none' }}>
                    {call === 2 && <>
                        <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 4, color: '#C9BB94', animation: 'sk-word .5s both' }}>名前を 呼んだ</div>
                        <div style={{ marginTop: 10, fontFamily: serif, fontWeight: 900, fontSize: 'min(64px, 15vw)', letterSpacing: 10, color: '#FFF6C8', textShadow: `0 0 30px ${GOLD}, 0 0 60px ${mon.color}, 0 3px 0 #000`, animation: 'sk-name 1.1s cubic-bezier(.2,1.3,.4,1) both' }}>{mon.name}</div>
                        <div style={{ marginTop: 14, fontSize: 14, color: '#E8D9A8', animation: 'sk-word .5s .7s both' }}>{mon.name}が 振り向いた</div>
                    </>}
                </div>
            )}
        </div>
    );
}

const chip = (c: string): React.CSSProperties => ({ padding: '2px 8px', borderRadius: 99, background: `${c}33`, border: `1px solid ${c}`, color: '#FFF8E2', fontSize: 11, fontWeight: 900, whiteSpace: 'nowrap' });

const SK_CSS = `
@keyframes sk-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes sk-spin { to { rotate: 360deg; } }
@keyframes sk-bob { 0%,100% { translate: 0 0; } 50% { translate: 0 -5px; } }
@keyframes sk-pulse { 0%,100% { scale: 1; } 50% { scale: 1.22; } }
@keyframes sk-ping { 0% { scale: .7; opacity: 1; } 100% { scale: 1.9; opacity: 0; } }
@keyframes sk-pop { from { opacity: 0; scale: 1.8; } to { opacity: 1; scale: 1; } }
@keyframes sk-big { from { opacity: 0; scale: 2.2; } to { opacity: 1; scale: 1; } }
@keyframes sk-down { 0% { opacity: 1; } 30% { filter: brightness(2.4); } 100% { opacity: .5; filter: brightness(.7); } }
@keyframes sk-away { 0% { opacity: 1; } 100% { opacity: 0; } }
@keyframes sk-word { from { opacity: 0; transform: translateY(14px) scale(.96); } to { opacity: 1; transform: none; } }
@keyframes sk-time { from { transform: scaleX(1); } to { transform: scaleX(0); } }
@keyframes sk-name { 0% { opacity: 0; transform: scale(1.8); filter: blur(8px); } 60% { opacity: 1; transform: scale(.96); filter: none; } 100% { transform: none; } }
@keyframes sk-flash { 0% { opacity: 0; } 20% { opacity: 1; } 100% { opacity: 0; } }
.sk-unit .sk-go, .sk-unit .sk-ring { display: none; }
.sk-unit[data-on="1"] .sk-go { display: block; animation: sk-bob .7s ease-in-out infinite; }
.sk-unit[data-on="1"] .sk-ring { display: block; animation: sk-pulse 1s ease-in-out infinite; }
`;
