'use client';

/**
 * えいごかるた。英語の声が流れる → 絵の札を先に押したほうが取る。字が読めなくても遊べる。
 *
 *   おやこで たいせん: 端末を2人の間に置く。下が子ども、上が大人(上半分は逆さに描く)。同じ札が両方に並ぶ。
 *                      大人は、声のあと少し待たないと押せない(手かげん)。勝ち負けで自動で変わる。
 *   ふたりで きょうりょく: 札を半分ずつ持つ。声の札を持っているほうが押す。ドラゴンがケーキに着く前に取りきる。
 *   ひとりで あそぶ: 町のともだちが相手。相手の速さは、勝ち負けで変わる。
 *
 * 取った札は図鑑に入り、忘れかけた頃(1日・4日・14日あと)にまた場に出やすくなる。
 * 記録は端末の中だけ(localStorage の karuta:v1)。子ども向けの画面の言葉は、ひらがなとカタカナだけ。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import DATA from '@/data/english/karuta-words.json';

interface Word { id: string; word: string; ja: string; topic: string }
interface Friend { id: string; name: string }
type Mode = 'vs' | 'coop' | 'solo';
type Side = 'top' | 'bottom';
type Topic = 'all' | 'animal' | 'food';
const WORDS = DATA.words as Word[];
const FRIENDS = DATA.friends as Friend[];
const BY_ID: Record<string, Word> = Object.fromEntries(WORDS.map(w => [w.id, w]));
const art = (id: string) => `/karuta/art/${id}.webp`;
const voiceUrl = (id: string) => `/karuta/voice/${id}.mp3`;

/* ---------- 記録(端末の中だけ) ---------- */
interface Rec { got: number; miss: number; seen: number; due: number; last: number }
interface Store { words: Record<string, Rec>; plays: Record<Mode, number>; wait: number; bot: number; coopSec: number; streak: number; days: string[]; friend: number }
const KEY = 'karuta:v1';
const DAY = 86400000;
const AGAIN_DAYS = [1, 4, 14];
const fresh = (): Store => ({ words: {}, plays: { vs: 0, coop: 0, solo: 0 }, wait: 1000, bot: 5000, coopSec: 90, streak: 0, days: [], friend: 0 });
const load = (): Store => {
    try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && typeof v === 'object') return { ...fresh(), ...v, plays: { ...fresh().plays, ...(v.plays || {}) } }; } catch { /* こわれた記録は捨てる */ }
    return fresh();
};
const save = (s: Store) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* 保存できない端末 */ } };
const rec = (s: Store, id: string): Rec => (s.words[id] ||= { got: 0, miss: 0, seen: 0, due: 0, last: 0 });
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

/* ---------- 音 ---------- */
class Sound {
    ctx: AudioContext | null = null;
    buf: Record<string, AudioBuffer> = {};
    fallback: Record<string, HTMLAudioElement> = {};
    /** 最初の指の操作の中で呼ぶ(音の許可が要る) */
    unlock() {
        if (this.ctx) { if (this.ctx.state === 'suspended') void this.ctx.resume(); return; }
        try {
            const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
            if (AC) this.ctx = new AC();
        } catch { this.ctx = null; }
        for (const w of WORDS) void this.fetch(w.id);
    }
    async fetch(id: string) {
        if (this.buf[id] || !this.ctx) return;
        try {
            const r = await fetch(voiceUrl(id)); const a = await r.arrayBuffer();
            this.buf[id] = await this.ctx.decodeAudioData(a);
        } catch { /* 下の予備で鳴らす */ }
    }
    say(id: string) {
        const c = this.ctx; const b = this.buf[id];
        if (c && b) { const s = c.createBufferSource(); s.buffer = b; const g = c.createGain(); g.gain.value = 1; s.connect(g).connect(c.destination); s.start(); return; }
        try { const a = (this.fallback[id] ||= new Audio(voiceUrl(id))); a.currentTime = 0; void a.play().catch(() => { /* 鳴らせない */ }); } catch { /* 鳴らせない */ }
        void this.fetch(id);
    }
    tone(notes: [number, number, number][], type: OscillatorType = 'sine', vol = 0.16) {
        const c = this.ctx; if (!c) return;
        const t0 = c.currentTime;
        for (const [f, at, len] of notes) {
            const o = c.createOscillator(); const g = c.createGain(); o.type = type; o.frequency.value = f;
            g.gain.setValueAtTime(0.0001, t0 + at); g.gain.exponentialRampToValueAtTime(vol, t0 + at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + len);
            o.connect(g).connect(c.destination); o.start(t0 + at); o.stop(t0 + at + len + 0.03);
        }
    }
    ok() { this.tone([[784, 0, 0.14], [1047, 0.1, 0.22]], 'triangle'); }
    ng() { this.tone([[196, 0, 0.18]], 'square', 0.07); }
    go() { this.tone([[523, 0, 0.12]], 'triangle', 0.1); }
    win() { this.tone([[523, 0, 0.16], [659, 0.14, 0.16], [784, 0.28, 0.16], [1047, 0.42, 0.4]], 'triangle'); }
    lose() { this.tone([[392, 0, 0.2], [330, 0.18, 0.34]], 'sine', 0.12); }
}

