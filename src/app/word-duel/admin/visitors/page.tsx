'use client';

import { useEffect, useMemo, useState } from 'react';
import { markOwner, isOwner } from '@/lib/duel-track';

/**
 * WORD DUEL を一か所で見る(作者用)。/word-duel/admin。合言葉なし(本人 2026-12-07)。
 * 主役は /duel-log: 遊んだ人1人ずつの足あと・端末・来た所・感想。最初は1〜5人なので、数より「1人ずつ」を見る。
 * 外しているもの: この画面を開いた端末(作者)、?me、機械で動かしているブラウザ、とにおラボ以外。
 * 古い数え方(/duel-count、段ごとの累計)は下にたたんで残す。
 */
type Log = { ts: number; v: string; area: string; step: string; dev: string; os: string; src: string; page: string; note: string | null };
type Row = [string, string];
type Count = { ok: boolean; all?: Record<string, number> };

const GOLD = '#B8941E', GOLD_L = '#D4AF37', INK = '#1c1917', SUB = '#78716c', LINE = '#ece9e4';
const AREA: Record<string, { name: string; c: string; bg: string }> = {
    quest: { name: '旅', c: '#A67C00', bg: '#FEF3C7' },
    play: { name: '最初の3戦', c: '#047857', bg: '#D1FAE5' },
    town: { name: '本編', c: '#44403c', bg: '#E7E5E4' },
    official: { name: '公式', c: '#6d28d9', bg: '#EDE9FE' },
};
const DOORS: { name: string; href: string; who: string; what: string }[] = [
    { name: '最初の3戦', href: '/word-duel/play', who: 'note や X から来た、通りすがりの人', what: '1回押せば対戦。3戦でつかむ。終わると本編(町)へ' },
    { name: '旅(モンスター)', href: '/word-duel/quest', who: '集めたい・進みたい人', what: '相棒 → 判定 → 野原・ジム・バッジ・王城の大試験。戦いは本編のカード対戦' },
    { name: '本編(町)', href: '/english/duel', who: '腰を据えてやる人', what: '990枚・殿堂・塔・物語・友だち対戦。旅への扉もある' },
    { name: '公式サイト', href: '/word-duel/official', who: '名前で調べて来た人', what: '世界観とお知らせ。お知らせは duel-news.ts に1行' },
];
const PLAY: Row[] = [['mvp_open', 'リンクを開いた'], ['mvp_start', '「たたかう」を押した'], ['mvp_b1_win', '1戦目に勝った'], ['mvp_b2_win', '2戦目に勝った'], ['mvp_b3_win', '3戦目に勝った'], ['mvp_more', '自分から次の1戦'], ['mvp_full', '本編へ進んだ']];
const QUEST: Row[] = [['q_open', '旅を開いた'], ['q_title_tap', '題で1問めを押した'], ['q_title_3', '題の3問を終えた'], ['q_tour', '旅立ちの祝福を始めた'], ['q_tour_slot', '祝福: スロットまで'], ['q_tour_pool', '祝福: はじくまで'], ['q_tour_done', '祝福を見終えた'], ['q_pick', '相棒を選んだ'], ['q_card1', '1枚目の札に答えた'], ['q_judge', '判定の1戦を終えた'], ['q_field', '野原に出た'], ['q_slot', '単語帳スロットを開いた'], ['q_slot_card', 'スロットで1枚めくった'], ['q_book_flick', '大当たりのはじく'], ['q_walk', '地図を歩いた'], ['q_meet', '野生に出会った'], ['q_fight', '野生に挑んだ'], ['q_catch', '1体封じた'], ['q_catch5', '仲間が6体に'], ['q_fight_gym', 'ジムに挑んだ'], ['q_badge500', '森のバッジ'], ['q_badge600', '港町のバッジ'], ['q_badge700', '時計塔のバッジ'], ['q_badge800', '雪の峠のバッジ'], ['q_badge900', '王城のバッジ'], ['q_win_boss', '団長に勝った']];
const QSIDE: Row[] = [['f_open', '最初の1分を開いた'], ['q_spell_cart', 'ことだま: 荷車を直した'], ['q_spell_mill', 'ことだま: 水車を回した'], ['q_spell_thorn', 'ことだま: いばらを除いた'], ['q_spell_statue', 'ことだま: 石像を組み立てた'], ['q_spell_bridge', 'ことだま: 見張り台を伸ばした'], ['q_spell_bed', 'ことだま: 花壇を広げた'], ['q_spell_gift', 'ことだま: 直した物から石をもらった'], ['q_area_507', '町: ことのは町に着いた'], ['f_tale_done', '最初の1分: はじまりの語りを読み終えた'], ['q_seek_got', '物語: さがしていた言葉を 野生から取り戻した'], ['q_spell_need_train', '物語: 汽車を動かす言葉を まだ持っていなかった'], ['q_words_open', '言葉 n/990 を押した'], ['q_talk_gen', '町: 車掌ゲンと話した'], ['q_talk_mio', '町: 先生ミオと話した'], ['q_talk_tatsu', '町: 監督タツと話した'], ['q_talk_sora', '町: 橋の下のソラと話した'], ['q_spell_train', '町: 汽車を出発させた'], ['q_spell_school', '町: 子どもを入学させた'], ['q_spell_ball', '町: 試合に参加させた'], ['q_spell_stall', '町: 屋台の品を買った'], ['q_spell_vault', '町: お金を引き出した'], ['q_spell_bakery', '町: パン屋に人を雇った'], ['q_spell_booth', '町: 祭りの名簿に登録した'], ['q_spell_bench', '町: 車掌を退職させた'], ['q_spell_missed', 'ことだま: 1回は外した'], ['q_star_greet', '次の日: 相棒が きのうの言葉を聞いた'], ['f_pick_fire', '最初の1分: ヒノルを選んだ'], ['f_pick_water', '最初の1分: シズリムを選んだ'], ['f_pick_grass', '最初の1分: メブリを選んだ'], ['f_hit1', '最初の1分: 1発め'], ['f_hit2', '最初の1分: 2発め'], ['f_hit3', '最初の1分: 3発め'], ['f_miss', '最初の1分: 外した'], ['f_win', '最初の1分: 勝った'], ['f_go', '最初の1分: 旅に出た'], ['f_share', '最初の1分: 勝ちを見せた'], ['f_old', '最初の1分: 前のはじまり方へ'], ['q_tour_skip', '祝福をとばした'], ['q_bet_win', '野生に賭けて勝った'], ['q_area_501', '森の奥: 渓流に着いた'], ['q_area_502', '森の奥: 大樹に着いた'], ['q_area_503', '森の奥: 洞窟に着いた'], ['q_lord_501', 'ぬしに触れた: 渓流'], ['q_lord_502', 'ぬしに触れた: 大樹'], ['q_lord_503', 'ぬしに触れた: 洞窟'], ['q_pick_502', 'きのこを全部拾った'], ['q_door_503', '水晶の扉を開けた'], ['q_fish', '釣り場に立った'], ['q_mine', '岩を掘った'], ['q_talk_nagi', 'ナギと話した'], ['q_talk_tochi', 'トチばあと話した'], ['q_talk_roku', 'ロクと話した'], ['q_checker', 'チェッカーのマスが開いた'], ['q_checker_open', 'チェッカーを開いた'], ['q_area_504', '大樹のうろに入った'], ['q_area_505', '落ち橋の谷に降りた'], ['q_area_506', '月見の花畑に着いた'], ['q_lord_505', 'ぬしに触れた: 橋の番人'], ['q_lord_506', 'ぬしに触れた: 花畑'], ['q_wish', '石碑に願った'], ['q_bounty', 'おたずね者に触れた'], ['q_bounty_win', 'おたずね者を倒した'], ['q_bug', 'ひかり虫をつかまえた'], ['q_round_1', '森めぐり: 灯り1つめ'], ['q_round_3', '森めぐり: 灯り3つめ'], ['q_round_5', '森めぐり: 灯り5つめ'], ['q_round_full', '森めぐり: 7つそろえた'], ['q_evt_school', '出来事: 魚の群れ'], ['q_evt_shiny', '出来事: 色違いの気配'], ['q_evt_regrow', '出来事: もう一度生えた'], ['q_gate_forest', '野原から森へ'], ['q_gate_tower', '野原から塔へ'], ['q_how', 'あそびかたを開いた'], ['q_words', 'ことば帳を開いた'], ['q_movie', '主題歌の映像'], ['q_share', '封じた子を見せた'], ['q_town', '町へ行った']];
const MAIN: Row[] = [['open', '本編を開いた'], ['opening_done', '幕開けを見終えた'], ['tutor_done', '練習を終えた'], ['sort_done', '仕分けを終えた'], ['begin', '対戦を始めた'], ['match_start', '対戦が始まった'], ['day2', '別の日にも来た'], ['district_clear', '地区を1つ終えた']];
/** いまの入口(/word-duel/first の1本道 → 森の地図 → 港町)。本人「絶対に港町まで離脱させない」の数字はここで読む(2026-12-23) */
const RAIL: Row[] = [['f_open', '最初の画面を開いた'], ['f_tale_done', 'はじまりの語りを読んだ'], ['f_hit1', '1体めを仲間にした'], ['f_hit3', '3体そろった'], ['f_evo', '相棒が進化した'], ['f_act_1', '第一章: 札守の話'], ['f_act_2', 'トワキと勝負'], ['f_act_3', '草むらで仲間'], ['f_act_4', '荷車を直す'], ['f_act_5', '森のジム'], ['f_act_6', '焚き火の夜'], ['f_act_7', '名前を奪われたあと'], ['f_go_walk', '「森を歩く」を押した'], ['q_tut_catch', '森で1体つかまえた'], ['q_story_depart_500', '森を出た(旅立ちの話を読んだ)'], ['q_story_arrive_600', '港町に着いた'], ['q_badge600', '港町のバッジ']];
const FUNNEL: Record<string, Row[]> = { play: PLAY, quest: QUEST, town: MAIN };
const LABEL: Record<string, string> = Object.fromEntries([...RAIL, ...PLAY, ...QUEST, ...QSIDE, ...MAIN, ['feedback', '感想を送った'], ['feedback_open', '感想の窓を開いた'], ['q_fight_wild', '野生に挑んだ'], ['q_win_wild', '野生に勝った'], ['q_fight_gym', 'ジムに挑んだ'], ['q_win_gym', 'ジムに勝った'], ['q_fight_rival', 'ライバルに挑んだ'], ['q_win_rival', 'ライバルに勝った'], ['q_fight_boss', '団長に挑んだ'], ['env', '環境'], ['hand', '手で3回押した'], ['leave', '離れた'], ['react', '押した感想'], ['q_lose_wild', '野生に負けた'], ['q_lose_gym', 'ジムに負けた'], ['q_lose_rival', 'ライバルに負けた'], ['q_fight_dan', '白紙団に挑んだ'], ['q_win_dan', '白紙団に勝った'], ['q_lose_dan', '白紙団に負けた'], ['q_box', 'ことばの箱を開けた'], ['q_slot', '言の葉スロットを開いた'], ['q_slot_jack', 'スロットで3つそろえた'], ['s_open', '単語スロットを開いた'], ['s_first', 'スロットを1回まわした'], ['s_jack', 'スロットで大当たり'], ['s_heatup', 'コインで保留をあげた'], ['q_share', '結果を X に書くを押した']]);
const lab = (s: string) => LABEL[s] || s;

