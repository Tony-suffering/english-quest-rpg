'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';

/** 問題1つ。lv = 0〜4 (TOEIC の帯 500〜900)。wrongJa / wrongEn = 同じ帯・同じ品詞のはずれ3つ */
export interface Q { id: string; w: string; ja: string; lv: number; wrongJa: string[]; wrongEn: string[] }

type El = 'fire' | 'water' | 'grass' | 'thunder' | 'dark';
/** 系統。名前は下書き (別のAIに通す前) */
const LINES: Record<El, { el: string; color: string; names: [string, string, string] }> = {
    fire: { el: '炎', color: '#EF4444', names: ['ヒダネ', 'ホムラ', 'グレン'] },
    water: { el: '水', color: '#3B82F6', names: ['シズク', 'ナミカゼ', 'ワダツミ'] },
    grass: { el: '草', color: '#22C55E', names: ['フタバ', 'ワカバジカ', 'タイジュ'] },
    thunder: { el: '雷', color: '#EAB308', names: ['ピリ', 'ライハ', 'ゴウライ'] },
    dark: { el: '闇', color: '#8B5CF6', names: ['ヨツユ', 'タソガレ', 'ゲッショク'] },
};
const ELS = Object.keys(LINES) as El[];
/** 強い相手 (1.5倍)。逆は 0.67倍 */
const BEATS: Record<El, El[]> = { fire: ['grass'], grass: ['water', 'thunder'], water: ['fire'], thunder: ['water'], dark: [] };
const elMult = (a: El, d: El) => (BEATS[a].includes(d) ? 1.5 : BEATS[d].includes(a) ? 0.67 : 1);

interface Mon { el: El; st: 1 | 2 | 3; lv: number; xp: number; hp: number; kn: string[] }
/** words[id] = [正解, 不正解, 最後に当てた日, 当てた日の数]。当てた日の数が2以上 = 習得 */
interface Save {
    party: Mon[]; act: number; dex: string[];
    words: Record<string, [number, number, number, number]>;
    lv: number; recent: number[]; rival: boolean; pos: [number, number]; wins: number;
}
const KEY = 'stmon:v1';
const EVO2 = 10;        // この子で当てた言葉が10語で、2段目へ
const EVO3 = 30;        // 30語と、
const EVO3_LEARNED = 10; // 別の日にも当てた言葉が10語で、3段目へ
const BANDS = [500, 600, 700, 800, 900];

const maxHp = (m: Mon) => 20 + m.lv * 5 + m.st * 10;
const atk = (m: Mon) => 5 + m.lv * 2 + m.st * 3;
const def = (m: Mon) => 2 + m.lv + m.st * 2;
const xpNeed = (lv: number) => 8 + lv * 4;
const nameOf = (m: { el: El; st: number }) => LINES[m.el].names[m.st - 1];
const img = (m: { el: El; st: number }) => `/study-monster/${m.el}-${m.st}.webp`;
const mk = (el: El, st: 1 | 2 | 3, lv: number): Mon => { const m: Mon = { el, st, lv, xp: 0, hp: 0, kn: [] }; m.hp = maxHp(m); return m; };
const rnd = (n: number) => Math.floor(Math.random() * n);
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const today = () => {
    const d = new Date();
    return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000) + (typeof location !== 'undefined' && location.search.includes('tomorrow') ? 1 : 0);
};
const count = (step: string) => {
    try {
        if (!/toniolab\.com$/.test(window.location.hostname) || /[?&]me\b/.test(window.location.search)) return;   // 手元と、作者の確認(?me)は数えない
        const k = `stmon:count:${step}`;
        if (localStorage.getItem(k)) return;
        localStorage.setItem(k, '1');
        const body = JSON.stringify({ step });
        if (navigator.sendBeacon) navigator.sendBeacon('/duel-count', new Blob([body], { type: 'application/json' }));
        else fetch('/duel-count', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => { /* 数えられなくても遊べる */ });
    } catch { /* 数えられなくても遊べる */ }
};

/** 森の中の場所。x, y は画面の % */
type SpotId = 'grass' | 'pond' | 'deep' | 'rival' | 'home';
const SPOTS: { id: SpotId; x: number; y: number; label: string }[] = [
    { id: 'grass', x: 26, y: 37, label: '草むら' },
    { id: 'pond', x: 74, y: 44, label: '池のほとり' },
    { id: 'deep', x: 47, y: 12, label: '森の奥' },
    { id: 'rival', x: 62, y: 24, label: 'リオ' },
    { id: 'home', x: 27, y: 72, label: '休む' },
];
const WILD: Record<'grass' | 'pond' | 'deep', { els: El[]; st: 1 | 2; lv: [number, number] }> = {
    grass: { els: ['grass', 'thunder', 'fire'], st: 1, lv: [2, 3] },
    pond: { els: ['water', 'dark'], st: 1, lv: [3, 5] },
    deep: { els: ELS, st: 2, lv: [6, 8] },
};

interface Ask { q: Q; mode: 'ej' | 'je'; choices: string[]; ans: number }
interface Battle {
    foes: Mon[]; fi: number; wild: boolean; rival: boolean;
    ask: Ask; picked: number | null; combo: number; busy: boolean;
    msg: string; hitFoe: number; hitMe: number; dmgFoe: string; dmgMe: string;
    end: null | 'win' | 'lose'; got: Mon | null; evo: null | { from: Mon; to: Mon }; lvUp: number; special: boolean;
}

type View = 'title' | 'pick' | 'field' | 'battle';
type Tab = null | 'mons' | 'dex' | 'log';