/* ---------- 1回分の場 ---------- */
interface Round {
    mode: Mode; total: number; n: number;
    top: (string | null)[]; bottom: (string | null)[]; queue: string[];
    target: string | null; phase: 'ready' | 'listen' | 'taken' | 'over';
    score: Record<Side, number>; taker: Side | null; lock: Record<Side, number>; calledAt: number;
    shake: { side: Side; id: string; t: number } | null; hint: boolean;
    took: { id: string; side: Side }[]; dragon: number; friend: Friend; fresh: string[];
    result: 'top' | 'bottom' | 'draw' | 'win' | 'lose' | null;
}
const shuffle = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** 場に出す順。復習の時期が来た語 → まだ出会っていない語 → そのほか。同じ組の中はばらばら */
function order(s: Store, topic: Topic): string[] {
    const now = Date.now();
    const pool = WORDS.filter(w => topic === 'all' || w.topic === topic);
    const rank = (w: Word) => { const r = s.words[w.id]; if (!r || (!r.got && !r.seen)) return 1; if (r.due <= now) return 0; return 2; };
    return shuffle(pool).sort((a, b) => rank(a) - rank(b)).map(w => w.id);
}

export default function Karuta() {
    const [store, setStore] = useState<Store>(fresh);
    const [screen, setScreen] = useState<'home' | 'play' | 'result' | 'zukan'>('home');
    const [topic, setTopic] = useState<Topic>('all');
    const [R, setR] = useState<Round | null>(null);
    const [, setTick] = useState(0);
    const [size, setSize] = useState({ w: 390, h: 780 });
    const [parentOpen, setParentOpen] = useState(false);
    const rr = useRef<Round | null>(null);
    const st = useRef<Store>(store);
    const snd = useRef<Sound | null>(null);
    const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
    const loop = useRef<ReturnType<typeof setInterval> | null>(null);

    useEffect(() => { const s = load(); st.current = s; setStore(s); snd.current = new Sound(); }, []);
    useEffect(() => {
        const f = () => setSize({ w: window.innerWidth, h: window.innerHeight });
        f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f);
    }, []);
    const clearTimers = useCallback(() => { for (const t of timers.current) clearTimeout(t); timers.current = []; if (loop.current) { clearInterval(loop.current); loop.current = null; } }, []);
    useEffect(() => clearTimers, [clearTimers]);
    const later = useCallback((ms: number, f: () => void) => { timers.current.push(setTimeout(f, ms)); }, []);
    const commit = useCallback(() => { if (rr.current) setR({ ...rr.current }); }, []);
    const persist = useCallback(() => { save(st.current); setStore({ ...st.current }); }, []);

    const finish = useCallback((forced?: 'lose') => {
        const r = rr.current; if (!r || r.phase === 'over') return;
        clearTimers();
        const s = st.current;
        r.phase = 'over'; r.target = null;
        if (r.mode === 'coop') {
            r.result = forced ? 'lose' : 'win';
            s.coopSec = r.result === 'win' ? Math.max(60, s.coopSec - 5) : Math.min(150, s.coopSec + 15);
        } else {
            r.result = r.score.bottom > r.score.top ? 'bottom' : r.score.top > r.score.bottom ? 'top' : 'draw';
            if (r.mode === 'vs') {
                // 手かげん: 大人が勝ったら待ちを長く。子どもが2回つづけて勝ったら短く
                if (r.result === 'top') { s.wait = Math.min(3000, s.wait + 500); s.streak = 0; }
                else if (r.result === 'bottom') { s.streak += 1; if (s.streak >= 2) { s.wait = Math.max(0, s.wait - 250); s.streak = 0; } }
            } else {
                s.bot = r.result === 'bottom' ? Math.max(1800, Math.round(s.bot * 0.85)) : r.result === 'top' ? Math.min(7000, Math.round(s.bot * 1.2)) : s.bot;
                s.friend = (s.friend + 1) % FRIENDS.length;
            }
        }
        s.plays[r.mode] += 1;
        const d = today(); if (!s.days.includes(d)) s.days.push(d);
        persist(); commit();
        const good = r.result === 'win' || r.result === 'bottom';
        if (good) snd.current?.win(); else snd.current?.lose();
        later(900, () => setScreen('result'));
    }, [clearTimers, commit, later, persist]);

    const call = useCallback(() => {
        const r = rr.current; if (!r) return;
        const onField = (side: Side) => r[side].filter((x): x is string => !!x);
        let cands: string[];
        if (r.mode === 'coop') {
            // 持っている側を交互に近い形で。空なら、もう片方
            const first: Side = r.n % 2 === 0 ? 'bottom' : 'top';
            cands = onField(first).length ? onField(first) : onField(first === 'top' ? 'bottom' : 'top');
        } else cands = onField('bottom');
        if (!cands.length) { finish(); return; }
        r.target = cands[Math.floor(Math.random() * cands.length)];
        r.phase = 'listen'; r.hint = false; r.taker = null; r.shake = null; r.calledAt = Date.now();
        commit();
        const id = r.target;
        snd.current?.say(id);
        const again = () => { const q = rr.current; if (!q || q.phase !== 'listen' || q.target !== id) return; snd.current?.say(id); later(4500, again); };
        later(4500, again);
        later(9000, () => { const q = rr.current; if (q && q.phase === 'listen' && q.target === id) { q.hint = true; commit(); } });
        if (r.mode === 'vs' && st.current.wait > 0) later(st.current.wait + 30, () => setTick(t => t + 1));
        if (r.mode === 'solo') later(Math.round(st.current.bot * (0.8 + Math.random() * 0.4)), () => { const q = rr.current; if (q && q.phase === 'listen' && q.target === id) takeRef.current('top'); });
    }, [commit, finish, later]);

    const take = useCallback((side: Side) => {
        const r = rr.current; if (!r || r.phase !== 'listen' || !r.target) return;
        for (const t of timers.current) clearTimeout(t); timers.current = [];
        const id = r.target; const s = st.current; const now = Date.now();
        r.phase = 'taken'; r.taker = side; r.score[side] += 1; r.took.push({ id, side });
        const w = rec(s, id); w.seen += 1; w.last = now;
        const childTook = side === 'bottom';
        if (childTook) {
            if (w.got === 0) r.fresh.push(id);
            w.got += 1; w.due = now + AGAIN_DAYS[Math.min(w.got, AGAIN_DAYS.length) - 1] * DAY;
        }
        if (r.mode === 'coop') r.dragon = Math.max(0, r.dragon - 0.1);
        persist(); commit();
        snd.current?.ok();
        later(650, () => snd.current?.say(id));
        later(3000, () => {
            const q = rr.current; if (!q) return;
            // 取った札の場所に、次の札を入れる(もう無ければ空く)
            const next = q.queue.shift() || null;
            if (q.mode === 'coop') { for (const sd of ['top', 'bottom'] as Side[]) { const i = q[sd].indexOf(id); if (i >= 0) q[sd][i] = next; } }
            else { for (const sd of ['top', 'bottom'] as Side[]) { const i = q[sd].indexOf(id); if (i >= 0) q[sd][i] = next; } }
            q.n += 1;
            if (q.n >= q.total) { finish(); return; }
            q.phase = 'ready'; q.target = null; commit();
            later(500, call);
        });
    }, [call, commit, finish, later, persist]);
    const takeRef = useRef(take); takeRef.current = take;

    const tap = useCallback((side: Side, id: string) => {
        const r = rr.current; if (!r || r.phase !== 'listen' || !r.target) return;
        const now = Date.now();
        if (now < r.lock[side]) return;
        if (r.mode === 'solo' && side === 'top') return;
        if (r.mode === 'vs' && side === 'top' && now < r.calledAt + st.current.wait) return;
        if (id === r.target) { take(side); return; }
        r.lock[side] = now + 1200; r.shake = { side, id, t: now };
        if (side === 'bottom') { const w = rec(st.current, r.target); w.miss += 1; w.due = now; persist(); }
        if (r.mode === 'coop') r.dragon = Math.min(1, r.dragon + 0.05);
        snd.current?.ng(); commit();
        later(1230, () => setTick(t => t + 1));
    }, [commit, later, persist, take]);

    const start = useCallback((mode: Mode) => {
        clearTimers();
        snd.current?.unlock();
        const s = st.current;
        const q = order(s, topic);
        const total = Math.min(topic === 'all' ? 12 : 10, q.length);
        let top: (string | null)[]; let bottom: (string | null)[];
        if (mode === 'coop') { bottom = q.splice(0, 4); top = q.splice(0, 4); }
        else { const f = q.splice(0, window.innerWidth < 600 ? 6 : 8); bottom = shuffle(f); top = shuffle(f); }   // 電話は6枚(札を大きく)、タブレットは8枚
        const r: Round = {
            mode, total, n: 0, top, bottom, queue: q, target: null, phase: 'ready',
            score: { top: 0, bottom: 0 }, taker: null, lock: { top: 0, bottom: 0 }, calledAt: 0, shake: null, hint: false,
            took: [], dragon: 0, friend: FRIENDS[s.friend % FRIENDS.length], fresh: [], result: null,
        };
        rr.current = r; setR({ ...r }); setScreen('play');
        snd.current?.go();
        later(1400, call);
        if (mode === 'coop') {
            loop.current = setInterval(() => {
                const x = rr.current; if (!x || x.phase !== 'listen') return;
                x.dragon = Math.min(1, x.dragon + 0.1 / st.current.coopSec);
                if (x.dragon >= 1) { finish('lose'); return; }
                commit();
            }, 100);
        }
    }, [call, clearTimers, commit, finish, later, topic]);

    const quit = useCallback(() => { clearTimers(); rr.current = null; setR(null); setScreen('home'); }, [clearTimers]);
    const replay = useCallback(() => { const r = rr.current; if (r && r.phase === 'listen' && r.target) snd.current?.say(r.target); }, []);

    const gotN = useMemo(() => WORDS.filter(w => (store.words[w.id]?.got || 0) > 0).length, [store]);

    return (
        <div data-karuta={screen} data-phase={R?.phase || ''} data-target={R?.target || ''} data-mode={R?.mode || ''}
            onContextMenu={e => e.preventDefault()}
            style={{ minHeight: '100dvh', background: 'linear-gradient(180deg, #FFFBEB 0%, #F0FDF4 100%)', color: '#44403C', userSelect: 'none', WebkitUserSelect: 'none', WebkitTapHighlightColor: 'transparent', overflow: 'hidden' }}>
            <style>{CSS}</style>
            {screen === 'home' && <Home topic={topic} setTopic={setTopic} gotN={gotN} store={store} start={start} openZukan={() => { snd.current?.unlock(); setScreen('zukan'); }}
                parentOpen={parentOpen} setParentOpen={setParentOpen}
                setWait={ms => { st.current.wait = Math.max(0, Math.min(3000, ms)); persist(); }} />}
            {screen === 'play' && R && <Play R={R} size={size} wait={store.wait} tap={tap} quit={quit} replay={replay} />}
            {screen === 'result' && R && <Result R={R} again={() => start(R.mode)} home={quit} zukan={() => { rr.current = null; setScreen('zukan'); }} say={id => snd.current?.say(id)} />}
            {screen === 'zukan' && <Zukan store={store} back={() => setScreen('home')} say={id => snd.current?.say(id)} />}
        </div>
    );
}