const jst = (t: number) => new Date(t + 9 * 3600 * 1000);
const dayOf = (t: number) => jst(t).toISOString().slice(0, 10);
const hm = (t: number) => jst(t).toISOString().slice(11, 16);
const md = (t: number) => { const d = jst(t); return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`; };
const ago = (t: number) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'いま' : m < 60 ? `${m}分前` : m < 1440 ? `${Math.round(m / 60)}時間前` : `${Math.round(m / 1440)}日前`; };
const dur = (ms: number) => { const m = Math.round(ms / 60000); return m < 1 ? '1分未満' : m < 60 ? `${m}分` : `${Math.floor(m / 60)}時間${m % 60}分`; };

type Person = { v: string; no: number; first: number; last: number; rows: Log[]; dev: string; os: string; src: string; areas: string[]; days: string[]; notes: Log[]; furthest: string; minutes: number };

/** 1人ぶん: 同じ日の中で、30分以上あいたら別の回として時間を足す */
function playTime(rows: Log[]) { let t = 0; for (let i = 1; i < rows.length; i++) { const g = rows[i].ts - rows[i - 1].ts; if (g < 30 * 60000) t += g; } return t; }
/** 人か機械か。材料は env(環境と国とブラウザの名乗り)・hand(手で3回押した)・leave(動かした数)。材料が無ければ「判定なし」 */
function kindOf(rows: Log[]): { t: string; c: string; why: string } {
    const env = rows.find(r => r.step === 'env' && r.note)?.note || '';
    const hand = rows.some(r => r.step === 'hand');
    const moved = rows.filter(r => r.step === 'leave' && r.note).some(r => { const m = /動かした(\d+) 押した(\d+)/.exec(r.note || ''); return !!m && (Number(m[1]) >= 5 || Number(m[2]) >= 3); });
    if (!env && !hand && !rows.some(r => r.step === 'leave')) return { t: '判定なし', c: '#a8a29e', why: '印を取り始める前に来た' };
    if (/自動操作|bot|crawl|spider|headless|preview|scan|python|curl|lighthouse|monitor/i.test(env)) return { t: '機械', c: '#B91C1C', why: 'ブラウザが機械と名乗っている' };
    const abroad = (/国 ([A-Z]{2})/.exec(env)?.[1] || 'JP') !== 'JP' || (/・ ([A-Za-z_]+\/[A-Za-z_]+) ・/.exec(env)?.[1] || 'Asia/Tokyo') !== 'Asia/Tokyo';
    if (abroad && !/ ja/.test(env)) return { t: '機械かも', c: '#B45309', why: '国外・日本語でない' };
    if (hand || moved) return { t: '人', c: '#047857', why: abroad ? '手で操作した(国外)' : '手で操作した' };
    return { t: '機械かも', c: '#B45309', why: '手の動きが残っていない' };
}
function furthestOf(rows: Log[]) {
    let best = ''; let score = -1;
    for (const r of rows) { const f = FUNNEL[r.area]; if (!f) continue; const i = f.findIndex(x => x[0] === r.step); const s = i < 0 ? -1 : i * 10 + (r.area === 'quest' ? 2 : r.area === 'town' ? 1 : 0); if (s > score) { score = s; best = `${AREA[r.area]?.name}: ${f[i][1]}`; } }
    return best || '開いただけ';
}

export default function Admin() {
    const [logs, setLogs] = useState<Log[] | null>(null);
    const [err, setErr] = useState('');
    const [old, setOld] = useState<Count | null>(null);
    const [owner, setOwner] = useState(false);
    const [open, setOpen] = useState<string | null>(null);
    const [range, setRange] = useState<'today' | '7' | 'all'>('all');
    const [showOld, setShowOld] = useState(false);
    const load = () => {
        setErr('');
        fetch('/duel-log', { cache: 'no-store' }).then(r => r.json()).then(d => { if (d.ok) setLogs(d.rows); else { setLogs([]); setErr('読み込めませんでした。少し待って開き直してください。'); } }).catch(() => { setLogs([]); setErr('読み込めませんでした。'); });
        fetch('/duel-count', { cache: 'no-store' }).then(r => r.json()).then(setOld).catch(() => setOld({ ok: false }));
    };
    useEffect(() => { markOwner(true); setOwner(isOwner()); load(); }, []);

    const today = dayOf(Date.now());
    const since = range === 'today' ? today : range === '7' ? dayOf(Date.now() - 6 * 864e5) : '0000';
    const raw = logs;
    const own = useMemo(() => {
        const m = new Map<string, string>();
        for (const r of [...(raw || [])].sort((a, b) => a.ts - b.ts)) { if (r.step === 'mine') m.set(r.v, '本人'); else if (r.step === 'notmine') m.delete(r.v); }
        for (const r of raw || []) if (/^claudecheck/.test(r.v)) m.set(r.v, '確認用');
        // 印(環境・手で押した・離れた)を取り始める前の足あと(2026-12-07 23:30 より前)は、人とも本人とも確かめようがない。数には入れず、下の一覧に残す
        const CUT = Date.UTC(2026, 11, 7, 14, 30); const last = new Map<string, number>();
        for (const r of raw || []) last.set(r.v, Math.max(last.get(r.v) || 0, r.ts));
        for (const [v, t] of last) if (t < CUT && !m.has(v)) m.set(v, '印の前');
        return m;
    }, [raw]);
    const guest = useMemo(() => (raw || []).filter(r => !own.has(r.v) && r.step !== 'mine' && r.step !== 'notmine'), [raw, own]);
    const mineRows = useMemo(() => (raw || []).filter(r => own.has(r.v) && r.step !== 'mine' && r.step !== 'notmine'), [raw, own]);
    const mark = (v: string, on: boolean) => fetch('/duel-log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ v, area: 'quest', step: on ? 'mine' : 'notmine', dev: '', os: '', src: '', page: '/word-duel/admin' }) }).then(() => load()).catch(() => { /* 読み直せば分かる */ });
    const rows = useMemo(() => guest.filter(r => dayOf(r.ts) >= since), [guest, since]);

    const people: Person[] = useMemo(() => {
        const by = new Map<string, Log[]>();
        for (const r of [...guest].sort((a, b) => a.ts - b.ts)) { if (!by.has(r.v)) by.set(r.v, []); by.get(r.v)!.push(r); }
        const list = [...by.entries()].sort((a, b) => a[1][0].ts - b[1][0].ts).map(([v, rs], i): Person => {
            const lastDev = rs[rs.length - 1];
            return { v, no: i + 1, first: rs[0].ts, last: rs[rs.length - 1].ts, rows: rs, dev: lastDev.dev, os: lastDev.os, src: rs[0].src, areas: [...new Set(rs.map(r => r.area))], days: [...new Set(rs.map(r => dayOf(r.ts)))], notes: rs.filter(r => (r.step === 'feedback' || r.step === 'react') && r.note), furthest: furthestOf(rs), minutes: playTime(rs) };
        });
        return list.filter(p => p.rows.some(r => dayOf(r.ts) >= since)).sort((a, b) => b.last - a.last);
    }, [guest, since]);
    const mineList = useMemo(() => { const by = new Map<string, Log[]>(); for (const r of [...mineRows].sort((a, b) => a.ts - b.ts)) { if (!by.has(r.v)) by.set(r.v, []); by.get(r.v)!.push(r); } return [...by.entries()].map(([v, rs]) => ({ v, who: own.get(v) || '', first: rs[0].ts, last: rs[rs.length - 1].ts, n: rs.length, far: furthestOf(rs) })).sort((a, b) => b.last - a.last); }, [mineRows, own]);

    const uniq = (f: (r: Log) => boolean) => new Set(rows.filter(f).map(r => r.v)).size;
    const tally = (key: 'dev' | 'src' | 'os') => { const m: Record<string, number> = {}; for (const p of people) m[p[key] || '不明'] = (m[p[key] || '不明'] || 0) + 1; return Object.entries(m).sort((a, b) => b[1] - a[1]); };
    const notes = rows.filter(r => (r.step === 'feedback' || r.step === 'react') && r.note).sort((a, b) => b.ts - a.ts);
    const back = people.filter(p => p.days.length >= 2).length;

    // 14日の棒: その日に来た人の数(入口ごとに色を分ける)
    const chart = useMemo(() => {
        const out: { d: string; total: number; parts: [string, number][] }[] = [];
        for (let i = 13; i >= 0; i--) {
            const d = dayOf(Date.now() - i * 864e5);
            const rs = guest.filter(r => dayOf(r.ts) === d);
            const parts = Object.keys(AREA).map(a => [a, new Set(rs.filter(r => r.area === a).map(r => r.v)).size] as [string, number]).filter(x => x[1]);
            out.push({ d, total: new Set(rs.map(r => r.v)).size, parts });
        }
        return out;
    }, [guest]);
    const peak = Math.max(1, ...chart.map(c => c.parts.reduce((s, p) => s + p[1], 0)));

    const card: React.CSSProperties = { background: '#fff', border: `1px solid ${LINE}`, borderRadius: 18, padding: '16px 18px', marginBottom: 16, boxShadow: '0 1px 2px rgba(28,25,23,.04)' };
    const h2: React.CSSProperties = { fontSize: 13, fontWeight: 900, letterSpacing: 2, color: GOLD, margin: '0 0 12px' };
    const chip = (a: string) => <span key={a} style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 99, background: AREA[a]?.bg || '#f5f5f4', color: AREA[a]?.c || INK, fontSize: 11, fontWeight: 800, marginRight: 4 }}>{AREA[a]?.name || a}</span>;
    const tile = (label: string, value: React.ReactNode, sub?: string) => (
        <div style={{ background: '#fff', border: `1px solid ${LINE}`, borderRadius: 16, padding: '12px 14px' }}>
            <div style={{ fontSize: 11, color: SUB, fontWeight: 700 }}>{label}</div>
            <div style={{ fontSize: 30, fontWeight: 900, color: INK, lineHeight: 1.15, fontFamily: '"Helvetica Neue", Arial, sans-serif' }}>{value}</div>
            {sub && <div style={{ fontSize: 11, color: '#a8a29e' }}>{sub}</div>}
        </div>
    );
    const share = (list: [string, number][]) => {
        const sum = list.reduce((s, x) => s + x[1], 0) || 1;
        const cols = ['#D4AF37', '#10B981', '#57534e', '#a8a29e', '#e7c873', '#6ee7b7'];
        return (
            <>
                <div style={{ display: 'flex', height: 10, borderRadius: 99, overflow: 'hidden', background: '#f5f5f4', marginBottom: 8 }}>{list.map(([k, n], i) => <div key={k} style={{ width: `${(n / sum) * 100}%`, background: cols[i % cols.length] }} />)}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px', fontSize: 12.5 }}>{list.map(([k, n], i) => <span key={k}><span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: cols[i % cols.length], marginRight: 5 }} />{k} <b>{n}</b></span>)}</div>
            </>
        );
    };
    const funnel = (area: string, steps: Row[]) => {
        const who = (s: string) => new Set(rows.filter(r => r.area === area && r.step === s).map(r => r.v)).size;
        const top = Math.max(1, who(steps[0][0]));
        const vis = steps.filter((s, i) => i < 4 || who(s[0]) > 0);
        return (
            <div style={{ display: 'grid', gap: 5 }}>
                {vis.map(([s, t]) => { const n = who(s); return (
                    <div key={s} style={{ display: 'grid', gridTemplateColumns: '1fr 90px 28px', alignItems: 'center', gap: 8, fontSize: 12.5 }}>
                        <div style={{ position: 'relative', height: 24, borderRadius: 7, background: '#faf8f3', overflow: 'hidden' }}>
                            <div style={{ position: 'absolute', inset: 0, width: `${(n / top) * 100}%`, background: AREA[area].bg, borderRight: n ? `2px solid ${AREA[area].c}` : 'none' }} />
                            <div style={{ position: 'relative', padding: '3px 8px', color: n ? INK : '#c4bfb8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t}</div>
                        </div>
                        <div style={{ textAlign: 'right', color: SUB, fontSize: 11.5 }}>{n ? `${Math.round((n / top) * 100)}%` : ''}</div>
                        <div style={{ textAlign: 'right', fontWeight: 900 }}>{n}</div>
                    </div>
                ); })}
            </div>
        );
    };

    return (
        <main style={{ background: 'linear-gradient(180deg, #FBF8F1 0%, #F7F4EC 100%)', minHeight: '100vh', padding: '22px 14px 48px', fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif', color: '#292524' }}>
            <div style={{ maxWidth: 920, margin: '0 auto' }}>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
                    <div>
                        <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: 4, color: GOLD }}>WORD DUEL ・ ADMIN</div>
                        <h1 style={{ fontSize: 26, margin: '2px 0 0', color: INK, letterSpacing: 1 }}>遊んだ人を、1人ずつ</h1>
                    </div>
                    <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
                        {(['today', '7', 'all'] as const).map(x => <button key={x} data-range={x} onClick={() => setRange(x)} style={{ padding: '6px 14px', borderRadius: 99, border: `1px solid ${range === x ? GOLD_L : LINE}`, background: range === x ? '#FEF3C7' : '#fff', fontSize: 12.5, fontWeight: 800, cursor: 'pointer', color: INK }}>{x === 'today' ? '今日' : x === '7' ? '7日' : '60日'}</button>)}
                        <button onClick={load} style={{ padding: '6px 14px', borderRadius: 99, border: `1px solid ${LINE}`, background: '#fff', fontSize: 12.5, cursor: 'pointer', color: SUB }}>読み直す</button>
                    </div>
                </div>

                <div data-owner style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 14px', borderRadius: 12, background: owner ? '#ECFDF5' : '#FEF2F2', border: `1px solid ${owner ? '#A7F3D0' : '#FECACA'}`, fontSize: 12.5, marginBottom: 16 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 99, background: owner ? '#10B981' : '#EF4444' }} />
                    <span style={{ flex: 1 }}>{owner ? 'この端末は作者として外しています(ここで遊んでも数に入らない)。スマホでも1回この画面を開けば外れます。' : 'この端末は数に入っています。'}</span>
                    <button onClick={() => { markOwner(!owner); setOwner(!owner); }} style={{ border: 'none', background: 'none', color: SUB, textDecoration: 'underline', fontSize: 12, cursor: 'pointer' }}>{owner ? '数に入れる' : '外す'}</button>
                </div>

                {!logs && <p style={{ color: SUB }}>読み込み中</p>}
                {err && <p style={{ ...card, color: '#B91C1C' }}>{err}</p>}

                {logs && <>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, marginBottom: 16 }}>
                        {tile('来た人', people.length, range === 'all' ? '60日' : range === '7' ? '7日' : '今日')}
                        {tile('今日', new Set(guest.filter(r => dayOf(r.ts) === today).map(r => r.v)).size, '人')}
                        {tile('別の日にも来た', back, people.length ? `${Math.round((back / people.length) * 100)}%` : '')}
                        {tile('感想', notes.length, notes[0] ? `最新 ${ago(notes[0].ts)}` : 'まだ無し')}
                        {tile('人と判定', people.filter(p => kindOf(p.rows).t === '人').length, `機械・機械かも ${people.filter(p => /機械/.test(kindOf(p.rows).t)).length} ・ 判定なし ${people.filter(p => kindOf(p.rows).t === '判定なし').length}`)}
                        {tile('旅で1体封じた', uniq(r => r.step === 'q_catch'), '人')}
                        {tile('3戦を勝ちきった', uniq(r => r.step === 'mvp_b3_win'), '人')}
                    </div>

                    <section style={card}>
                        <h2 style={h2}>14日 ・ 来た人の数</h2>
                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 130 }}>
                            {chart.map(c => (
                                <div key={c.d} title={`${c.d} ${c.total}人`} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                                    <div style={{ fontSize: 11, fontWeight: 900, color: c.total ? INK : 'transparent', marginBottom: 3 }}>{c.total}</div>
                                    <div style={{ width: '100%', maxWidth: 34, display: 'flex', flexDirection: 'column-reverse', borderRadius: 6, overflow: 'hidden', background: c.parts.length ? 'transparent' : '#f3f1ec', height: c.parts.length ? `${(c.parts.reduce((s, p) => s + p[1], 0) / peak) * 100}px` : 3 }}>
                                        {c.parts.map(([a, n]) => <div key={a} style={{ flex: n, background: AREA[a].c, opacity: .85 }} />)}
                                    </div>
                                    <div style={{ fontSize: 10, color: c.d === today ? GOLD : '#a8a29e', marginTop: 4, fontWeight: c.d === today ? 900 : 400 }}>{c.d.slice(8).replace(/^0/, '')}</div>
                                </div>
                            ))}
                        </div>
                        <div style={{ marginTop: 10 }}>{Object.keys(AREA).map(chip)}</div>
                    </section>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
                        <section style={{ ...card, marginBottom: 0 }}><h2 style={h2}>端末</h2>{people.length ? share(tally('dev')) : <Empty />}<div style={{ marginTop: 12 }}>{people.length ? share(tally('os')) : null}</div></section>
                        <section style={{ ...card, marginBottom: 0 }}><h2 style={h2}>どこから来たか(最初の1回)</h2>{people.length ? share(tally('src')) : <Empty />}<div style={{ fontSize: 11, color: '#a8a29e', marginTop: 10 }}>リンクに ?ref=note のように付けると、その名前で出ます</div></section>
                    </div>
                    <div style={{ height: 16 }} />

                    <section style={{ ...card, borderColor: '#F3E3A8', background: '#FFFDF5' }}>
                        <h2 style={h2}>感想 ・ {notes.length}件</h2>
                        {!notes.length && <Empty text="まだ届いていません。旅の野原・3戦の終わり・本編のメニューに「ひとこと感想」があります。" />}
                        {notes.map(n => { const p = people.find(x => x.v === n.v); return (
                            <div key={n.ts + n.v} style={{ padding: '10px 0', borderTop: `1px solid #F3E9C6` }}>
                                <div style={{ fontSize: 15, lineHeight: 1.7, color: INK, whiteSpace: 'pre-wrap' }}>{n.note}</div>
                                <div style={{ fontSize: 11.5, color: SUB, marginTop: 3 }}>{chip(n.area)}<button onClick={() => setOpen(n.v)} style={{ border: 'none', background: 'none', color: GOLD, fontWeight: 800, cursor: 'pointer', padding: 0, fontSize: 11.5 }}>{p ? `${p.no}人目` : n.v}</button> ・ {n.dev} {n.os} ・ {md(n.ts)} {hm(n.ts)}</div>
                            </div>
                        ); })}
                    </section>

                    <section style={card}>
                        <h2 style={h2}>1人ずつ ・ {people.length}人</h2>
                        {!people.length && <Empty text="まだ誰も来ていません(作者の端末と機械のブラウザは数えていません)。" />}
                        <div style={{ display: 'grid', gap: 10 }}>
                            {mineList.length > 0 && (
                                <div data-mine-list style={{ border: `1px dashed ${LINE}`, borderRadius: 14, padding: '10px 14px', background: '#F8FAFC' }}>
                                    <div style={{ fontSize: 12, fontWeight: 900, color: '#1D4ED8', marginBottom: 6 }}>数えない端末 ・ {mineList.length}(本人・確認用・印を取る前の足あと。上の数字には入っていない)</div>
                                    {mineList.map(m => (
                                        <div key={m.v} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#44403c', padding: '3px 0', flexWrap: 'wrap' }}>
                                            <span style={{ padding: '1px 8px', borderRadius: 99, fontSize: 11, fontWeight: 900, color: '#fff', background: m.who === '本人' ? '#1D4ED8' : '#78716c' }}>{m.who}</span>
                                            <span style={{ fontFamily: 'Arial, sans-serif' }}>{m.v}</span>
                                            <span style={{ color: SUB }}>{md(m.first)} {hm(m.first)} ・ {m.n}歩 ・ {m.far}</span>
                                            {m.who === '本人' && <button onClick={() => mark(m.v, false)} style={{ border: 'none', background: 'none', color: SUB, textDecoration: 'underline', cursor: 'pointer', fontSize: 11.5, padding: 0, fontFamily: 'inherit' }}>数に戻す</button>}
                                        </div>
                                    ))}
                                </div>
                            )}
                            {people.map(p => { const on = open === p.v; return (
                                <div key={p.v} data-person={p.v} style={{ border: `1px solid ${on ? GOLD_L : LINE}`, borderRadius: 14, overflow: 'hidden', background: on ? '#FFFDF7' : '#fff' }}>
                                    <button onClick={() => setOpen(on ? null : p.v)} style={{ width: '100%', textAlign: 'left', border: 'none', background: 'none', padding: '12px 14px', cursor: 'pointer', display: 'grid', gridTemplateColumns: '46px 1fr auto', gap: 12, alignItems: 'center', fontFamily: 'inherit', color: INK }}>
                                        <div style={{ width: 46, height: 46, borderRadius: 99, background: `linear-gradient(135deg, ${GOLD_L}, #10B981)`, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 15, fontFamily: 'Arial, sans-serif' }}>{p.no}</div>
                                        <div style={{ minWidth: 0 }}>
                                            <div style={{ fontSize: 14, fontWeight: 900 }}>{p.no}人目 <span style={{ fontWeight: 600, color: SUB, fontSize: 12 }}>{p.dev} ・ {p.os} ・ {p.src}から</span>{(() => { const k = kindOf(p.rows); return <span data-kind={k.t} title={k.why} style={{ marginLeft: 8, padding: '1px 8px', borderRadius: 99, fontSize: 11, fontWeight: 900, color: '#fff', background: k.c }}>{k.t}</span>; })()}</div>
                                            <div style={{ fontSize: 12, color: '#57534e', marginTop: 2 }}>いちばん先: <b>{p.furthest}</b></div>
                                            <div style={{ marginTop: 4 }}>{p.areas.map(chip)}{p.notes.length ? <span style={{ fontSize: 11, fontWeight: 900, color: '#B45309', marginLeft: 2 }}>感想 {p.notes.length}</span> : null}</div>
                                        </div>
                                        <div style={{ textAlign: 'right', fontSize: 11.5, color: SUB, lineHeight: 1.6 }}>
                                            <div style={{ fontWeight: 800, color: INK }}>{ago(p.last)}</div>
                                            <div>{p.days.length}日 ・ {dur(p.minutes)}</div>
                                            <div>{p.rows.length}歩</div>
                                        </div>
                                    </button>
                                    {on && (
                                        <div style={{ padding: '4px 14px 14px 72px' }}>
                                            <div style={{ fontSize: 11.5, color: SUB, marginBottom: 8 }}>初めて {md(p.first)} {hm(p.first)} ・ 端末の番号 {p.v} <button data-mine={p.v} onClick={() => mark(p.v, true)} style={{ marginLeft: 8, border: `1px solid ${LINE}`, background: '#fff', borderRadius: 99, padding: '2px 10px', fontSize: 11.5, fontWeight: 800, color: '#1D4ED8', cursor: 'pointer', fontFamily: 'inherit' }}>これは自分(数えない)</button></div>
                                            {p.days.map(d => (
                                                <div key={d} style={{ marginBottom: 8 }}>
                                                    <div style={{ fontSize: 12, fontWeight: 900, color: GOLD, margin: '6px 0 4px' }}>{d.slice(5).replace('-', '/')}</div>
                                                    <div style={{ borderLeft: `2px solid ${LINE}`, paddingLeft: 12 }}>
                                                        {p.rows.filter(r => dayOf(r.ts) === d).map((r, i) => (
                                                            <div key={i} style={{ position: 'relative', fontSize: 12.5, padding: '3px 0', color: r.step === 'feedback' ? '#B45309' : '#44403c' }}>
                                                                <span style={{ position: 'absolute', left: -17, top: 9, width: 8, height: 8, borderRadius: 99, background: AREA[r.area]?.c || SUB }} />
                                                                <span style={{ color: '#a8a29e', fontFamily: 'Arial, sans-serif', marginRight: 8 }}>{hm(r.ts)}</span>
                                                                <span style={{ color: AREA[r.area]?.c, fontWeight: 800, marginRight: 6 }}>{AREA[r.area]?.name}</span>
                                                                {r.step === 'feedback' || r.step === 'react' ? <b>「{r.note}」</b> : <>{lab(r.step)}{r.note ? <span style={{ color: '#78716c', marginLeft: 6, fontSize: 11.5, wordBreak: 'break-all' }}>{r.note}</span> : null}</>}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ); })}
                        </div>
                    </section>

                    <section style={card}>
                        <h2 style={h2}>どこまで進んだか(人数)</h2>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: 18 }}>
                            <div><div style={{ marginBottom: 8, fontSize: 13, fontWeight: 900 }}>最初から港町まで(いまの入口)</div>{funnel('quest', RAIL)}</div>
                            {(['play', 'quest', 'town'] as const).map(a => <div key={a}><div style={{ marginBottom: 8 }}>{chip(a)}</div>{funnel(a, FUNNEL[a])}</div>)}
                        </div>
                    </section>
                </>}

                <section style={card}>
                    <h2 style={h2}>入口と開発者用</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10, marginBottom: 12 }}>
                        {DOORS.map(x => (
                            <a key={x.href} href={x.href} target="_blank" rel="noopener" style={{ display: 'block', padding: '10px 12px', borderRadius: 12, border: `1px solid ${LINE}`, textDecoration: 'none', color: INK }}>
                                <div style={{ fontWeight: 900, fontSize: 14 }}>{x.name}</div>
                                <div style={{ fontSize: 11.5, color: SUB, marginTop: 2 }}>{x.who}</div>
                                <div style={{ fontSize: 11.5, color: '#57534e', marginTop: 4 }}>{x.what}</div>
                            </a>
                        ))}
                    </div>
                    <div style={{ display: 'grid', gap: 6, fontSize: 13 }}>
                        <a href="/word-duel/quest/dex" target="_blank" rel="noopener">図鑑ぜんぶ(151体、封じていなくても見える)</a>
                        <a href="/word-duel/play/stats" target="_blank" rel="noopener">最初の3戦の細かい数字(段ごと・日ごと)</a>
                        <a href="/word-duel/quest?shiny" target="_blank" rel="noopener">旅: 野原の1体を必ず色違いに</a>
                        <a href="/word-duel/quest?reset" target="_blank" rel="noopener">旅を最初からやり直す(この端末の旅の記録を消す)</a>
                        <a href="/word-duel/feedback?from=town" target="_blank" rel="noopener">感想の窓(本編のメニューから開くもの)</a>
                    </div>
                </section>

                <section style={card}>
                    <button onClick={() => setShowOld(x => !x)} style={{ border: 'none', background: 'none', padding: 0, cursor: 'pointer', ...h2, margin: 0 }}>{showOld ? '− ' : '+ '}古い数え方(段ごとの累計、12/7 より前の分も入る)</button>
                    {showOld && old?.ok && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14, marginTop: 12, fontSize: 12.5 }}>
                            {[['最初の3戦', PLAY], ['旅', [...QUEST, ...QSIDE]], ['本編', MAIN]].map(([name, list]) => (
                                <div key={name as string}><b>{name as string}</b>{(list as Row[]).map(([s, t]) => <div key={s} style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #f5f5f4', padding: '3px 0' }}><span>{t}</span><b>{old.all?.[s] || 0}</b></div>)}</div>
                            ))}
                        </div>
                    )}
                    {showOld && old && !old.ok && <p style={{ color: SUB }}>読み込めませんでした</p>}
                </section>
            </div>
        </main>
    );
}

function Empty({ text = 'まだありません' }: { text?: string }) {
    return <div style={{ fontSize: 12.5, color: '#a8a29e', padding: '6px 0' }}>{text}</div>;
}
