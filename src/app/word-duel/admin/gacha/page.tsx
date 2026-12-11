'use client';

/**
 * 試し引きの台(開発室の中。本番の導線には出さない)。台本 claudedocs/slot-deluxe-script.md 10章
 *   - 台そのもの(src/components/gacha/GachaMachine)を、背後の群れつきで出す
 *   - 石を好きに足せるつまみ。保存はこの端末の中だけ(サーバーには送らない)
 *   - 次の1回の演出を指定できる(指定しても約束は破れない。頭脳が無視する)
 *   - 10万回引いて、うそが0回か・出やすさが表どおりかを、その場で数える
 */
import { useCallback, useEffect, useState } from 'react';
import DEX from '@/data/monster-dex-lite.json';
import GachaMachine from '@/components/gacha/GachaMachine';
import Altar from '@/components/gacha/v2/Altar';
import { LANDS, SHRINES, type Chapter, type Land } from '@/components/gacha/v2/story';
import { setSound } from '@/components/gacha/sound';
import {
    CEILING, COST, EARN, FINAL_TIER, FREEZE, RARITIES, RARITY_COLOR, RARITY_JA, RATE, TIERS, TIER_COLOR, TIER_FLOOR, TIER_JA,
    addStones, freshSave, loadSave, monsFromDex, simulate, type Force, type Save, type SimStats,
} from '@/lib/gacha';
import Crowd, { type Heat } from '../crowd/Crowd';
import { INK, LINE, SUB, GOLD } from '../Shell';

const MONS = monsFromDex(DEX as Parameters<typeof monsFromDex>[0]);
const KEY = 'wd-gacha-lab-v1';
const HEAT: Heat[] = ['none', 'white', 'blue', 'green', 'red', 'gold', 'rainbow'];
const pct = (x: number) => (x * 100).toFixed(2) + '%';

/** 次の1回に効く演出の指定 */
const SCENES: { id: string; label: string; ten?: boolean; f: Force }[] = [
    { id: 'white', label: '白(ノーマル)', f: { rarity: 'common' } },
    { id: 'blue', label: '青のまま(レア)', f: { rarity: 'uncommon', final: 2, start: 2 } },
    { id: 'green-up', label: '白 → 緑(激レア)', f: { rarity: 'rare', final: 3, start: 1 } },
    { id: 'red', label: '青 → 赤(激レア)', f: { rarity: 'rare', final: 4, start: 2 } },
    { id: 'gold', label: '青 → 金(相棒)', f: { rarity: 'partner', final: 5, start: 2 } },
    { id: 'gyaku', label: '赤のまま → 相棒(逆転)', f: { rarity: 'partner', final: 4, start: 4 } },
    { id: 'rainbow', label: '緑 → 虹(伝説)', f: { rarity: 'legend', final: 6, start: 3, freeze: false } },
    { id: 'freeze', label: '暗転 → 虹(幻)', f: { rarity: 'myth', final: 6, start: 2, freeze: true } },
    { id: 'ten-gold', label: '10連: 最後が金(相棒)', ten: true, f: { rarity: 'partner', final: 5, start: 3 } },
    { id: 'ten-legend', label: '10連: 最後が暗転の伝説', ten: true, f: { rarity: 'legend', final: 6, start: 2, freeze: true } },
];