/* ---------- 入口 ---------- */
const GOLD = '#D4AF37'; const GREEN = '#10B981';
function Home({ topic, setTopic, gotN, store, start, openZukan, parentOpen, setParentOpen, setWait }: {
    topic: Topic; setTopic: (t: Topic) => void; gotN: number; store: Store; start: (m: Mode) => void; openZukan: () => void;
    parentOpen: boolean; setParentOpen: (b: boolean) => void; setWait: (ms: number) => void;
}) {
    const modes: { m: Mode; title: string; sub: string; pic: string; color: string }[] = [
        { m: 'vs', title: 'おやこで たいせん', sub: 'どっちが はやいか しょうぶ', pic: 'ka07', color: GOLD },
        { m: 'coop', title: 'ふたりで きょうりょく', sub: 'ドラゴンから ケーキを まもろう', pic: 'kf01', color: GREEN },
        { m: 'solo', title: 'ひとりで あそぶ', sub: 'まちの ともだちと しょうぶ', pic: 'kf02', color: '#F59E0B' },
    ];
    const topics: { t: Topic; ja: string }[] = [{ t: 'all', ja: 'ぜんぶ' }, { t: 'animal', ja: 'どうぶつ' }, { t: 'food', ja: 'たべもの' }];
    const missed = WORDS.filter(w => (store.words[w.id]?.miss || 0) > 0).sort((a, b) => store.words[b.id].miss - store.words[a.id].miss).slice(0, 6);
    const plays = store.plays.vs + store.plays.coop + store.plays.solo;
    return (
        <div style={{ maxWidth: 520, margin: '0 auto', padding: '28px 18px 40px', overflowY: 'auto', height: '100dvh', boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 10 }}>
                {['ka01', 'ka13', 'ka05', 'ka22', 'ka12'].map((id, i) => (
                    <img key={id} src={art(id)} alt="" width={58} height={58} style={{ width: 58, height: 58, borderRadius: 14, background: '#FFFDF5', border: '2px solid #fff', boxShadow: '0 4px 10px rgba(120,113,108,0.18)', transform: `rotate(${[-8, 5, -3, 7, -6][i]}deg) translateY(${[4, -2, 5, -3, 3][i]}px)` }} />
                ))}
            </div>
            <h1 style={{ margin: '14px 0 4px', textAlign: 'center', fontSize: 38, fontWeight: 900, letterSpacing: '0.06em', color: '#292524' }}>えいごかるた</h1>
            <p style={{ margin: 0, textAlign: 'center', fontSize: 16, fontWeight: 700, color: '#78716C' }}>えいごが きこえたら、えを タッチ!</p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, margin: '22px 0 14px' }}>
                {topics.map(x => (
                    <button key={x.t} data-act={`topic-${x.t}`} onClick={() => setTopic(x.t)} style={{ padding: '9px 16px', borderRadius: 999, border: `2px solid ${topic === x.t ? GREEN : '#E7E5E4'}`, background: topic === x.t ? '#ECFDF5' : '#fff', color: topic === x.t ? '#047857' : '#78716C', fontWeight: 900, fontSize: 15, fontFamily: 'inherit', cursor: 'pointer' }}>{x.ja}</button>
                ))}
            </div>

            <div style={{ display: 'grid', gap: 12 }}>
                {modes.map(x => (
                    <button key={x.m} data-act={`mode-${x.m}`} onClick={() => start(x.m)} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', borderRadius: 22, border: '2px solid #fff', borderBottom: `6px solid ${x.color}`, background: '#fff', boxShadow: '0 8px 20px rgba(120,113,108,0.16)', textAlign: 'left', fontFamily: 'inherit', cursor: 'pointer' }}>
                        <img src={art(x.pic)} alt="" width={64} height={64} style={{ width: 64, height: 64, borderRadius: 16, background: '#FFFDF5', flex: 'none' }} />
                        <span style={{ display: 'grid', gap: 3 }}>
                            <span style={{ fontSize: 21, fontWeight: 900, color: '#292524' }}>{x.title}</span>
                            <span style={{ fontSize: 13, fontWeight: 700, color: '#78716C' }}>{x.sub}</span>
                        </span>
                    </button>
                ))}
                <button data-act="zukan" onClick={openZukan} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderRadius: 22, border: '2px solid #E7E5E4', background: 'rgba(255,255,255,0.7)', fontFamily: 'inherit', cursor: 'pointer' }}>
                    <span style={{ fontSize: 19, fontWeight: 900, color: '#292524' }}>ずかん</span>
                    <span style={{ fontSize: 15, fontWeight: 900, color: '#047857' }}>{gotN} / {WORDS.length} まい</span>
                </button>
            </div>

            <div style={{ marginTop: 26, borderRadius: 18, border: '1px solid #E7E5E4', background: 'rgba(255,255,255,0.75)' }}>
                <button data-act="parent" onClick={() => setParentOpen(!parentOpen)} style={{ width: '100%', padding: '13px 16px', display: 'flex', justifyContent: 'space-between', background: 'none', border: 'none', fontFamily: 'inherit', fontSize: 14, fontWeight: 700, color: '#57534E', cursor: 'pointer' }}>
                    <span>おうちの方へ</span><span>{parentOpen ? '閉じる' : '遊び方と記録'}</span>
                </button>
                {parentOpen && (
                    <div data-parent style={{ padding: '0 16px 16px', fontSize: 13, lineHeight: 1.8, color: '#57534E', fontWeight: 500 }}>
                        <p style={{ margin: '0 0 8px' }}>端末を2人の間に置いて、向かい合って座ります。下側がお子さん、上側が大人です。英語の声が流れたら、その絵を先に押したほうが札を取ります。字は出ません。耳と絵だけで遊びます。</p>
                        <p style={{ margin: '0 0 8px' }}>札を取ると、もう一度声が流れます。一緒に声に出してみてください。</p>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '10px 12px', borderRadius: 12, background: '#FAFAF9', border: '1px solid #E7E5E4', margin: '0 0 10px' }}>
                            <span>大人の手かげん<br /><span style={{ fontSize: 12, color: '#78716C' }}>声のあと、押せるまでの待ち時間。勝ち負けで自動でも変わります。</span></span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 'none' }}>
                                <button data-act="wait-down" onClick={() => setWait(store.wait - 250)} style={stepBtn}>−</button>
                                <b data-wait style={{ minWidth: 52, textAlign: 'center', fontSize: 15 }}>{(store.wait / 1000).toFixed(2)}秒</b>
                                <button data-act="wait-up" onClick={() => setWait(store.wait + 250)} style={stepBtn}>＋</button>
                            </span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, margin: '0 0 10px' }}>
                            {[['取った言葉', `${gotN} / ${WORDS.length}`], ['遊んだ回数', `${plays}回`], ['遊んだ日', `${store.days.length}日`]].map(([k, v]) => (
                                <div key={k} style={{ padding: '8px 6px', borderRadius: 12, background: '#FAFAF9', border: '1px solid #E7E5E4', textAlign: 'center' }}>
                                    <div style={{ fontSize: 11, color: '#78716C' }}>{k}</div><div style={{ fontSize: 16, fontWeight: 900, color: '#292524' }}>{v}</div>
                                </div>
                            ))}
                        </div>
                        <div data-missed style={{ margin: '0 0 8px' }}>
                            <b>まちがえやすい言葉</b>
                            {missed.length === 0 ? <div style={{ color: '#78716C' }}>まだありません。</div> : (
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                                    {missed.map(w => <span key={w.id} style={{ padding: '3px 10px', borderRadius: 999, background: '#FEF3C7', border: '1px solid #FDE68A', fontWeight: 700 }}>{w.word}({w.ja})</span>)}
                                </div>
                            )}
                        </div>
                        <p style={{ margin: 0, fontSize: 12, color: '#78716C' }}>記録はこの端末の中だけにあります。どこにも送りません。取った札は、1日後・4日後・14日後にまた出やすくなります。</p>
                    </div>
                )}
            </div>
        </div>
    );
}
const stepBtn: React.CSSProperties = { width: 34, height: 34, borderRadius: 10, border: '1px solid #D6D3D1', background: '#fff', fontSize: 18, fontWeight: 900, color: '#57534E', fontFamily: 'inherit', cursor: 'pointer' };