export default function Game({ pool }: { pool: Q[] }) {
    const [save, setSave] = useState<Save | null>(null);
    const [has, setHas] = useState(false);
    const [view, setView] = useState<View>('title');
    const [tab, setTab] = useState<Tab>(null);
    const [pos, setPos] = useState<[number, number]>([52, 62]);
    const [walk, setWalk] = useState(0);        // 歩いている時間 (ms)。0 = 止まっている
    const [face, setFace] = useState(1);
    const [toast, setToast] = useState('');
    const [b, setB] = useState<Battle | null>(null);
    const S = useRef<Save | null>(null);
    const timers = useRef<number[]>([]);
    const lastQ = useRef('');
    const frame = useRef<HTMLDivElement | null>(null);
    const [box, setBox] = useState({ w: 375, h: 700 });
    useEffect(() => {
        const el = frame.current;
        if (!el) return;
        const fit = () => setBox({ w: el.clientWidth, h: el.clientHeight });
        fit();
        const ro = new ResizeObserver(fit);
        ro.observe(el);
        return () => ro.disconnect();
    }, []);
    const geo = useMemo(() => { const sc = Math.max(box.w / 1024, box.h / 1536); const iw = 1024 * sc, ih = 1536 * sc; return { iw, ih, ox: (box.w - iw) / 2, oy: (box.h - ih) / 2 }; }, [box]);
    const px = (x: number, y: number): [number, number] => [geo.ox + (x / 100) * geo.iw, geo.oy + (y / 100) * geo.ih];
    const later = (ms: number, f: () => void) => { timers.current.push(window.setTimeout(f, ms)); };

    useEffect(() => {
        try {
            if (location.search.includes('reset')) localStorage.removeItem(KEY);
            const s = JSON.parse(localStorage.getItem(KEY) || 'null') as Save | null;
            if (s && s.party?.length) { S.current = s; setSave(s); setHas(true); setPos(s.pos ?? [52, 62]); }
        } catch { /* 記録なしで始める */ }
        count('sm_open');
        const t = timers.current;
        return () => { t.forEach(x => window.clearTimeout(x)); };
    }, []);
    const write = useCallback((f: (s: Save) => Save) => {
        if (!S.current) return;
        const next = f(S.current);
        S.current = next; setSave(next);
        try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* 保存できなくても続ける */ }
    }, []);
    const say = (t: string) => { setToast(t); later(2200, () => setToast('')); };

    const learned = useMemo(() => (save ? Object.values(save.words).filter(w => w[3] >= 2).length : 0), [save]);
    const learning = useMemo(() => (save ? Object.values(save.words).filter(w => w[0] >= 1 && w[3] < 2).length : 0), [save]);

    // ---- 始める ----
    const begin = (el: El) => {
        const s: Save = { party: [mk(el, 1, 3)], act: 0, dex: [`${el}-1`], words: {}, lv: 0, recent: [], rival: false, pos: [52, 62], wins: 0 };
        S.current = s; setSave(s); setHas(true);
        try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* 保存できなくても続ける */ }
        count('sm_pick'); setPos([52, 62]); setView('field');
    };

    // ---- 問題を選ぶ: いまの段 50%、苦手 30%、1つ上の段 20% ----
    const nextAsk = (): Ask => {
        const s = S.current!;
        const at = (lv: number) => pool.filter(q => q.lv === lv && q.id !== lastQ.current);
        const missed = pool.filter(q => { const w = s.words[q.id]; return w && w[1] > 0 && w[3] < 2 && w[0] <= w[1] && q.id !== lastQ.current; });
        const r = Math.random();
        let from: Q[];
        if (r < 0.3 && missed.length) from = missed;
        else if (r < 0.5 && s.lv < 4) from = at(s.lv + 1);
        else { const cur = at(s.lv); const fresh = cur.filter(q => !s.words[q.id]); from = fresh.length && Math.random() < 0.7 ? fresh : cur; }
        const q = from[rnd(from.length)] ?? pool[rnd(pool.length)];
        lastQ.current = q.id;
        const mode: Ask['mode'] = (s.words[q.id]?.[0] ?? 0) >= 1 && Math.random() < 0.35 ? 'je' : 'ej';
        const right = mode === 'ej' ? q.ja : q.w;
        const choices = shuffle([right, ...(mode === 'ej' ? q.wrongJa : q.wrongEn)]);
        return { q, mode, choices, ans: choices.indexOf(right) };
    };

    // ---- 歩く ----
    const goTo = (x: number, y: number, then?: () => void) => {
        if (walk || view !== 'field' || tab) return;
        const d = Math.hypot(x - pos[0], (y - pos[1]) * 1.5);
        const ms = Math.max(250, Math.min(1600, d * 22));
        setFace(x < pos[0] ? -1 : 1); setWalk(ms); setPos([x, y]);
        later(ms, () => { setWalk(0); write(s => ({ ...s, pos: [x, y] })); then?.(); });
    };
    const startBattle = (foes: Mon[], wild: boolean, rival: boolean) => {
        setB({ foes, fi: 0, wild, rival, ask: nextAsk(), picked: null, combo: 0, busy: false, msg: wild ? `やせいの ${nameOf(foes[0])} が あらわれた` : 'トレーナーの リオが しょうぶを しかけてきた', hitFoe: 0, hitMe: 0, dmgFoe: '', dmgMe: '', end: null, got: null, evo: null, lvUp: 0, special: false });
        setView('battle');
    };
    const spot = (id: SpotId) => {
        const sp = SPOTS.find(x => x.id === id)!;
        const s = S.current!;
        if (id === 'deep' && !s.rival) { say('森の奥は、リオに勝つと進める'); return; }
        goTo(sp.x + (id === 'rival' ? -9 : 0), sp.y + (id === 'rival' ? 4 : Math.max(5, (76 / geo.ih) * 100)), () => {
            if (id === 'home') { write(v => ({ ...v, party: v.party.map(m => ({ ...m, hp: maxHp(m) })) })); say('みんな 元気になった'); return; }
            if (!S.current!.party.some(m => m.hp > 0)) { say('みんな つかれている。家で休もう'); return; }
            if (id === 'rival') {
                const mine = S.current!.party[0].el;
                const counter: El = mine === 'fire' ? 'water' : mine === 'water' ? 'grass' : mine === 'grass' ? 'fire' : 'dark';
                startBattle([mk('thunder', 1, s.rival ? 6 : 4), mk(counter, s.rival ? 2 : 1, s.rival ? 7 : 5)], false, true);
                return;
            }
            const z = WILD[id];
            startBattle([mk(z.els[rnd(z.els.length)], z.st, z.lv[0] + rnd(z.lv[1] - z.lv[0] + 1))], true, false);
        });
    };

    // ---- 答える ----
    const answer = (k: number) => {
        if (!b || b.busy || b.end || b.picked !== null) return;
        const s = S.current!;
        const day = today();
        const ok = k === b.ask.ans;
        const q = b.ask.q;
        const me = s.party[s.act];
        const foe = b.foes[b.fi];
        const combo = ok ? b.combo + 1 : 0;
        const special = ok && combo >= 5;
        const mult = special ? 2.5 : combo >= 3 ? 1.5 : 1;
        const hit = ok ? Math.max(2, Math.round((atk(me) * 1.6 - def(foe) * 0.8) * mult * elMult(me.el, foe.el))) : 0;
        const foeHp = Math.max(0, foe.hp - hit);
        foe.hp = foeHp;

        // 言葉の記録と、英語の段の上げ下げ (直近20問の1回目の正解率)
        let lvMsg = '';
        write(v => {
            const w = v.words[q.id] ?? [0, 0, 0, 0];
            const first = !v.words[q.id];
            const rec: [number, number, number, number] = ok ? [w[0] + 1, w[1], day, w[2] === day ? w[3] : w[3] + 1] : [w[0], w[1] + 1, w[2], w[3]];
            let recent = v.recent, lv = v.lv;
            if (first && q.lv === v.lv) {
                recent = [...v.recent, ok ? 1 : 0].slice(-20);
                if (recent.length >= 10) {
                    const rate = recent.reduce((a, x) => a + x, 0) / recent.length;
                    if (rate >= 0.85 && lv < 4) { lv++; recent = []; lvMsg = `英語レベルが上がった (${BANDS[lv]})`; }
                    else if (rate <= 0.5 && lv > 0) { lv--; recent = []; lvMsg = `英語レベルを合わせた (${BANDS[lv]})`; }
                }
            }
            const party = v.party.map((m, i) => (i === v.act && ok && !m.kn.includes(q.id) ? { ...m, kn: [...m.kn, q.id] } : m));
            return { ...v, words: { ...v.words, [q.id]: rec }, recent, lv, party };
        });
        if (lvMsg) say(lvMsg);

        setB({ ...b, picked: k, combo: special ? 0 : combo, busy: true, special, hitFoe: ok ? b.hitFoe + 1 : b.hitFoe, dmgFoe: ok ? `-${hit}` : 'ミス', dmgMe: '',
            msg: ok ? (special ? `${nameOf(me)}の ひっさつ` : combo >= 3 ? `${combo}れんぞく せいかい` : `${nameOf(me)}の こうげき`) : `こたえは「${b.ask.mode === 'ej' ? q.ja : q.w}」` });

        later(ok ? 900 : 1700, () => {
            if (foeHp <= 0) {
                if (b.fi + 1 < b.foes.length) {
                    setB(x => x && ({ ...x, fi: x.fi + 1, picked: null, busy: false, dmgFoe: '', ask: nextAsk(), msg: `リオは ${nameOf(x.foes[x.fi + 1])}を くりだした` }));
                    return;
                }
                finish(true);
                return;
            }
            // 相手の番
            const cur = S.current!;
            const m = cur.party[cur.act];
            const back = Math.max(1, Math.round((atk(foe) * 0.9 - def(m) * 0.6) * elMult(foe.el, m.el)));
            const hp = Math.max(0, m.hp - back);
            write(v => ({ ...v, party: v.party.map((x, i) => (i === v.act ? { ...x, hp } : x)) }));
            setB(x => x && ({ ...x, hitMe: x.hitMe + 1, dmgMe: `-${back}`, dmgFoe: '', msg: `${nameOf(foe)}の こうげき` }));
            later(800, () => {
                if (hp <= 0) {
                    const v = S.current!;
                    const alive = v.party.findIndex(x => x.hp > 0);
                    if (alive < 0) { finish(false); return; }
                    write(y => ({ ...y, act: alive }));
                    setB(x => x && ({ ...x, picked: null, busy: false, dmgMe: '', ask: nextAsk(), msg: `${nameOf(v.party[alive])}に こうたい` }));
                    return;
                }
                setB(x => x && ({ ...x, picked: null, busy: false, dmgMe: '', ask: nextAsk() }));
            });
        });
    };

    const finish = (won: boolean) => {
        const s = S.current!;
        if (!b) return;
        if (!won) {
            write(v => ({ ...v, party: v.party.map(m => ({ ...m, hp: maxHp(m) })), act: 0, pos: [34, 70] }));
            setPos([34, 70]);
            setB(x => x && ({ ...x, end: 'lose', busy: false, msg: 'めのまえが まっくらに なった' }));
            return;
        }
        const foe = b.foes[b.foes.length - 1];
        let me = { ...s.party[s.act] };
        let lvUp = 0;
        me.xp += b.foes.reduce((a, f) => a + f.lv * 4 + f.st * 4, 0);
        while (me.xp >= xpNeed(me.lv)) { me.xp -= xpNeed(me.lv); me.lv++; lvUp++; me.hp += 5; }
        // 進化: 当てた言葉の数。3段目は、別の日にも当てた言葉が要る
        const words = Object.values(s.words).filter(w => w[3] >= 2).length;
        let evo: Battle['evo'] = null;
        if (me.st === 1 && me.kn.length >= EVO2) { const to = { ...me, st: 2 as const }; to.hp = maxHp(to); evo = { from: me, to }; me = to; }
        else if (me.st === 2 && me.kn.length >= EVO3 && words >= EVO3_LEARNED) { const to = { ...me, st: 3 as const }; to.hp = maxHp(to); evo = { from: me, to }; me = to; }
        // 捕獲: まだ仲間にいない系統なら、仲間になる
        const got = b.wild && !s.party.some(m => m.el === foe.el) && s.party.length < 5 ? mk(foe.el, foe.st, foe.lv) : null;
        me.hp = Math.min(maxHp(me), me.hp + Math.round(maxHp(me) * 0.3));   // 勝つと3割もどる
        write(v => {
            const party = v.party.map((m, i) => (i === v.act ? me : m));
            if (got) party.push(got);
            const dex = [...new Set([...v.dex, `${me.el}-${me.st}`, ...(got ? [`${got.el}-${got.st}`] : [])])];
            return { ...v, party, dex, wins: v.wins + 1, rival: v.rival || b.rival };
        });
        if (s.wins === 0) count('sm_b1_win');
        if (got) count('sm_catch');
        if (evo) count('sm_evo');
        if (b.rival) count('sm_rival_win');
        setB(x => x && ({ ...x, end: 'win', busy: false, got, evo, lvUp, msg: b.rival ? 'リオに かった' : `${nameOf(foe)}を たおした` }));
    };
    const swap = () => {
        if (!b || b.busy || b.end) return;
        const s = S.current!;
        for (let k = 1; k < s.party.length; k++) { const i = (s.act + k) % s.party.length; if (s.party[i].hp > 0) { write(v => ({ ...v, act: i })); setB({ ...b, msg: `${nameOf(s.party[i])}に こうたい` }); return; } }
    };
    const leave = () => { setB(null); setView('field'); };

    const quest = !save ? '' : !save.rival ? 'トレーナーのリオに勝つ' : save.dex.length < 15 ? `図鑑をうめる (${save.dex.length} / 15)` : '図鑑がそろった';
    const me = save ? save.party[save.act] : null;

    return (
        <div id="stmon" style={{ position: 'fixed', inset: 0, background: '#0F172A', display: 'flex', justifyContent: 'center', fontFamily: '"Hiragino Sans", "Yu Gothic", system-ui, sans-serif', userSelect: 'none', WebkitUserSelect: 'none', touchAction: 'manipulation', color: '#fff' }}>
            <style>{CSS}</style>
            <div ref={frame} style={{ position: 'relative', width: '100%', maxWidth: 480, height: '100%', overflow: 'hidden', background: '#1E293B' }}>

                {view === 'title' && (
                    <div style={{ position: 'absolute', inset: 0, background: '#4C8A22 url(/study-monster/title.webp) top center / 100% auto no-repeat' }}>
                        <div style={{ position: 'absolute', left: 0, right: 0, top: box.w * 1.5 - 70, height: 72, background: 'linear-gradient(180deg, rgba(76,138,34,0) 0%, #4C8A22 100%)' }} />
                        <div style={{ position: 'absolute', left: 0, right: 0, top: Math.min(box.w * 1.5 - 150, box.h - 330), display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 4 }}>
                            {(['fire', 'water', 'grass'] as El[]).map((el, i) => <img key={el} src={`/study-monster/${el}-1.webp`} alt="" className="sm-bob" style={{ width: i === 1 ? '27%' : '30%', animationDelay: `${i * 0.3}s`, filter: 'drop-shadow(0 6px 6px rgba(0,0,0,.35))' }} />)}
                        </div>
                        <div style={{ position: 'absolute', left: 0, right: 0, bottom: '6%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                            <button data-start onClick={() => { count('sm_start'); setView('pick'); }} style={btnGold}>はじめから</button>
                            {has && <button data-continue onClick={() => setView('field')} style={btnNavy}>つづきから</button>}
                            <div style={{ fontSize: 10, color: '#fff', textShadow: '0 1px 3px #000', letterSpacing: '0.1em' }}>試作版</div>
                        </div>
                    </div>
                )}

                {view === 'pick' && (
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#BFE3FF 0%,#E8F7E4 60%,#CDEBC0 100%)', color: '#0F172A', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 20, gap: 14 }}>
                        <div style={{ fontSize: 20, fontWeight: 900, letterSpacing: '0.08em' }}>さいしょの 1体を えらぶ</div>
                        {(['fire', 'water', 'grass'] as El[]).map(el => (
                            <button key={el} data-pick={el} onClick={() => begin(el)} style={{ width: '100%', maxWidth: 360, display: 'flex', alignItems: 'center', gap: 14, background: '#fff', border: `3px solid ${LINES[el].color}`, borderRadius: 20, padding: '10px 16px', boxShadow: '0 8px 20px rgba(15,23,42,.15)', cursor: 'pointer' }}>
                                <img src={`/study-monster/${el}-1.webp`} alt="" style={{ width: 96, height: 96, objectFit: 'contain' }} />
                                <div style={{ textAlign: 'left' }}>
                                    <div style={{ fontSize: 20, fontWeight: 900, color: '#0F172A' }}>{LINES[el].names[0]}</div>
                                    <div style={{ display: 'inline-block', marginTop: 6, fontSize: 12, fontWeight: 800, color: '#fff', background: LINES[el].color, borderRadius: 999, padding: '3px 12px' }}>{LINES[el].el}</div>
                                </div>
                            </button>
                        ))}
                    </div>
                )}

                {view === 'field' && save && me && (
                    <div style={{ position: 'absolute', inset: 0 }}>
                        <div data-map onClick={e => { const r = e.currentTarget.getBoundingClientRect(); const x = ((e.clientX - r.left - geo.ox) / geo.iw) * 100, y = ((e.clientY - r.top - geo.oy) / geo.ih) * 100; const lo = ((70 - geo.oy) / geo.ih) * 100, hi = ((box.h - 80 - geo.oy) / geo.ih) * 100; goTo(Math.max(4, Math.min(96, x)), Math.max(lo, Math.min(hi, y))); }}
                            style={{ position: 'absolute', inset: 0, backgroundImage: 'url(/study-monster/map.webp)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
                        {SPOTS.map(sp => {
                            const locked = sp.id === 'deep' && !save.rival;
                            return (
                                <button key={sp.id} data-spot={sp.id} onClick={() => spot(sp.id)} className={sp.id === 'rival' && !save.rival ? 'sm-bob' : ''}
                                    style={{ position: 'absolute', left: px(sp.x, sp.y)[0], top: px(sp.x, sp.y)[1], transform: 'translate(-50%,-50%)', background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                                    {sp.id === 'rival' && <img src="/study-monster/rival.webp" alt="" style={{ width: 54, filter: 'drop-shadow(0 4px 3px rgba(0,0,0,.4))' }} />}
                                    <span style={{ ...bubble, background: locked ? 'rgba(15,23,42,.75)' : sp.id === 'rival' ? '#B91C1C' : sp.id === 'home' ? '#0E7490' : '#166534', opacity: locked ? 0.8 : 1 }}>{sp.id === 'rival' ? (save.rival ? 'リオ (もう1回)' : 'バトル  リオ') : locked ? '森の奥 (リオに勝つと進める)' : sp.label}</span>
                                </button>
                            );
                        })}
                        <img data-hero src="/study-monster/hero.webp" alt="" className={walk ? 'sm-walk' : ''}
                            style={{ position: 'absolute', left: px(pos[0], pos[1])[0], top: px(pos[0], pos[1])[1], width: 58, marginLeft: -29, marginTop: -58, transition: `left ${walk}ms linear, top ${walk}ms linear`, transform: `scaleX(${face})`, filter: 'drop-shadow(0 5px 3px rgba(0,0,0,.45))', pointerEvents: 'none' }} />

                        <div style={{ position: 'absolute', top: 8, left: 8, right: 8, display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', pointerEvents: 'none' }}>
                            <span style={{ ...chip, fontSize: 14, fontWeight: 900 }}>はじまりの森</span>
                            <span style={{ flex: 1 }} />
                            <span style={chip}>図鑑 {save.dex.length} / 15</span>
                            <span data-level style={chip}>英語レベル {BANDS[save.lv]}</span>
                            <span style={{ flexBasis: '100%', height: 0 }} />
                            <span style={{ ...chip, fontSize: 12 }}>クエスト: {quest}</span>
                        </div>

                        <button data-party onClick={() => setTab('mons')} style={{ position: 'absolute', left: 8, bottom: 74, display: 'flex', alignItems: 'center', gap: 8, ...panel, padding: '6px 12px 6px 6px', cursor: 'pointer' }}>
                            <img src={img(me)} alt="" style={{ width: 52, height: 52, objectFit: 'contain', background: 'rgba(255,255,255,.12)', borderRadius: 10 }} />
                            <div style={{ textAlign: 'left' }}>
                                <div style={{ fontSize: 13, fontWeight: 900 }}>{nameOf(me)} <span style={{ color: '#FDE68A', fontSize: 11 }}>Lv.{me.lv}</span></div>
                                <Bar v={me.hp} max={maxHp(me)} w={96} />
                            </div>
                        </button>
                        <Nav tab={tab} setTab={setTab} />
                    </div>
                )}

                {view === 'battle' && b && save && me && (() => {
                    const foe = b.foes[b.fi];
                    return (
                        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'url(/study-monster/battle.webp)', backgroundSize: 'cover', backgroundPosition: 'center' }}>
                            <div style={{ position: 'absolute', top: 10, left: 10, ...panel, padding: '8px 12px', minWidth: 150 }}>
                                <div style={{ fontSize: 13, fontWeight: 900 }}>{nameOf(foe)} <span style={{ color: '#FDE68A', fontSize: 11 }}>Lv.{foe.lv}</span> <El el={foe.el} /></div>
                                <Bar v={foe.hp} max={maxHp(foe)} w={130} />
                            </div>
                            <img key={`f${b.fi}-${b.hitFoe}`} data-foe src={img(foe)} alt="" className={b.hitFoe ? 'sm-hit' : 'sm-in'} style={{ position: 'absolute', right: '6%', top: '13%', width: foe.st === 1 ? '34%' : '44%', maxHeight: '26%', objectFit: 'contain', transform: 'scaleX(-1)', filter: 'drop-shadow(0 8px 6px rgba(0,0,0,.35))', opacity: b.end === 'win' ? 0 : 1, transition: 'opacity .5s' }} />
                            {b.dmgFoe && <div key={`df${b.hitFoe}${b.picked}`} className="sm-pop" style={{ position: 'absolute', right: '18%', top: '12%', fontSize: 30, fontWeight: 900, color: b.dmgFoe === 'ミス' ? '#E2E8F0' : '#FDE047', textShadow: '0 2px 0 #7C2D12, 0 0 8px rgba(0,0,0,.6)' }}>{b.dmgFoe}</div>}
                            <img key={`m${save.act}-${b.hitMe}`} data-me src={img(me)} alt="" className={b.hitMe ? 'sm-hit' : 'sm-in'} style={{ position: 'absolute', left: '5%', top: '30%', width: me.st === 1 ? '38%' : '48%', maxHeight: '26%', objectFit: 'contain', filter: 'drop-shadow(0 8px 6px rgba(0,0,0,.35))' }} />
                            {b.dmgMe && <div key={`dm${b.hitMe}`} className="sm-pop" style={{ position: 'absolute', left: '20%', top: '29%', fontSize: 28, fontWeight: 900, color: '#FCA5A5', textShadow: '0 2px 0 #7F1D1D, 0 0 8px rgba(0,0,0,.6)' }}>{b.dmgMe}</div>}
                            {b.special && <div className="sm-flash" style={{ position: 'absolute', inset: 0, background: '#fff', pointerEvents: 'none' }} />}
                            <div style={{ position: 'absolute', right: 10, top: '43%', ...panel, padding: '8px 12px', minWidth: 150 }}>
                                <div style={{ fontSize: 13, fontWeight: 900 }}>{nameOf(me)} <span style={{ color: '#FDE68A', fontSize: 11 }}>Lv.{me.lv}</span> <El el={me.el} /></div>
                                <Bar v={me.hp} max={maxHp(me)} w={130} />
                            </div>

                            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '10px 12px 14px', background: 'linear-gradient(180deg, rgba(15,23,42,0) 0%, rgba(15,23,42,.92) 14%)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: 26, margin: '14px 2px 6px' }}>
                                    <span data-msg style={{ fontSize: 13, fontWeight: 700 }}>{b.msg}</span>
                                    {b.combo >= 2 && <span style={{ fontSize: 13, fontWeight: 900, color: '#FDE047' }}>{b.combo} れんぞく</span>}
                                </div>
                                {!b.end && (
                                    <>
                                        <div style={{ background: '#fff', color: '#0F172A', borderRadius: 16, padding: '12px 14px', textAlign: 'center', border: '3px solid #FBBF24' }}>
                                            <div style={{ fontSize: 11, fontWeight: 800, color: '#64748B', letterSpacing: '0.1em' }}>{b.ask.mode === 'ej' ? 'いみを えらぼう' : 'えいごを えらぼう'}</div>
                                            <div data-word style={{ fontSize: b.ask.mode === 'ej' ? 30 : 22, fontWeight: 900, fontFamily: b.ask.mode === 'ej' ? 'Georgia, serif' : undefined, marginTop: 2 }}>{b.ask.mode === 'ej' ? b.ask.q.w : b.ask.q.ja}</div>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 8 }}>
                                            {b.ask.choices.map((c, k) => {
                                                const done = b.picked !== null;
                                                const right = done && k === b.ask.ans;
                                                const wrong = done && k === b.picked && k !== b.ask.ans;
                                                return <button key={`${b.ask.q.id}${k}`} data-c={k} data-right={k === b.ask.ans ? 1 : 0} disabled={done} onClick={() => answer(k)}
                                                    style={{ minHeight: 54, borderRadius: 14, border: `3px solid ${right ? '#22C55E' : wrong ? '#EF4444' : '#334155'}`, background: right ? '#DCFCE7' : wrong ? '#FEE2E2' : '#F8FAFC', color: '#0F172A', fontSize: 15, fontWeight: 800, padding: '6px 8px', cursor: 'pointer', lineHeight: 1.3, opacity: done && !right && !wrong ? 0.5 : 1 }}>{c}</button>;
                                            })}
                                        </div>
                                        {save.party.filter(m => m.hp > 0).length > 1 && <button data-swap onClick={swap} style={{ ...btnNavy, width: '100%', marginTop: 8, padding: '8px 0', fontSize: 13 }}>こうたい</button>}
                                    </>
                                )}
                                {b.end && (
                                    <div data-end style={{ background: '#fff', color: '#0F172A', borderRadius: 18, padding: 16, textAlign: 'center', border: `3px solid ${b.end === 'win' ? '#FBBF24' : '#94A3B8'}` }}>
                                        <div style={{ fontSize: 20, fontWeight: 900 }}>{b.end === 'win' ? 'かった' : 'まけた'}</div>
                                        {b.end === 'lose' && <div style={{ fontSize: 13, color: '#475569', marginTop: 6 }}>家にもどって、みんな元気になった。</div>}
                                        {b.lvUp > 0 && <div style={{ fontSize: 14, fontWeight: 800, marginTop: 6 }}>{nameOf(me)}は Lv.{me.lv}に なった</div>}
                                        {b.evo && (
                                            <div data-evo style={{ marginTop: 10, padding: 10, borderRadius: 14, background: 'linear-gradient(180deg,#FEF9C3,#FDE68A)' }}>
                                                <img src={img(b.evo.to)} alt="" className="sm-evo" style={{ width: 150, height: 150, objectFit: 'contain' }} />
                                                <div style={{ fontSize: 15, fontWeight: 900 }}>{nameOf(b.evo.from)}は {nameOf(b.evo.to)}に 進化した</div>
                                            </div>
                                        )}
                                        {b.got && (
                                            <div data-got style={{ marginTop: 10, padding: 10, borderRadius: 14, background: '#ECFDF5' }}>
                                                <img src={img(b.got)} alt="" className="sm-in" style={{ width: 110, height: 110, objectFit: 'contain' }} />
                                                <div style={{ fontSize: 15, fontWeight: 900 }}>{nameOf(b.got)}が 仲間になった</div>
                                                <div style={{ fontSize: 12, color: '#047857', marginTop: 2 }}>図鑑 {save.dex.length} / 15</div>
                                            </div>
                                        )}
                                        {b.end === 'win' && !b.evo && me.st < 3 && <div style={{ fontSize: 12, color: '#475569', marginTop: 8 }}>{evoHint(me, learned)}</div>}
                                        <button data-leave onClick={leave} style={{ ...btnGold, width: '100%', marginTop: 12 }}>森にもどる</button>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })()}

                {tab && save && view === 'field' && (
                    <div data-sheet style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 64, background: 'rgba(248,250,252,.97)', color: '#0F172A', overflowY: 'auto', overflowX: 'hidden', boxSizing: 'border-box', padding: '16px 14px 24px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                            <div style={{ fontSize: 18, fontWeight: 900 }}>{tab === 'mons' ? 'モンスター' : tab === 'dex' ? `図鑑  ${save.dex.length} / 15` : 'きろく'}</div>
                            <button data-close onClick={() => setTab(null)} style={{ border: 'none', background: '#E2E8F0', borderRadius: 999, padding: '6px 14px', fontSize: 13, fontWeight: 800, cursor: 'pointer', color: '#0F172A' }}>とじる</button>
                        </div>
                        {tab === 'mons' && save.party.map((m, i) => (
                            <button key={i} data-mon={i} onClick={() => m.hp > 0 && write(v => ({ ...v, act: i }))} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, background: '#fff', border: `3px solid ${i === save.act ? '#FBBF24' : '#E2E8F0'}`, borderRadius: 16, padding: 10, marginBottom: 10, cursor: 'pointer', color: '#0F172A', textAlign: 'left', boxSizing: 'border-box' }}>
                                <img src={img(m)} alt="" style={{ width: 76, height: 76, objectFit: 'contain', flexShrink: 0 }} />
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontSize: 16, fontWeight: 900 }}>{nameOf(m)} <span style={{ fontSize: 12, color: '#B45309' }}>Lv.{m.lv}</span> <El el={m.el} />{i === save.act && <span style={{ fontSize: 11, color: '#B45309', marginLeft: 6 }}>先頭</span>}</div>
                                    <Bar v={m.hp} max={maxHp(m)} w={120} dark />
                                    <div style={{ fontSize: 11, color: '#475569', marginTop: 4 }}>こうげき {atk(m)}　ぼうぎょ {def(m)}　当てた言葉 {m.kn.length}</div>
                                    {m.st < 3 && <div style={{ fontSize: 11, color: '#047857', marginTop: 2, fontWeight: 700 }}>{evoHint(m, learned)}</div>}
                                </div>
                            </button>
                        ))}
                        {tab === 'dex' && (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                                {ELS.flatMap(el => ([1, 2, 3] as const).map(st => {
                                    const own = save.dex.includes(`${el}-${st}`);
                                    const no = ELS.indexOf(el) * 3 + st;
                                    return (
                                        <div key={`${el}${st}`} data-dex={own ? 1 : 0} style={{ background: own ? '#fff' : '#E2E8F0', border: `2px solid ${own ? LINES[el].color : '#CBD5E1'}`, borderRadius: 14, padding: '8px 6px', textAlign: 'center' }}>
                                            <div style={{ fontSize: 10, color: '#64748B', fontWeight: 700 }}>No.{String(no).padStart(3, '0')}</div>
                                            <img src={img({ el, st })} alt="" style={{ width: '100%', height: 78, objectFit: 'contain', filter: own ? undefined : 'brightness(0) opacity(.55)' }} />
                                            <div style={{ fontSize: 12, fontWeight: 900 }}>{own ? LINES[el].names[st - 1] : '？？？'}</div>
                                        </div>
                                    );
                                }))}
                            </div>
                        )}
                        {tab === 'log' && (
                            <div style={{ display: 'grid', gap: 10 }}>
                                <Row k="英語レベル (自動)" v={`${BANDS[save.lv]}`} />
                                <Row k="覚えかけの言葉" v={`${learning}`} />
                                <Row k="別の日にも当てた言葉 (習得)" v={`${learned}`} />
                                <Row k="勝った数" v={`${save.wins}`} />
                                <p style={{ fontSize: 12, color: '#475569', lineHeight: 1.8, margin: '4px 2px 0' }}>言葉は、別の日にもう1回当てると「習得」になる。まちがえた言葉は、戦っているうちにまた出てくる。</p>
                            </div>
                        )}
                    </div>
                )}

                {toast && <div data-toast style={{ position: 'absolute', left: '50%', top: '40%', transform: 'translateX(-50%)', ...panel, padding: '10px 18px', fontSize: 14, fontWeight: 800, whiteSpace: 'nowrap', zIndex: 20 }}>{toast}</div>}
            </div>
        </div>
    );
}

const evoHint = (m: Mon, learned: number) => m.st === 1
    ? `進化まで あと ${Math.max(0, EVO2 - m.kn.length)}語`
    : `つぎの進化: 当てた言葉 ${Math.min(m.kn.length, EVO3)} / ${EVO3}、別の日にも当てた言葉 ${Math.min(learned, EVO3_LEARNED)} / ${EVO3_LEARNED}`;

function Bar({ v, max, w, dark }: { v: number; max: number; w: number; dark?: boolean }) {
    const r = Math.max(0, Math.min(1, v / max));
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
            <div style={{ width: w, height: 8, borderRadius: 999, background: dark ? '#E2E8F0' : 'rgba(255,255,255,.25)', overflow: 'hidden' }}>
                <div style={{ width: `${r * 100}%`, height: '100%', background: r > 0.5 ? '#22C55E' : r > 0.2 ? '#EAB308' : '#EF4444', transition: 'width .4s' }} />
            </div>
            <span style={{ fontSize: 10, fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>{v}/{max}</span>
        </div>
    );
}
function El({ el }: { el: El }) {
    return <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 900, color: '#fff', background: LINES[el].color, borderRadius: 999, padding: '1px 7px', marginLeft: 4, verticalAlign: 'middle' }}>{LINES[el].el}</span>;
}
function Row({ k, v }: { k: string; v: string }) {
    return <div style={{ display: 'flex', justifyContent: 'space-between', background: '#fff', border: '2px solid #E2E8F0', borderRadius: 14, padding: '12px 14px', fontSize: 14, fontWeight: 800 }}><span>{k}</span><span>{v}</span></div>;
}
function Nav({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
    const items: [Tab, string][] = [[null, '冒険'], ['mons', 'モンスター'], ['dex', '図鑑'], ['log', 'きろく']];
    return (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 64, display: 'flex', background: 'linear-gradient(180deg,#1E3A8A,#0F172A)', borderTop: '3px solid #FBBF24', zIndex: 10 }}>
            {items.map(([t, label]) => (
                <button key={label} data-nav={t ?? 'field'} onClick={() => setTab(t)} style={{ flex: 1, border: 'none', background: tab === t ? 'rgba(251,191,36,.22)' : 'none', color: tab === t ? '#FDE68A' : '#E2E8F0', fontSize: 13, fontWeight: 900, letterSpacing: '0.04em', cursor: 'pointer' }}>{label}</button>
            ))}
        </div>
    );
}