export default function GachaLab() {
    const [save, setSave] = useState<Save>(() => freshSave(Date.now() >>> 0, 1000));
    const [ready, setReady] = useState(false);
    const [scene, setScene] = useState<string | null>(null);
    const [sound, setSnd] = useState(true);
    const [stats, setStats] = useState<SimStats | null>(null);
    const [simMs, setSimMs] = useState(0);
    // 版: 2 = 名呼びの祭壇(12/11 作り直し)、1 = 卵の台(12/10)。旅の進みと画面の幅は、この台でだけ好きに替えられる
    const [ver, setVer] = useState<1 | 2>(2);
    const [chapter, setChapter] = useState<Chapter>(5);
    const [view, setView] = useState<'pc' | 'sp'>('pc');
    useEffect(() => { if (window.innerWidth < 900) setView('sp'); }, []);
    const open = LANDS.slice(0, Math.max(1, Math.min(5, chapter + 1))) as Land[];

    useEffect(() => {
        try { const s = loadSave(JSON.parse(localStorage.getItem(KEY) || 'null')); if (s) setSave(s); } catch { /* 読めなければ新しく始める */ }
        try { const m = localStorage.getItem(KEY + ':sound'); if (m === '0') setSnd(false); } catch { /* 無ければ鳴らす */ }
        setReady(true);
    }, []);
    useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* 保存できなくても遊べる */ } }, [save, ready]);
    useEffect(() => { setSound(sound); if (ready) try { localStorage.setItem(KEY + ':sound', sound ? '1' : '0'); } catch { /* 同上 */ } }, [sound, ready]);

    const sc = SCENES.find(s => s.id === scene) ?? null;
    const crowd = useCallback(function CrowdLayer(fx: { mood: 'idle' | 'stir' | 'reach' | 'win' | 'miss'; heat: number }, seen: number) {
        const ids = save.dex.slice(0, seen).slice(-36);
        const mons = ids.map(id => MONS.find(m => m.id === id)!).filter(Boolean).map(m => ({ id: m.id, img: m.img }));
        return <Crowd mons={mons} mood={fx.mood} heat={HEAT[fx.heat] ?? 'none'} top={34} />;
    }, [save.dex]);

    const runSim = () => {
        const t = performance.now();
        setStats(simulate(MONS, 100_000, (Math.random() * 1e9) >>> 0));
        setSimMs(Math.round(performance.now() - t));
    };

    return (
        <div style={{ padding: '18px 16px 60px', maxWidth: 1080, color: INK }}>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 3, color: GOLD }}>試し引きの台</div>
            <h1 style={{ fontSize: 22, fontWeight: 900, margin: '2px 0 4px' }}>ガチャ</h1>
            <p style={{ fontSize: 13, color: SUB, lineHeight: 1.7, margin: '0 0 14px' }}>
                151体のモンスター。単発と10連(10枠目はレア以上)。1回ごとに印が1つ、{CEILING}たまると好きな子1体と交換。かぶりは星になる。
                石は英語でたまる(ここでは好きに足せる)。この台の保存はこの端末の中だけで、本番にはつないでいない。
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
                {/* 台 */}
                <div style={{ width: '100%', maxWidth: ver === 2 && view === 'pc' ? 1080 : 400, borderRadius: 22, overflow: 'hidden', boxShadow: '0 12px 40px rgba(0,0,0,.25)', border: `1px solid ${LINE}`, flex: ver === 2 && view === 'pc' ? '1 1 100%' : 'none' }}>
                    {ready && ver === 2 && <Altar mons={MONS} save={save} onSave={setSave} force={sc ? sc.f : null} onForceUsed={() => setScene(null)} height={view === 'pc' ? 680 : 720} story={{ chapter, open, at: open[open.length - 1] }} />}
                    {ready && ver === 1 && <GachaMachine mons={MONS} save={save} onSave={setSave} force={sc ? sc.f : null} onForceUsed={() => setScene(null)} crowd={crowd} height={720} />}
                </div>

                {/* つまみ */}
                <div style={{ flex: '1 1 320px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <Box title="版と、旅の進み">
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            <button data-ver={2} onClick={() => setVer(2)} style={{ ...chip, ...(ver === 2 ? on : {}) }}>名呼びの祭壇(12/11)</button>
                            <button data-ver={1} onClick={() => setVer(1)} style={{ ...chip, ...(ver === 1 ? on : {}) }}>卵の台(12/10)</button>
                            <span style={{ width: 8 }} />
                            <button data-view="pc" onClick={() => setView('pc')} style={{ ...chip, ...(view === 'pc' ? on : {}) }}>広い画面</button>
                            <button data-view="sp" onClick={() => setView('sp')} style={{ ...chip, ...(view === 'sp' ? on : {}) }}>スマホの幅</button>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                            {([0, 1, 2, 3, 4, 5, 6] as Chapter[]).map(c => <button key={c} data-chapter={c} onClick={() => setChapter(c)} style={{ ...chip, ...(chapter === c ? on : {}) }}>{c === 0 ? '旅立ち前' : c === 6 ? '名送りの夜のあと' : `バッジ ${c}`}</button>)}
                        </div>
                        <div style={{ fontSize: 11.5, color: SUB, marginTop: 8, lineHeight: 1.7 }}>
                            祭壇は土地ごとに1つ({LANDS.map(l => SHRINES[l].name).join(' / ')})。旅でその土地に着くと開き、その土地の子が同じ珍しさの中で半分の割合で出る(珍しさの出やすさは変わらない)。
                            札守ホサクの一言は旅の進みで変わり、名送りの夜のあとは茶碗だけが残る。伝説と幻は、暗転に物語のその子の場面の地の文が出る。操作: 1 = 1回、0 = 10連、←→ = 祭壇、Space = 次へ、A = 全部めくる。
                        </div>
                    </Box>

                    <Box title="石(英語でたまる)">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <input data-stone-range type="range" min={0} max={5000} step={10} value={Math.min(5000, save.stones)} onChange={e => setSave(s => ({ ...s, stones: Number(e.target.value) }))} style={{ flex: 1, accentColor: GOLD }} />
                            <b style={{ minWidth: 60, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{save.stones.toLocaleString()}</b>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                            {[COST.one, COST.ten, 1000].map(n => <button key={n} data-add={n} onClick={() => setSave(s => addStones(s, n))} style={chip}>+{n}</button>)}
                            <button onClick={() => setSave(s => ({ ...s, stones: 0 }))} style={chip}>0にする</button>
                        </div>
                        <div style={{ fontSize: 11.5, color: SUB, marginTop: 8, lineHeight: 1.7 }}>
                            1回 {COST.one} ・ 10連 {COST.ten}。本番では、旅で単語を1つ当てるたびに +{EARN.card}(つないである)。スロットを本番につないだら BONUS +{EARN.bonus} / BIG +{EARN.big} / RUSH の上乗せ1回 +{EARN.rushAdd}。この台の石は本番(/word-duel/gacha)とは別
                        </div>
                    </Box>

                    <Box title="次の1回の演出を指定する">
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            <button onClick={() => setScene(null)} style={{ ...chip, ...(scene === null ? on : {}) }}>指定なし(ふつうの抽選)</button>
                            {SCENES.map(s => <button key={s.id} data-scene={s.id} onClick={() => setScene(s.id)} style={{ ...chip, ...(scene === s.id ? on : {}) }}>{s.label}</button>)}
                        </div>
                        <div style={{ fontSize: 11.5, color: SUB, marginTop: 8, lineHeight: 1.7 }}>
                            {sc ? `次の${sc.ten ? '10連' : '1回'}に効く(${sc.ten ? '10連' : '1回'}のボタンを押す)。` : ''}
                            指定しても「色の約束」は破れない。ノーマルに虹を指定しても、頭脳が無視する。
                        </div>
                    </Box>

                    <Box title="印と保存">
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            <button data-marks-full onClick={() => setSave(s => ({ ...s, marks: Math.max(s.marks, CEILING) }))} style={chip}>印を天井まで</button>
                            <button onClick={() => setSave(s => ({ ...s, marks: s.marks + 10 }))} style={chip}>印 +10</button>
                            <button data-reset onClick={() => { if (window.confirm('この台の記録(図鑑・石・印)を消して最初から?')) setSave(freshSave(Date.now() >>> 0, 1000)); }} style={chip}>最初から</button>
                            <button data-sound onClick={() => setSnd(x => !x)} style={{ ...chip, ...(sound ? on : {}) }}>音 {sound ? 'あり' : 'なし'}</button>
                        </div>
                        <div style={{ fontSize: 12, color: SUB, marginTop: 8 }}>引いた回数 {save.pulls} ・ 図鑑 {save.dex.length} / {MONS.length} ・ 印 {save.marks}</div>
                    </Box>

                    <Box title="出やすさと、色の約束">
                        <table style={tbl}>
                            <thead><tr><th style={th}>珍しさ</th><th style={th}>1回</th><th style={th}>10枠目</th><th style={th}>数</th></tr></thead>
                            <tbody>{RARITIES.map(r => {
                                const sum = RARITIES.filter(x => x !== 'common').reduce((a, x) => a + RATE[x], 0);
                                return <tr key={r}><td style={td}><Dot c={RARITY_COLOR[r]} />{RARITY_JA[r]}</td><td style={tdn}>{RATE[r]}%</td><td style={tdn}>{r === 'common' ? '-' : pct(RATE[r] / sum)}</td><td style={tdn}>{MONS.filter(m => m.rarity === r).length}体</td></tr>;
                            })}</tbody>
                        </table>
                        <table style={{ ...tbl, marginTop: 10 }}>
                            <thead><tr><th style={th}>最後の光</th><th style={th}>約束</th><th style={th}>その色になる子</th></tr></thead>
                            <tbody>{TIERS.map(t => (
                                <tr key={t}><td style={td}><Dot c={t === 6 ? '#ff5ad1' : TIER_COLOR[t]} />{TIER_JA[t]}</td><td style={td}>{RARITY_JA[TIER_FLOOR[t]]}以上</td>
                                    <td style={td}>{RARITIES.flatMap(r => FINAL_TIER[r].filter(([x]) => x === t).map(([, w]) => `${RARITY_JA[r]}の${Math.round(w * 100)}%`)).join(' / ')}</td></tr>
                            ))}</tbody>
                        </table>
                        <div style={{ fontSize: 11.5, color: SUB, marginTop: 8, lineHeight: 1.7 }}>
                            光は最後の色から0〜3段さげて始まり、札(前の版では卵)の揺れのどこかで上がる(昇格)。虹は必ず最後に来る。暗転は伝説の{Math.round(FREEZE.legend * 100)}%・幻の{Math.round(FREEZE.myth * 100)}%で、伝説より下では出ない。
                            10連はいちばんいい子を最後の大きな札に置き、緑以上か暗転つきなら1体を呼ぶ演出で出す。
                        </div>
                    </Box>

                    <Box title="10万回 引いて数える">
                        <button data-sim onClick={runSim} style={{ ...chip, ...on, padding: '8px 14px' }}>10万回 引く</button>
                        {stats && (
                            <div data-sim-result style={{ marginTop: 10 }}>
                                <div style={{ fontSize: 13, fontWeight: 800, color: stats.lies.length ? '#B91C1C' : '#047857' }}>
                                    うそ {stats.lies.length}回 ・ 10連 {stats.tens}回のうち いちばんいい子が最後 {stats.bestLast}回 ・ 昇格 {stats.promoted.toLocaleString()}回 ・ {simMs}ms
                                </div>
                                <div style={{ overflowX: 'auto' }}><table style={{ ...tbl, marginTop: 8 }}>
                                    <thead><tr><th style={th}>最後の光</th>{RARITIES.map(r => <th key={r} style={th}>{RARITY_JA[r]}</th>)}</tr></thead>
                                    <tbody>{TIERS.map(t => <tr key={t}><td style={td}><Dot c={t === 6 ? '#ff5ad1' : TIER_COLOR[t]} />{TIER_JA[t]}</td>{RARITIES.map(r => <td key={r} style={{ ...tdn, color: stats.byFinal[t][r] ? INK : '#d6d3d1' }}>{stats.byFinal[t][r].toLocaleString()}</td>)}</tr>)}</tbody>
                                </table></div>
                                <div style={{ fontSize: 12, color: SUB, marginTop: 8, lineHeight: 1.7 }}>
                                    ふつうの枠の実測: {RARITIES.map(r => `${RARITY_JA[r]} ${pct(stats.plain[r] / stats.plainN)}`).join(' / ')}<br />
                                    暗転: {RARITIES.filter(r => stats.freeze[r]).map(r => `${RARITY_JA[r]} ${stats.freeze[r]}回`).join(' / ') || '0回'}(伝説より下は0回)
                                </div>
                            </div>
                        )}
                    </Box>
                </div>
            </div>
        </div>
    );
}

function Box({ title, children }: { title: string; children: React.ReactNode }) {
    return <section style={{ background: '#fff', border: `1px solid ${LINE}`, borderRadius: 16, padding: '12px 14px' }}><div style={{ fontSize: 13, fontWeight: 900, marginBottom: 8 }}>{title}</div>{children}</section>;
}
const Dot = ({ c }: { c: string }) => <span style={{ display: 'inline-block', width: 9, height: 9, borderRadius: 99, background: c, border: '1px solid rgba(0,0,0,.15)', marginRight: 6, verticalAlign: 'middle' }} />;
const chip: React.CSSProperties = { padding: '6px 11px', borderRadius: 99, border: `1px solid ${LINE}`, background: '#fff', color: INK, fontSize: 12.5, fontWeight: 700, cursor: 'pointer' };
const on: React.CSSProperties = { background: '#FEF9E7', border: '1px solid #D4AF37', color: INK, fontWeight: 900 };
const tbl: React.CSSProperties = { width: '100%', borderCollapse: 'collapse', fontSize: 12 };
const th: React.CSSProperties = { textAlign: 'left', fontWeight: 800, color: SUB, padding: '4px 6px', borderBottom: `1px solid ${LINE}`, whiteSpace: 'nowrap' };
const td: React.CSSProperties = { padding: '4px 6px', borderBottom: `1px solid ${LINE}` };
const tdn: React.CSSProperties = { ...td, textAlign: 'right', fontVariantNumeric: 'tabular-nums' };