/* ---------- 遊ぶ画面 ---------- */
function Play({ R, size, wait, tap, quit, replay }: { R: Round; size: { w: number; h: number }; wait: number; tap: (s: Side, id: string) => void; quit: () => void; replay: () => void }) {
    const W = Math.min(size.w, 760);
    const band = R.mode === 'coop' ? 92 : 60;
    const half = Math.floor((size.h - band) / 2);
    const now = Date.now();
    const parentWaiting = R.mode === 'vs' && R.phase === 'listen' && now < R.calledAt + wait;
    const names: Record<Side, string> = R.mode === 'solo' ? { top: R.friend.name, bottom: 'きみ' } : { top: 'おとな', bottom: 'こども' };
    const sideView = (side: Side) => {
        const cards = R[side];
        const cols = cards.length <= 4 ? 2 : cards.length <= 6 ? 3 : 4; const rows = Math.ceil(cards.length / cols);
        const bar = 40; const pad = 10; const gap = 8;
        const cs = Math.floor(Math.min((W - pad * 2 - gap * (cols - 1)) / cols, (half - bar - pad * 2 - gap * (rows - 1)) / rows));
        const locked = R.phase === 'listen' && (now < R.lock[side] || (side === 'top' && parentWaiting));
        const hold = R.mode === 'coop' && R.phase === 'listen' && !!R.target && cards.includes(R.target);
        return (
            <div data-side={side} style={{ height: half, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: side === 'top' ? 'rotate(180deg)' : undefined }}>
                <div style={{ height: bar, width: '100%', maxWidth: W, boxSizing: 'border-box', padding: `0 ${pad + 4}px`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 16, fontWeight: 900, color: side === 'top' ? '#B45309' : '#047857' }}>{R.mode === 'coop' ? (side === 'top' ? 'おとな' : 'こども') : names[side]}</span>
                    {R.mode === 'coop'
                        ? <span style={{ fontSize: 13, fontWeight: 900, color: hold && R.hint ? '#047857' : '#A8A29E' }}>{hold && R.hint ? 'こっちに あるよ' : ''}</span>
                        : <span data-score={side} style={{ fontSize: 20, fontWeight: 900, color: '#292524' }}>{R.score[side]}<span style={{ fontSize: 12, color: '#78716C', marginLeft: 3 }}>まい</span></span>}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, ${cs}px)`, gap, opacity: locked ? 0.45 : 1, transition: 'opacity 0.15s' }}>
                    {cards.map((id, i) => id ? (
                        <button key={id} data-card={id} data-cside={side}
                            onPointerDown={e => { e.preventDefault(); tap(side, id); }}
                            style={{ width: cs, height: cs, padding: 0, borderRadius: Math.round(cs * 0.16), border: '3px solid #fff', background: '#FFFDF5', boxShadow: '0 5px 12px rgba(120,113,108,0.22)', overflow: 'hidden', cursor: 'pointer', touchAction: 'none',
                                animation: R.shake && R.shake.side === side && R.shake.id === id && now - R.shake.t < 500 ? 'kShake 0.4s' : R.hint && R.target === id && side === 'bottom' ? 'kPulse 0.9s infinite' : R.hint && R.target === id && R.mode === 'coop' ? 'kPulse 0.9s infinite' : 'kIn 0.3s' }}>
                            <img src={art(id)} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none' }} />
                        </button>
                    ) : <div key={`e${i}`} style={{ width: cs, height: cs, borderRadius: Math.round(cs * 0.16), border: '2px dashed #E7E5E4' }} />)}
                </div>
                {side === 'top' && parentWaiting && <div style={pill}>まって</div>}
                {R.phase === 'listen' && now < R.lock[side] && <div style={{ ...pill, background: '#F87171' }}>おてつき</div>}
                {R.phase === 'ready' && R.n === 0 && <div style={{ ...pill, background: GOLD, fontSize: 26, padding: '10px 26px' }}>よーい</div>}
                {R.phase === 'taken' && R.taker && R.took.length > 0 && <Taken id={R.took[R.took.length - 1].id} half={half} label={
                    R.mode === 'coop' ? 'やったね!' : R.taker === side ? 'とった!' : R.mode === 'solo' ? `${R.friend.name}が とった` : `${names[R.taker]}が とった`} mine={R.mode === 'coop' || R.taker === side} />}
            </div>
        );
    };
    return (
        <div style={{ height: '100dvh', display: 'flex', flexDirection: 'column', touchAction: 'none' }}>
            {R.mode === 'solo' ? (
                <div data-side="top" style={{ height: half, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, position: 'relative' }}>
                    <img src={art(R.friend.id)} alt="" style={{ height: Math.min(half * 0.6, 220), aspectRatio: '1', borderRadius: 28, background: '#FFFDF5', border: '4px solid #fff', boxShadow: '0 8px 20px rgba(120,113,108,0.2)', animation: R.phase === 'taken' && R.taker === 'top' ? 'kPop 0.5s' : undefined }} />
                    <div style={{ fontSize: 18, fontWeight: 900, color: '#B45309' }}>{R.friend.name}<span data-score="top" style={{ marginLeft: 10, fontSize: 22, color: '#292524' }}>{R.score.top}</span><span style={{ fontSize: 12, color: '#78716C', marginLeft: 3 }}>まい</span></div>
                </div>
            ) : sideView('top')}
            <div style={{ height: band, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '0 12px', background: 'rgba(255,255,255,0.8)', borderTop: '1px solid #E7E5E4', borderBottom: '1px solid #E7E5E4' }}>
                <button data-act="quit" onClick={quit} style={{ ...bandBtn, color: '#78716C' }}>やめる</button>
                {R.mode === 'coop' ? (
                    <div data-dragon={R.dragon.toFixed(3)} style={{ flex: 1, position: 'relative', height: 64 }}>
                        <div style={{ position: 'absolute', left: 28, right: 28, top: 44, height: 8, borderRadius: 4, background: '#E7E5E4' }}>
                            <div style={{ width: `${R.dragon * 100}%`, height: '100%', borderRadius: 4, background: R.dragon > 0.7 ? '#F87171' : GOLD, transition: 'width 0.12s linear' }} />
                        </div>
                        <img src={art('kf01')} alt="" style={{ position: 'absolute', top: 0, left: `calc(${R.dragon} * (100% - 104px))`, width: 52, height: 52, borderRadius: 14, background: '#FFFDF5', border: '2px solid #fff', boxShadow: '0 3px 8px rgba(120,113,108,0.25)', transition: 'left 0.12s linear' }} />
                        <img src={art('ka22')} alt="" style={{ position: 'absolute', top: 0, right: 0, width: 52, height: 52, borderRadius: 14, background: '#FFFDF5', border: '2px solid #fff', boxShadow: '0 3px 8px rgba(120,113,108,0.25)' }} />
                    </div>
                ) : (
                    <span data-count style={{ fontSize: 15, fontWeight: 900, color: '#57534E' }}>{Math.min(R.n + 1, R.total)} / {R.total}</span>
                )}
                {R.mode === 'coop' && <span data-count style={{ fontSize: 13, fontWeight: 900, color: '#57534E', flex: 'none' }}>{R.n} / {R.total}</span>}
                <button data-act="replay" onClick={replay} style={{ ...bandBtn, color: '#047857', borderColor: '#A7F3D0', background: '#ECFDF5' }}>もういちど</button>
            </div>
            {sideView('bottom')}
        </div>
    );
}
const pill: React.CSSProperties = { position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', padding: '8px 20px', borderRadius: 999, background: '#A8A29E', color: '#fff', fontSize: 18, fontWeight: 900, pointerEvents: 'none', boxShadow: '0 6px 14px rgba(0,0,0,0.18)', whiteSpace: 'nowrap' };
const bandBtn: React.CSSProperties = { flex: 'none', padding: '8px 12px', borderRadius: 999, border: '2px solid #E7E5E4', background: '#fff', fontSize: 13, fontWeight: 900, fontFamily: 'inherit', cursor: 'pointer', touchAction: 'manipulation' };

/** 取った札を大きく見せる。ここで初めて字が出る。声がもう一度流れる */
function Taken({ id, half, label, mine }: { id: string; half: number; label: string; mine: boolean }) {
    const w = BY_ID[id]; const pic = Math.min(half * 0.5, 240);
    return (
        <div data-taken={id} style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, background: 'rgba(255,251,235,0.94)', animation: 'kFade 0.2s', pointerEvents: 'none' }}>
            <div style={{ fontSize: 15, fontWeight: 900, color: mine ? '#047857' : '#B45309' }}>{label}</div>
            <img src={art(id)} alt="" style={{ width: pic, height: pic, borderRadius: 24, background: '#FFFDF5', border: `4px solid ${mine ? GREEN : GOLD}`, boxShadow: '0 10px 24px rgba(120,113,108,0.25)', animation: 'kPop 0.45s' }} />
            <div style={{ fontSize: Math.min(44, half * 0.13), fontWeight: 900, color: '#292524', letterSpacing: '0.03em', lineHeight: 1.1 }}>{w.word}</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#78716C' }}>{w.ja} ・ いってみよう</div>
        </div>
    );
}

/* ---------- 結果 ---------- */
function Result({ R, again, home, zukan, say }: { R: Round; again: () => void; home: () => void; zukan: () => void; say: (id: string) => void }) {
    const title = R.mode === 'coop'
        ? (R.result === 'win' ? 'ケーキを まもった!' : 'ドラゴンに たべられちゃった')
        : R.result === 'draw' ? 'ひきわけ'
            : R.mode === 'vs' ? (R.result === 'bottom' ? 'こどもの かち!' : 'おとなの かち!')
                : (R.result === 'bottom' ? 'きみの かち!' : `${R.friend.name}の かち`);
    const sub = R.mode === 'coop' ? (R.result === 'win' ? `ふたりで ${R.took.length}まい とったよ` : 'もういっかい やってみよう')
        : `${R.mode === 'solo' ? 'きみ' : 'こども'} ${R.score.bottom}まい ・ ${R.mode === 'solo' ? R.friend.name : 'おとな'} ${R.score.top}まい`;
    const mine = R.took.filter(t => R.mode === 'coop' || t.side === 'bottom');
    const good = R.result === 'win' || R.result === 'bottom';
    const pic = R.mode === 'coop' ? (good ? 'ka22' : 'kf01') : R.mode === 'solo' && !good ? R.friend.id : null;
    return (
        <div data-result={R.result || ''} style={{ maxWidth: 520, margin: '0 auto', padding: '36px 18px 40px', height: '100dvh', boxSizing: 'border-box', overflowY: 'auto', textAlign: 'center' }}>
            {pic && <img src={art(pic)} alt="" style={{ width: 120, height: 120, borderRadius: 28, background: '#FFFDF5', border: '4px solid #fff', boxShadow: '0 8px 20px rgba(120,113,108,0.2)', animation: 'kPop 0.5s' }} />}
            <h2 style={{ margin: '14px 0 6px', fontSize: 30, fontWeight: 900, color: good ? '#047857' : '#292524' }}>{title}</h2>
            <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#78716C' }}>{sub}</p>
            {R.fresh.length > 0 && <p data-fresh={R.fresh.length} style={{ margin: '14px auto 0', display: 'inline-block', padding: '6px 16px', borderRadius: 999, background: '#ECFDF5', border: '2px solid #A7F3D0', fontSize: 14, fontWeight: 900, color: '#047857' }}>あたらしく ずかんに {R.fresh.length}まい</p>}
            {mine.length > 0 && (
                <div style={{ margin: '20px 0 0' }}>
                    <div style={{ fontSize: 13, fontWeight: 900, color: '#A8A29E', marginBottom: 8 }}>{R.mode === 'coop' ? 'とった ふだ' : 'じぶんで とった ふだ'}(おすと こえが でるよ)</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                        {mine.map(t => (
                            <button key={t.id} onClick={() => say(t.id)} style={{ padding: 0, border: 'none', background: 'none', fontFamily: 'inherit', cursor: 'pointer' }}>
                                <img src={art(t.id)} alt="" style={{ width: '100%', aspectRatio: '1', borderRadius: 14, background: '#FFFDF5', border: '2px solid #fff', boxShadow: '0 3px 8px rgba(120,113,108,0.2)' }} />
                                <div style={{ fontSize: 13, fontWeight: 900, color: '#292524', marginTop: 2 }}>{BY_ID[t.id].word}</div>
                            </button>
                        ))}
                    </div>
                </div>
            )}
            <div style={{ display: 'grid', gap: 10, marginTop: 26 }}>
                <button data-act="again" onClick={again} style={{ padding: '15px', borderRadius: 20, border: 'none', borderBottom: '5px solid #047857', background: GREEN, color: '#fff', fontSize: 20, fontWeight: 900, fontFamily: 'inherit', cursor: 'pointer' }}>もういっかい</button>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <button data-act="result-zukan" onClick={zukan} style={subBtn}>ずかんを みる</button>
                    <button data-act="home" onClick={home} style={subBtn}>おわる</button>
                </div>
            </div>
        </div>
    );
}
const subBtn: React.CSSProperties = { padding: '13px', borderRadius: 18, border: '2px solid #E7E5E4', background: '#fff', color: '#57534E', fontSize: 16, fontWeight: 900, fontFamily: 'inherit', cursor: 'pointer' };

/* ---------- 図鑑 ---------- */
function Zukan({ store, back, say }: { store: Store; back: () => void; say: (id: string) => void }) {
    const got = (id: string) => (store.words[id]?.got || 0) > 0;
    const n = WORDS.filter(w => got(w.id)).length;
    return (
        <div data-zukan style={{ maxWidth: 560, margin: '0 auto', padding: '20px 16px 40px', height: '100dvh', boxSizing: 'border-box', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <button data-act="zukan-back" onClick={back} style={{ ...bandBtn, color: '#78716C' }}>もどる</button>
                <span data-zukan-count style={{ fontSize: 16, fontWeight: 900, color: '#047857' }}>{n} / {WORDS.length} まい</span>
            </div>
            <h2 style={{ margin: '6px 0 2px', fontSize: 28, fontWeight: 900, color: '#292524', textAlign: 'center' }}>ずかん</h2>
            <p style={{ margin: '0 0 16px', fontSize: 13, fontWeight: 700, color: '#78716C', textAlign: 'center' }}>とった ふだが ならぶよ。おすと こえが でるよ。</p>
            {DATA.topics.map(tp => (
                <div key={tp.id} style={{ marginBottom: 18 }}>
                    <div style={{ fontSize: 15, fontWeight: 900, color: '#B45309', margin: '0 0 8px 4px' }}>{tp.ja}</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                        {WORDS.filter(w => w.topic === tp.id).map(w => got(w.id) ? (
                            <button key={w.id} data-zcard={w.id} onClick={() => say(w.id)} style={{ padding: '6px 6px 8px', borderRadius: 18, border: '2px solid #fff', background: '#fff', boxShadow: '0 5px 12px rgba(120,113,108,0.18)', fontFamily: 'inherit', cursor: 'pointer' }}>
                                <img src={art(w.id)} alt="" style={{ width: '100%', aspectRatio: '1', borderRadius: 13, background: '#FFFDF5' }} />
                                <div style={{ fontSize: 17, fontWeight: 900, color: '#292524', marginTop: 4, lineHeight: 1.15 }}>{w.word}</div>
                                <div style={{ fontSize: 12, fontWeight: 700, color: '#78716C' }}>{w.ja}</div>
                            </button>
                        ) : (
                            <div key={w.id} style={{ padding: '6px 6px 8px', borderRadius: 18, border: '2px dashed #D6D3D1', background: 'rgba(255,255,255,0.5)', textAlign: 'center' }}>
                                <img src={art(w.id)} alt="" style={{ width: '100%', aspectRatio: '1', borderRadius: 13, filter: 'grayscale(1) brightness(1.15)', opacity: 0.22 }} />
                                <div style={{ fontSize: 17, fontWeight: 900, color: '#D6D3D1', marginTop: 4, lineHeight: 1.15 }}>?</div>
                                <div style={{ fontSize: 12, fontWeight: 700, color: '#D6D3D1' }}>まだ</div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}

const CSS = `
@keyframes kIn { from { transform: scale(0.6); opacity: 0; } to { transform: scale(1); opacity: 1; } }
@keyframes kPop { 0% { transform: scale(0.5); } 60% { transform: scale(1.1); } 100% { transform: scale(1); } }
@keyframes kFade { from { opacity: 0; } to { opacity: 1; } }
@keyframes kShake { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-7px); } 40% { transform: translateX(7px); } 60% { transform: translateX(-5px); } 80% { transform: translateX(5px); } }
@keyframes kPulse { 0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(16,185,129,0.6); } 50% { transform: scale(1.07); box-shadow: 0 0 0 9px rgba(16,185,129,0); } }
[data-karuta] button:active { filter: brightness(0.96); }
`;