const panel: CSSProperties = { background: 'rgba(15,23,42,.82)', border: '2px solid #FBBF24', borderRadius: 14, color: '#fff', boxShadow: '0 4px 10px rgba(0,0,0,.3)' };
const chip: CSSProperties = { background: 'rgba(15,23,42,.8)', border: '1.5px solid rgba(251,191,36,.9)', borderRadius: 999, padding: '5px 12px', fontSize: 11, fontWeight: 800, color: '#fff', whiteSpace: 'nowrap' };
const bubble: CSSProperties = { border: '2px solid #fff', borderRadius: 999, padding: '4px 12px', fontSize: 12, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap', boxShadow: '0 3px 6px rgba(0,0,0,.35)' };
const btnGold: CSSProperties = { minWidth: 220, border: '3px solid #FEF3C7', background: 'linear-gradient(180deg,#FBBF24,#D97706)', color: '#fff', borderRadius: 16, padding: '13px 0', fontSize: 18, fontWeight: 900, letterSpacing: '0.12em', textShadow: '0 2px 0 rgba(120,53,15,.6)', boxShadow: '0 6px 14px rgba(0,0,0,.35)', cursor: 'pointer' };
const btnNavy: CSSProperties = { minWidth: 180, border: '2px solid #93C5FD', background: 'linear-gradient(180deg,#2563EB,#1E3A8A)', color: '#fff', borderRadius: 14, padding: '10px 0', fontSize: 15, fontWeight: 900, letterSpacing: '0.1em', boxShadow: '0 4px 10px rgba(0,0,0,.3)', cursor: 'pointer' };

const CSS = `
#stmon button:active { filter: brightness(.92); }
@keyframes smBob { 0%,100% { translate: 0 0; } 50% { translate: 0 -6px; } }
.sm-bob { animation: smBob 1.6s ease-in-out infinite; }
@keyframes smWalk { 0%,100% { translate: 0 0; } 50% { translate: 0 -5px; } }
.sm-walk { animation: smWalk .28s linear infinite; }
@keyframes smHit { 0% { translate: 0 0; filter: brightness(3); } 20% { translate: -8px 0; } 40% { translate: 8px 0; } 60% { translate: -5px 0; } 100% { translate: 0 0; } }
.sm-hit { animation: smHit .45s ease-out; }
@keyframes smIn { from { opacity: 0; scale: .7; } to { opacity: 1; scale: 1; } }
.sm-in { animation: smIn .4s ease-out; }
@keyframes smPop { 0% { opacity: 0; translate: 0 10px; scale: .6; } 25% { opacity: 1; scale: 1.25; } 100% { opacity: 0; translate: 0 -34px; scale: 1; } }
.sm-pop { animation: smPop .9s ease-out forwards; }
@keyframes smFlash { 0% { opacity: .85; } 100% { opacity: 0; } }
.sm-flash { animation: smFlash .5s ease-out forwards; }
@keyframes smEvo { 0% { filter: brightness(0) invert(1); scale: .6; } 60% { filter: brightness(0) invert(1); scale: 1.1; } 100% { filter: none; scale: 1; } }
.sm-evo { animation: smEvo 1.4s ease-out; }
`;
