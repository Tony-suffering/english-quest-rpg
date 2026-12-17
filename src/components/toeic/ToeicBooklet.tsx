'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import type {
    BridgeItem, Choice, Part34Set, Part6Set, Part7Set, QExplain, SetExplain,
    ToeicBridge, ToeicExplain, ToeicGlossary, ToeicTest,
} from '@/data/english/toeic-types';
import { TOEIC_TESTS } from '@/data/english/toeic-tests';
import { appendAnswerEvent, clearTestSession, loadGuesses, saveGuesses } from '@/lib/toeic-doctor';
import ToeicGraphic from './ToeicGraphic';
import ToeicDoc, { inferDocTypes } from './ToeicDocs';
import ToeicExplainView, { BridgeBox, EX_BLUE, NoteBox, QView } from './ToeicExplainView';
import ToeicWeakness from './ToeicWeakness';
import { convertListening, convertReading, saveFormResult } from './toeicIrt';
import {
    PAPER_FONT, PAPER_LINE_HEIGHT, PaperChoices, PaperP6Passage, PaperPartBox, PaperQ, PaperSetIntro, paperStem,
} from './ToeicPaper';

const GOLD = '#D4AF37';
const DEEPGOLD = '#9A7B16';
const GREEN = '#10B981';
const DEEPGREEN = '#047857';
const INK = '#111111';
const SUB = '#78716C';
const LINE = '#E7E5E4';
const PAPER = '#FFFFFF';
const RED = '#DC2626';

/** いま鳴っている音声ファイル。別のボタンを押したら止めて差し替える */
let currentAudio: HTMLAudioElement | null = null;
/** 再生の速さ (上の帯のバーで変える)。音声ファイルは声の高さを保ったまま速さだけ変わる */
let playRate = 1;
function setPlayRate(r: number) {
    playRate = r;
    if (currentAudio) currentAudio.playbackRate = r;   // 鳴っている途中でも効く
}

/** 音声ファイルがあればそれを流し、無ければブラウザの読み上げで代用する */
function speak(text: string, src?: string) {
    if (typeof window === 'undefined') return;
    stopSpeak();
    if (src) {
        currentAudio = new Audio(src);
        currentAudio.playbackRate = playRate;
        void currentAudio.play().catch(() => { /* 再生を止められた */ });
        return;
    }
    if (!window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(text.replace(/\n+/g, '. '));
    u.lang = 'en-US';
    u.rate = playRate;
    window.speechSynthesis.speak(u);
}
/** 通し再生が動いていれば止める関数。1問ずつの再生ボタンを押したら通し再生は止まる */
let abortRun: (() => void) | null = null;
function stopSpeak() {
    if (typeof window === 'undefined') return;
    if (abortRun) abortRun();
    if (currentAudio) { currentAudio.pause(); currentAudio = null; }
    if (window.speechSynthesis) window.speechSynthesis.cancel();
}

/**
 * 通し再生の1区切り。本番と同じ順に、案内 → Part 1 → 2 → 3 → 4 → 終わりの一文。
 * gap は音声が終わってから次までの秒数 (解答の時間)。本番は Part 1/2 が約5秒、Part 3/4 は設問ごとに8秒
 * (Part 3/4 の8秒は設問の音声ファイルの中に入っている)
 */
interface RunCue { src: string; gap: number; label: string; part: 1 | 2 | 3 | 4; scrollTo?: string }
const GUIDE = (k: string) => `/toeic/common/guide-${k}.mp3`;
function buildRunCues(t: ToeicTest): RunCue[] {
    const cues: RunCue[] = [
        { src: GUIDE('intro'), gap: 1, label: '案内', part: 1, scrollTo: 'p1' },
        { src: GUIDE('p1'), gap: 1.5, label: 'Part 1 の説明', part: 1, scrollTo: 'p1' },
    ];
    t.part1.forEach(q => q.audio?.main && cues.push({ src: q.audio.main, gap: 4.2, label: `Part 1 ・ ${q.no}`, part: 1, scrollTo: `q${q.no}` }));
    cues.push({ src: GUIDE('p2'), gap: 1.5, label: 'Part 2 の説明', part: 2, scrollTo: 'p2' });
    t.part2.forEach(q => q.audio?.main && cues.push({ src: q.audio.main, gap: 4.2, label: `Part 2 ・ ${q.no}`, part: 2, scrollTo: `q${q.no}` }));
    ([[3, t.part3], [4, t.part4]] as const).forEach(([part, sets]) => {
        cues.push({ src: GUIDE(`p${part}`), gap: 1.5, label: `Part ${part} の説明`, part, scrollTo: `p${part}` });
        sets.forEach(s => {
            const first = s.questions[0]?.no;
            if (s.audio?.main) cues.push({ src: s.audio.main, gap: 1, label: `Part ${part} ・ ${s.range}`, part, scrollTo: first ? `q${first}` : undefined });
            if (s.audio?.questions) cues.push({ src: s.audio.questions, gap: 1, label: `Part ${part} ・ ${s.range} 設問`, part, scrollTo: first ? `q${first}` : undefined });
        });
    });
    cues.push({ src: GUIDE('end'), gap: 0, label: '終わり', part: 4, scrollTo: 'p5' });
    return cues;
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;
const READ_SIZE_KEY = 'toeic-read-size';
const RATE_KEY = 'toeic-listen-rate';
const RATE_MIN = 0.75, RATE_MAX = 1.5, RATE_STEP = 0.05;
const READ_SIZE_LABEL = ['標準', '大', '特大'];

/* ================================================================
   Page
   ================================================================ */

export default function ToeicBooklet({ test, explain, glossary, bridge, fixedTop }: {
    test: ToeicTest;
    /** 市販問題集水準の解説編。ある回だけ「解答解説」が詳解になる */
    explain?: ToeicExplain;
    /** 解説編が無い回のための語注。弱点レポートの単語抽出に使う */
    glossary?: ToeicGlossary;
    /** つながらない語。ある回だけ本文の横に「直訳 → 実際」が出る */
    bridge?: ToeicBridge;
    /** サイト側の固定の帯 (画面の上に張り付いたまま) の高さ。上の帯をその下に張り付ける。とにおラボのスマホは 56 */
    fixedTop?: { mobile: number; desktop: number };
}) {
    const t = test;
    const ANSWERS_KEY = `toeic-${test.id}-answers`;
    const hasListening = t.part1.length > 0;
    const [answers, setAnswers] = useState<Record<number, string>>({});
    /**
     * 勘フラグ (診断用の自己申告)。「根拠なくマークした」問題に付ける。
     * 正解でもフラグ付きなら診断側で「まぐれ」として実力から除く。
     */
    const [guesses, setGuesses] = useState<Set<number>>(new Set());
    const [graded, setGraded] = useState(false);
    const [reveal, setReveal] = useState(false);
    /**
     * 全訳モード。解答解説とは別に持つ。
     * 解説(reveal)は正解と外し方まで出してしまうので、「解く前に訳だけ確かめたい」
     * 「解いた直後に訳だけ突き合わせたい」に使えない。訳と語の解説だけを切り出す。
     */
    const [showJp, setShowJp] = useState(false);
    const [showScripts, setShowScripts] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    /** Part 6/7 の長文の文字サイズ。0=標準 1=大 2=特大 */
    const [readSize, setReadSize] = useState(0);
    /** リスニングの再生速度 (0.75〜1.5、0.05刻み) */
    const [rate, setRate] = useState(1);

    // 解説データ (市販問題集水準の詳解)。無い回では従来の note だけを出す。
    // 設問番号 -> その設問の解説と、属するセットの解説 (語注・本文訳の参照用)
    const explainByNo = useMemo(() => {
        const m = new Map<number, { set: SetExplain; q: QExplain }>();
        (explain?.sets || []).forEach(s => s.questions.forEach(q => m.set(q.no, { set: s, q })));
        return m;
    }, [explain]);
    const hasExplain = explainByNo.size > 0;

    /**
     * つながらない語。セットのキー ("p7-147-148") そのままで引く。
     * Part 1/2/5 はセット単位の枠が誌面に無いので、そのセットの最後の設問番号でも引けるようにする。
     */
    const bridgeByKey = useMemo(
        () => new Map((bridge?.sets || []).map(s => [s.key, s.items])),
        [bridge],
    );
    const bridgeByLastNo = useMemo(() => {
        const m = new Map<number, BridgeItem[]>();
        (bridge?.sets || []).forEach(s => {
            const last = Number(s.key.split('-').pop());
            if (Number.isFinite(last)) m.set(last, s.items);
        });
        return m;
    }, [bridge]);
    const hasBridge = bridgeByKey.size > 0;

    useEffect(() => {
        try {
            const s = localStorage.getItem(ANSWERS_KEY);
            if (s) setAnswers(JSON.parse(s));
            const r = localStorage.getItem(READ_SIZE_KEY);
            if (r) setReadSize(Math.min(2, Math.max(0, Number(r) || 0)));
            const sp = Number(localStorage.getItem(RATE_KEY));
            if (sp >= RATE_MIN && sp <= RATE_MAX) { setRate(sp); setPlayRate(sp); }
        } catch { /* noop */ }
        setGuesses(loadGuesses(test.id));
        // innerWidth は中身がはみ出すと広がる (スマホで 375 -> 591)。広がると PC 用の組みになり、さらにはみ出す。
        // 画面そのものの幅 (clientWidth) で判定する
        const check = () => setIsMobile(Math.min(document.documentElement.clientWidth, window.innerWidth) < 768);
        check();
        window.addEventListener('resize', check);
        return () => { window.removeEventListener('resize', check); stopSpeak(); };
    }, []);

    const select = useCallback((no: number, label: string) => {
        // 解答イベントを時刻付きで残す。診断 (時間配分・塗り絵検出) の生データになる
        appendAnswerEvent(test.id, no, label);
        setAnswers(prev => {
            const next = { ...prev, [no]: label };
            try { localStorage.setItem(ANSWERS_KEY, JSON.stringify(next)); } catch { /* noop */ }
            return next;
        });
    }, [ANSWERS_KEY, test.id]);

    const toggleGuess = useCallback((no: number) => {
        setGuesses(prev => {
            const next = new Set(prev);
            if (next.has(no)) next.delete(no); else next.add(no);
            saveGuesses(test.id, next);
            return next;
        });
    }, [test.id]);

    const score = useMemo(() => {
        let l = 0, r = 0;
        t.answerKey.forEach(k => {
            if (answers[k.no] === k.answer) { if (k.no <= 100) l++; else r++; }
        });
        return { l, r, total: l + r };
    }, [answers, t]);

    // 採点したら、Reading の答えを1問ずつ端末に残す (旅と同じ実力の目盛り θ の材料になる)
    useEffect(() => {
        if (!graded) return;
        const ok: Record<number, boolean> = {};
        t.answerKey.forEach(k => { if (k.no >= 101) ok[k.no] = answers[k.no] === k.answer; });
        if (Object.keys(ok).length) saveFormResult(test.id, ok);
    }, [graded, answers, t, test.id]);

    const reset = () => {
        setAnswers({});
        setGuesses(new Set());
        setGraded(false);
        try { localStorage.removeItem(ANSWERS_KEY); } catch { /* noop */ }
        clearTestSession(test.id);
        stopSpeak();
    };

    const showMark = graded || reveal;
    /**
     * Part 1/2 の英文を見せるか。本番の問題冊子には印刷されていない (音声だけ) ので、
     * 解く間は (A)-(D) の記号だけにする。採点・解答解説・スクリプト・全訳のどれかを開いたら出す
     */
    const showListenText = graded || reveal || showScripts || showJp;
    const hideText = <T extends { label: string; text: string }>(cs: T[]): T[] => (showListenText ? cs : cs.map((c) => ({ ...c, text: '' })));
    // 飛び先の上の余白 = 上の帯の実際の高さ。帯は通し再生や速さのバーで行数が変わるので測る
    const [headerH, setHeaderH] = useState(70);
    useEffect(() => {
        const el = headerRef.current;
        if (!el || typeof ResizeObserver === 'undefined') return;
        const ro = new ResizeObserver(() => setHeaderH(el.offsetHeight));
        ro.observe(el);
        return () => ro.disconnect();
    }, []);
    const siteTop = (isMobile ? fixedTop?.mobile : fixedTop?.desktop) ?? 0;
    const anchorTop = `${siteTop + headerH + 8}px`;
    /** 設問の段組み。紙面は2段。幅が足りなければ自動で1段に落ちる。解説を開いているあいだは幅が要るので1段に戻す */
    const colsStyle: React.CSSProperties = {
        display: 'grid', gridTemplateColumns: isMobile || reveal || showJp ? '1fr' : 'repeat(auto-fit, minmax(min(100%, 17em), 1fr))', columnGap: '2.4em', alignItems: 'start',
    };
    /** Part 6/7 の本文サイズ。設問・選択肢は変えず、読む量が多いところだけ大きくする */
    const docFontSize = `${(isMobile ? 15 : 15) + readSize * 1.5}px`;

    const changeRate = (v: number) => {
        const r = Math.round(Math.min(RATE_MAX, Math.max(RATE_MIN, v)) * 100) / 100;
        setRate(r);
        setPlayRate(r);
        try { localStorage.setItem(RATE_KEY, String(r)); } catch { /* noop */ }
    };

    const headerRef = useRef<HTMLDivElement>(null);
    // ---- 通し再生 (本番と同じく約45分、止めずに最後まで流す) ----
    const runCues = useMemo(() => buildRunCues(t), [t]);
    const canRun = hasListening && t.part1.some(q => q.audio?.main) && t.part4.some(s => s.audio?.main);
    const [run, setRun] = useState<{ i: number; paused: boolean } | null>(null);
    const runRef = useRef<{ i: number; timer: number | null; inGap: boolean; audio: HTMLAudioElement | null } | null>(null);

    const endRun = useCallback(() => {
        const r = runRef.current;
        if (!r) return;
        runRef.current = null;
        abortRun = null;
        if (r.timer) window.clearTimeout(r.timer);
        if (r.audio) { r.audio.onended = null; r.audio.pause(); }
        if (currentAudio === r.audio) currentAudio = null;
        setRun(null);
    }, []);

    const playCue = useCallback((i: number) => {
        const r = runRef.current;
        if (!r) return;
        if (r.timer) { window.clearTimeout(r.timer); r.timer = null; }
        if (r.audio) { r.audio.onended = null; r.audio.pause(); }
        if (i >= runCues.length) { endRun(); return; }
        const c = runCues[i];
        r.i = i; r.inGap = false;
        setRun({ i, paused: false });
        // 本番の冊子と同じく、いま流れている問題のページを開いておく
        // 帯は通し再生を始めると1行増えるので、その場で帯の高さを測ってから位置を決める (先に scrollIntoView すると帯の下に潜った)
        if (c.scrollTo) requestAnimationFrame(() => {
            const el = document.getElementById(c.scrollTo!);
            if (!el) return;
            const top = el.getBoundingClientRect().top + window.scrollY - (headerRef.current?.getBoundingClientRect().bottom ?? 70) - 8;
            window.scrollTo({ top, behavior: 'smooth' });
        });
        const a = new Audio(c.src);
        a.playbackRate = playRate;
        currentAudio = a;
        r.audio = a;
        a.onended = () => {
            if (runRef.current !== r) return;
            r.inGap = true;
            r.timer = window.setTimeout(() => playCue(i + 1), c.gap * 1000);
        };
        // 次へを続けて押すと、前の音声の play() が「止められた」で失敗する。それで通し再生ごと止めない
        void a.play().catch((e: unknown) => {
            if (runRef.current === r && r.audio === a && !(e instanceof DOMException && e.name === 'AbortError')) endRun();
        });
    }, [runCues, endRun]);

    const startRun = (from: number) => {
        stopSpeak();
        if (window.speechSynthesis) window.speechSynthesis.cancel();
        runRef.current = { i: from, timer: null, inGap: false, audio: null };
        abortRun = endRun;
        playCue(from);
    };
    const togglePause = () => {
        const r = runRef.current;
        if (!r || !run) return;
        if (!run.paused) {
            if (r.timer) { window.clearTimeout(r.timer); r.timer = null; }
            r.audio?.pause();
            setRun({ i: r.i, paused: true });
        } else if (r.inGap) {
            playCue(r.i + 1);
        } else {
            void r.audio?.play();
            setRun({ i: r.i, paused: false });
        }
    };
    useEffect(() => () => endRun(), [endRun]);

    const partStart = (p: number) => Math.max(0, runCues.findIndex(c => c.label === `Part ${p} の説明`));
    const runBtn: React.CSSProperties = { fontSize: '11px', fontWeight: 700, color: INK, background: '#fff', border: '1px solid #4b4641', borderRadius: '6px', padding: isMobile ? '6px 10px' : '2px 9px', whiteSpace: 'nowrap', flexShrink: 0, cursor: 'pointer' };
    const runBar = canRun && (run ? (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: INK, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', minWidth: isMobile ? undefined : '9.5em' }}>
                {runCues[run.i]?.label}
            </span>
            <button onClick={togglePause} style={runBtn} aria-label={run.paused ? '再開' : '一時停止'}>{run.paused ? '再開' : '一時停止'}</button>
            <button onClick={() => playCue(run.i + 1)} style={runBtn} title="次の区切りへ">次へ</button>
            <button onClick={endRun} style={runBtn}>停止</button>
        </span>
    ) : (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
            <button onClick={() => startRun(0)} title="本番と同じ順・同じ間で Listening を最後まで流す (約45分)"
                style={{ ...runBtn, background: GOLD, borderColor: GOLD }}>
                <span style={{ fontSize: '9px' }}>{'▶'}</span> 通しで聞く
            </button>
            <select aria-label="通し再生を始める Part" value="" onChange={e => { const p = Number(e.target.value); if (p) startRun(partStart(p)); }}
                style={{ ...runBtn, color: SUB, padding: isMobile ? '6px 4px' : '2px 4px' }}>
                <option value="">途中から</option>
                {[1, 2, 3, 4].map(p => <option key={p} value={p}>Part {p} から</option>)}
            </select>
        </span>
    ));

    // リスニングの速さ。バーを動かすと鳴っている音声にもすぐ効く。ダブルクリックで等速に戻す
    const speedBar = (
        <label title="リスニングの再生速度 (ダブルクリックで 1.00×)" onDoubleClick={() => changeRate(1)}
            style={{ marginLeft: isMobile ? 0 : 'auto', flex: isMobile ? 1 : undefined, display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '11px', fontWeight: 700, color: SUB, border: '1px solid #4b4641', borderRadius: '6px', padding: isMobile ? '6px 12px' : '2px 9px', whiteSpace: 'nowrap', flexShrink: isMobile ? 1 : 0, minWidth: isMobile ? '150px' : undefined }}>
            速さ
            <input type="range" min={RATE_MIN} max={RATE_MAX} step={RATE_STEP} value={rate}
                onChange={e => changeRate(Number(e.target.value))}
                aria-label="リスニングの再生速度"
                style={{ flex: isMobile ? 1 : undefined, width: isMobile ? 0 : '96px', minWidth: isMobile ? '48px' : undefined, accentColor: GOLD, margin: 0, touchAction: 'none' }} />
            <span style={{ minWidth: '3.2em', textAlign: 'right', color: rate === 1 ? SUB : INK, fontVariantNumeric: 'tabular-nums' }}>{rate.toFixed(2)}×</span>
        </label>
    );

    const cycleReadSize = () => {
        setReadSize(prev => {
            const next = (prev + 1) % 3;
            try { localStorage.setItem(READ_SIZE_KEY, String(next)); } catch { /* noop */ }
            return next;
        });
    };

    /**
     * 勘フラグ。マーク済みの設問にだけ出す。
     * 診断 (SCOREPASS ドクター) がまぐれ正解を実力から除くための自己申告で、
     * 付けても採点は変わらない。
     */
    const GuessChip = ({ no }: { no: number }) => {
        if (answers[no] == null) return null;
        const on = guesses.has(no);
        return (
            <div className="no-print" style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
                <button onClick={() => toggleGuess(no)}
                    title="根拠なくマークした問題に付ける。診断でまぐれ正解を実力から除くための自己申告"
                    style={{
                        display: 'inline-flex', alignItems: 'center', gap: '5px',
                        border: `1px solid ${on ? '#F59E0B' : LINE}`, borderRadius: '99px',
                        background: on ? '#FFFBEB' : 'transparent', color: on ? '#B45309' : '#B4AD99',
                        fontSize: '10px', fontWeight: 800, padding: '3px 10px', cursor: 'pointer', letterSpacing: '0.5px',
                    }}>
                    <span style={{
                        width: '10px', height: '10px', borderRadius: '50%',
                        border: `1.5px solid ${on ? '#F59E0B' : '#C9C4B5'}`,
                        background: on ? '#F59E0B' : 'transparent',
                    }} />
                    勘で答えた
                </button>
            </div>
        );
    };

    // ---- shared choice renderer ----
    const ChoiceList = ({ no, choices, answer }: { no: number; choices: Choice[]; answer: string }) => {
        // 英文を伏せている間 (Part 1/2 を解いている間) は、マークシートの丸と同じ形で横に並べる
        if (choices.every((c) => !c.text)) {
            return (
                <div>
                    <div style={{ display: 'flex', gap: isMobile ? '12px' : '10px', marginTop: '0.3em' }}>
                        {choices.map((c) => {
                            const on = answers[no] === c.label;
                            return (
                                <button key={c.label} type="button" onClick={() => select(no, c.label)}
                                    aria-label={`${no} (${c.label})`}
                                    style={{
                                        width: isMobile ? '40px' : '32px', height: isMobile ? '40px' : '32px', borderRadius: '50%',
                                        border: `1.5px solid ${INK}`, background: on ? INK : '#fff', color: on ? '#fff' : INK,
                                        fontFamily: 'Arial, Helvetica, sans-serif', fontSize: '0.9em', fontWeight: 700, cursor: 'pointer',
                                    }}>{c.label}</button>
                            );
                        })}
                    </div>
                    <GuessChip no={no} />
                </div>
            );
        }
        return (
            <div>
                <PaperChoices choices={choices} picked={answers[no]} answer={answer} mark={showMark}
                    onPick={label => select(no, label)} roomy={isMobile} />
                <GuessChip no={no} />
            </div>
        );
    };

    const Explain = ({ note, answer, tag }: { note?: string; answer: string; tag?: string }) => (
        reveal ? <NoteBox answer={answer} note={note} tag={tag} /> : null
    );

    /**
     * 全訳モードの本文訳。本文のすぐ下に出す。
     * 解説編(SetExplainBlock)にも同じ訳が入っているが、あちらは設問を全部抜けた先にあり、
     * 「この段落は何を言っているのか」を本文を見ながら確かめる用途には遠すぎる。
     */
    const JpBody = ({ firstNo }: { firstNo?: number }) => {
        if (!showJp || firstNo == null) return null;
        const jp = explainByNo.get(firstNo)?.set?.bodyJp;
        if (!jp) return null;
        return (
            <div style={{
                border: `1px solid ${GREEN}55`, background: '#F5FDFA', borderRadius: '10px',
                padding: '11px 14px', marginBottom: '10px',
            }}>
                <div style={{ fontSize: '10px', fontWeight: 800, color: DEEPGREEN, letterSpacing: '1px', marginBottom: '6px' }}>全訳</div>
                <div style={{ fontSize: isMobile ? '13px' : '12.5px', lineHeight: 1.95, color: '#292524', whiteSpace: 'pre-line' }}>
                    {jp.replace(/【\d+】/g, '')}
                </div>
            </div>
        );
    };

    /** 全訳モードの設問訳。設問文と選択肢の日本語だけ。正解は伏せたまま */
    const JpQ = ({ no }: { no: number }) => {
        if (!showJp) return null;
        const q = explainByNo.get(no)?.q;
        if (!q) return null;
        return (
            <div style={{ marginTop: '6px', fontSize: isMobile ? '12.5px' : '12px', lineHeight: 1.7, color: SUB, background: '#F5FDFA', border: `1px solid ${GREEN}44`, borderRadius: '8px', padding: '7px 11px' }}>
                {/* Part 5 の和訳は空所を埋めた完成文なので、解説を開くまでは出さない (全訳モードで正解が漏れる) */}
                {q.questionJp && (reveal || no < 101 || no > 130) && <div style={{ color: INK, fontWeight: 600, marginBottom: '3px' }}>{q.questionJp}</div>}
                {q.choices.map(c => (
                    <div key={c.label} style={{ display: 'flex', gap: '6px' }}>
                        <span style={{ flexShrink: 0 }}>({c.label})</span><span>{c.jp}</span>
                    </div>
                ))}
            </div>
        );
    };

    /** つながらない語。全訳モードでも解説モードでも出す (正解には触れないので伏せる必要が無い) */
    const SetBridge = ({ setKey, no }: { setKey?: string; no?: number }) => {
        if (!showJp && !reveal) return null;
        const items = setKey ? bridgeByKey.get(setKey) : no != null ? bridgeByLastNo.get(no) : undefined;
        return <BridgeBox items={items} isMobile={isMobile} />;
    };

    /**
     * セット単位の詳解 (市販問題集の解説編相当)。解説データがある回でだけ出す。
     * 解説データのキー (例 "p3-32-34") と set.range ("32-34") は形が違うので、
     * 先頭の設問番号から explainByNo 経由で解説セットを引く。
     */
    const SetExplainBlock = ({ range, meta }: {
        range: string;
        meta: { no: number; question?: string; choices: Choice[]; answer: string }[];
    }) => {
        void range;
        const firstNo = meta[0]?.no;
        const set = firstNo != null ? explainByNo.get(firstNo)?.set : undefined;
        if (!set) return null;
        return (
            <div style={{ marginTop: '1.4em' }}>
                <div style={{ fontSize: '0.86em', fontWeight: 700, color: EX_BLUE, letterSpacing: '0.04em', marginBottom: '0.5em' }}>
                    解答・解説 Questions {range}
                </div>
                <ToeicExplainView set={set} meta={meta} isMobile={isMobile} />
            </div>
        );
    };

    const PlayBtn = ({ text, src, label = '音声' }: { text: string; src?: string; label?: string }) => (
        <button onClick={() => speak(text, src)} className="no-print" title={src ? '音声を再生' : '音声ファイルが無いので、ブラウザの読み上げで代用'}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', border: `1px solid ${LINE}`, background: '#fff', color: SUB, borderRadius: '99px', padding: isMobile ? '6px 13px' : '4px 12px', fontSize: '11px', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: '9px' }}>{'▶'}</span> {label}
        </button>
    );

    const PartHeader = ({ id, tag, dir, section }: { id: string; tag: string; dir: string; section?: { title: string; paras: string[] } }) => (
        <div style={{ marginTop: '2.6em', marginBottom: '1.5em' }}>
            <PaperPartBox id={id} anchorTop={anchorTop} part={tag} directions={dir} section={section} />
        </div>
    );

    // id は弱点レポートからの飛び先。全 Part がこれを通るので、ここ1箇所で足りる
    const QNo = ({ no }: { no: number }) => (
        <span id={`q${no}`} style={{ flexShrink: 0, width: '2.75em', fontWeight: 700, scrollMarginTop: anchorTop }}>{no}.</span>
    );
    /** 設問1問。番号・本文・選択肢を紙面どおりに組み、その下に訳や解説をぶら下げる */
    const Q = ({ no, text, gap, children }: { no: number; text?: React.ReactNode; gap?: string; children: React.ReactNode }) => (
        <PaperQ no={no} text={text} anchorId={`q${no}`} anchorTop={anchorTop} gap={gap}>{children}</PaperQ>
    );

    // Part 6 の本文。空所の真下に設問番号が付く
    const Part6Passage = ({ set }: { set: Part6Set }) => (
        <div style={{ fontSize: docFontSize, marginBottom: '1.4em' }}><PaperP6Passage passage={set.passage} /></div>
    );

    /**
     * Part 3/4 の1セット。公式の問題冊子と同じく、1セットを1つの段に縦に並べ、セットの下に細い横線を引く。
     * 「Questions 32-34」のような見出しは公式に無いので出さない。再生ボタンは画面だけの小さな操作として上に置く。
     */
    const Listen34 = ({ set, kind }: { set: Part34Set; kind: 'conversation' | 'talk' }) => (
        <div style={{ paddingBottom: '0.9em', marginBottom: '1.1em', borderBottom: `1px solid ${INK}` }}>
            <div className="no-print" style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '0.5em', minHeight: '24px' }}>
                <PlayBtn text={set.transcript} src={set.audio?.main} label={`${set.range} ${set.audio?.main ? '音声' : '読み上げ'}`} />
                {set.audio?.questions && <PlayBtn text="" src={set.audio.questions} label="設問" />}
                {/* 状況ラベルは答えそのものになる (「どこで話しているか」など)。解説か全訳を開いたときだけ出す */}
                {(reveal || showJp) && (
                    <span style={{ fontSize: '11px', color: SUB }}>{kind === 'conversation' ? '会話' : (set.talkType || 'トーク')} ・ {set.context}</span>
                )}
            </div>
            {/* 図表は設問のすぐ上。音声は図の値を言わないので、図を見ないと解けない */}
            {set.graphic && (
                <div style={{ marginBottom: '1em' }}>
                    <ToeicGraphic graphic={set.graphic} />
                </div>
            )}
            <JpBody firstNo={set.questions[0]?.no} />
            <SetBridge setKey={`${kind === 'conversation' ? 'p3' : 'p4'}-${set.range}`} />
            {set.questions.map(q => (
                <Q key={q.no} no={q.no} text={q.question} gap="1.1em">
                    <ChoiceList no={q.no} choices={q.choices} answer={q.answer} />
                    <JpQ no={q.no} />
                    {!explainByNo.has(q.no) && <Explain note={q.note} answer={q.answer} />}
                </Q>
            ))}
            {reveal && <SetExplainBlock range={set.range}
                meta={set.questions.map(q => ({ no: q.no, question: q.question, choices: q.choices, answer: q.answer }))} />}
        </div>
    );

    const Part7Block = ({ set }: { set: Part7Set }) => {
        const types = inferDocTypes(set.intro, set.passages, set.passageType);
        return (
        <div style={{ marginTop: '2.6em' }}>
            <PaperSetIntro text={set.intro} />
            {set.passages.map((p, i) => (
                <div key={i} style={{ fontSize: docFontSize, marginBottom: '0.9em' }}><ToeicDoc p={p} type={types[i]} /></div>
            ))}
            <JpBody firstNo={set.questions[0]?.no} />
            <SetBridge setKey={`p7-${set.range}`} />
            <div style={{ ...colsStyle, marginTop: '1.3em' }}>
            {set.questions.map(q => (
                <Q key={q.no} no={q.no} text={q.question}>
                    <ChoiceList no={q.no} choices={q.choices} answer={q.answer} />
                    <JpQ no={q.no} />
                    {!explainByNo.has(q.no) && <Explain note={q.note} answer={q.answer} />}
                </Q>
            ))}
            </div>
            {reveal && <SetExplainBlock range={set.range}
                meta={set.questions.map(q => ({ no: q.no, question: q.question, choices: q.choices, answer: q.answer }))} />}
        </div>
        );
    };

    return (
        <div style={{ minHeight: '100vh', background: '#F5F5F4', fontFamily: PAPER_FONT }}>
            <style>{`
                @page { size: A4 portrait; margin: 12mm 12mm; }
                @media print {
                    html, body { background: #fff !important; }
                    .no-print { display: none !important; }
                    .booklet { box-shadow: none !important; margin: 0 !important; width: 100% !important; max-width: 100% !important; padding: 0 !important; }
                    .part-block { break-inside: auto; }
                    .qcard { break-inside: avoid; }
                    .section-break { break-before: page; }
                }
                .paper-choice:hover { background: #F5F5F4 !important; }
                .hscroll { scrollbar-width: none; -ms-overflow-style: none; }
                .hscroll::-webkit-scrollbar { display: none; }
            `}</style>

            {/* ===== TOP TOOLBAR ===== */}
            <div ref={headerRef} className="no-print" style={{ position: 'sticky', top: siteTop, zIndex: 50, background: 'rgba(255,255,255,0.97)', color: INK, borderBottom: `1px solid ${LINE}`, padding: isMobile ? '8px 10px' : '12px 20px' }}>
                <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                        <span style={{ fontFamily: 'Georgia, serif', fontSize: isMobile ? '14px' : '16px', fontWeight: 900, color: GOLD, letterSpacing: '1px' }}>SCORE<span style={{ color: INK }}>PASS</span></span>
                        {/* 回が増えても右のボタンを押し出さないよう、PC 幅では2段に折り返す。スマホは横に流す */}
                        <span className="hscroll" style={{ display: 'flex', gap: '2px', overflowX: isMobile ? 'auto' : 'visible', flexWrap: isMobile ? 'nowrap' : 'wrap', rowGap: '3px', maxWidth: isMobile ? '120px' : '420px' }}>
                            {TOEIC_TESTS.map(x => {
                                const active = t.id === x.id;
                                return (
                                    <a key={x.n} href={x.href} title={x.reading ? 'Reading' : 'Full'}
                                        // スマホは横に流すので、開いている回の番号が見える位置まで送る
                                        ref={active ? (el) => { const p = el?.parentElement; if (el && p) p.scrollLeft = el.offsetLeft - p.offsetLeft - 40; } : undefined}
                                        style={{ flexShrink: 0, fontSize: '10px', fontWeight: 800, textDecoration: 'none', borderRadius: '5px', padding: '3px 7px', color: active ? INK : SUB, background: active ? GOLD : 'transparent', border: `1px solid ${active ? GOLD : '#D6D3D1'}` }}>{x.n}</a>
                                );
                            })}
                        </span>
                        {!isMobile && TOEIC_TESTS.length <= 12 && <span style={{ fontSize: '10px', color: SUB }}>{hasListening ? 'TOEIC L&R 形式 フル模試' : 'TOEIC L&R 形式 リーディング模試'}</span>}
                    </div>
                    {/* minWidth:0 が無いと、flex アイテムが中身の幅より縮めず overflowX が効かない
                        (ボタンが1つ増えるたびにページ全体が横に伸びる) */}
                    <div className="hscroll" style={{ display: 'flex', gap: '6px', overflowX: 'auto', flexWrap: 'nowrap', minWidth: 0 }}>
                        {!graded
                            ? <button onClick={() => { setGraded(true); stopSpeak(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} style={btnStyle(GOLD, INK, false, isMobile)}>採点する</button>
                            : <button onClick={() => setGraded(false)} style={btnStyle('#57534E', '#fff', false, isMobile)}>採点を隠す</button>}
                        {hasExplain && <button onClick={() => setShowJp(v => !v)} title={hasBridge ? '本文の全訳と「つながらない語」を出す' : '本文の全訳を出す'} style={btnStyle(showJp ? GREEN : '#3F3B38', '#fff', false, isMobile)}>{showJp ? '全訳ON' : '全訳'}</button>}
                        <button onClick={() => setReveal(v => !v)} style={btnStyle(reveal ? GREEN : '#3F3B38', '#fff', false, isMobile)}>{reveal ? '解説ON' : '解答解説'}</button>
                        {hasListening && <button onClick={() => setShowScripts(v => !v)} style={btnStyle('#3F3B38', '#fff', false, isMobile)}>スクリプト</button>}
                        <button onClick={() => window.open(`/english/scorepass/print?test=${t.id.replace(/\D/g, '')}`, '_blank')} style={btnStyle('#fff', INK, true, isMobile)}>印刷 / PDF</button>
                        <button onClick={reset} style={btnStyle('transparent', SUB, true, isMobile)}>リセット</button>
                    </div>
                </div>
                {/* part jump nav */}
                <div className="hscroll" style={{ maxWidth: '900px', margin: '8px auto 0', display: 'flex', gap: '6px', alignItems: 'center', overflowX: 'auto', flexWrap: 'nowrap', paddingBottom: '2px' }}>
                    {hasListening && (
                        <>
                            <a href="#p1" style={{ display: 'inline-flex', alignItems: 'baseline', gap: '6px', fontSize: '12px', fontWeight: 900, color: INK, background: '#F5F5F4', border: `1px solid ${LINE}`, textDecoration: 'none', borderRadius: '7px', padding: isMobile ? '7px 12px' : '5px 12px', letterSpacing: '0.5px', whiteSpace: 'nowrap', flexShrink: 0 }}>
                                LISTENING <span style={{ fontSize: '10px', fontWeight: 700, color: SUB }}>1-100</span>
                            </a>
                            {['p2', 'p3', 'p4'].map(id => (
                                <a key={id} href={`#${id}`} style={{ fontSize: '11px', fontWeight: 700, color: SUB, textDecoration: 'none', border: '1px solid #4b4641', borderRadius: '6px', padding: isMobile ? '6px 10px' : '3px 8px', whiteSpace: 'nowrap', flexShrink: 0 }}>{id.toUpperCase()}</a>
                            ))}
                        </>
                    )}
                    <a href="#p5" style={{ display: 'inline-flex', alignItems: 'baseline', gap: '6px', fontSize: '12px', fontWeight: 900, color: INK, background: GOLD, textDecoration: 'none', borderRadius: '7px', padding: isMobile ? '7px 12px' : '5px 12px', letterSpacing: '0.5px', boxShadow: '0 0 0 1px rgba(255,255,255,0.2)', whiteSpace: 'nowrap', flexShrink: 0 }}>
                        READING <span style={{ fontSize: '10px', fontWeight: 800, color: DEEPGOLD }}>101-200</span>
                    </a>
                    {['p6', 'p7'].map(id => (
                        <a key={id} href={`#${id}`} style={{ fontSize: '11px', fontWeight: 700, color: SUB, textDecoration: 'none', border: '1px solid #4b4641', borderRadius: '6px', padding: isMobile ? '6px 10px' : '3px 8px', whiteSpace: 'nowrap', flexShrink: 0 }}>{id.toUpperCase()}</a>
                    ))}
                    <a href="#scripts" style={{ fontSize: '11px', fontWeight: 700, color: SUB, textDecoration: 'none', border: '1px solid #4b4641', borderRadius: '6px', padding: isMobile ? '6px 10px' : '3px 9px', whiteSpace: 'nowrap', flexShrink: 0 }}>解答</a>
                    {graded && (
                        <a href="#weak" style={{ fontSize: '11px', fontWeight: 800, color: INK, background: GREEN, textDecoration: 'none', border: `1px solid ${GREEN}`, borderRadius: '6px', padding: isMobile ? '6px 10px' : '3px 9px', whiteSpace: 'nowrap', flexShrink: 0 }}>弱点</a>
                    )}
                    {hasListening && !isMobile && <span style={{ marginLeft: 'auto', display: 'inline-flex', gap: '8px', flexShrink: 0 }}>{runBar}{speedBar}</span>}
                    <button onClick={cycleReadSize} title="Part 6/7 の本文の文字サイズ"
                        style={{ marginLeft: hasListening && !isMobile ? 0 : 'auto', fontSize: '11px', fontWeight: 700, color: SUB, background: 'transparent', border: '1px solid #4b4641', borderRadius: '6px', padding: isMobile ? '6px 10px' : '3px 9px', whiteSpace: 'nowrap', flexShrink: 0, cursor: 'pointer' }}>
                        本文 {READ_SIZE_LABEL[readSize]}
                    </button>
                </div>
                {/* スマホでは横に送る帯の端に隠れるので、速さのバーだけ1行で出す */}
                {hasListening && isMobile && <div style={{ marginTop: '6px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>{runBar}{speedBar}</div>}
            </div>

            {/* ===== SCORE BAR (after grading) ===== */}
            {graded && (() => {
                const estL = convertListening(score.l);
                const estR = convertReading(test.id, score.r) ?? convertListening(score.r);
                const cards = hasListening
                    ? [
                        { label: 'Listening', v: score.l, max: 100, est: estL, estMax: 495 },
                        { label: 'Reading', v: score.r, max: 100, est: estR, estMax: 495 },
                        { label: '合計', v: score.total, max: 200, est: { mid: estL.mid + estR.mid, low: estL.low + estR.low, high: estL.high + estR.high }, estMax: 990 },
                    ]
                    : [{ label: 'Reading', v: score.r, max: 100, est: estR, estMax: 495 }];
                const denom = hasListening ? 200 : 100;
                return (
                    <div className="no-print" style={{ background: '#fff', borderBottom: `1px solid ${LINE}` }}>
                        <div style={{ maxWidth: '900px', margin: '0 auto', padding: '14px 16px', display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                            {cards.map(s => (
                                <div key={s.label} style={{ flex: 1, minWidth: '96px', textAlign: 'center', border: `1px solid ${LINE}`, borderRadius: '10px', padding: '10px 6px' }}>
                                    <div style={{ fontSize: '22px', fontWeight: 900, color: INK }}>{s.v}<span style={{ fontSize: '12px', color: SUB, fontWeight: 700 }}> / {s.max}</span></div>
                                    <div style={{ fontSize: '10px', color: SUB, letterSpacing: '1px' }}>{s.label} 正答</div>
                                    <div style={{ marginTop: '6px', paddingTop: '6px', borderTop: `1px dashed ${LINE}` }}>
                                        <div style={{ fontSize: '10px', color: SUB }}>換算スコア</div>
                                        <div style={{ fontSize: '18px', fontWeight: 900, color: DEEPGREEN }}>{s.est.mid}<span style={{ fontSize: '11px', color: SUB, fontWeight: 700 }}> / {s.estMax}</span></div>
                                        <div style={{ fontSize: '10px', color: SUB }}>{s.est.low}〜{s.est.high}</div>
                                    </div>
                                </div>
                            ))}
                            <div style={{ fontSize: '11px', color: SUB, flexBasis: '100%', textAlign: 'center' }}>
                                正答率 {Math.round((score.total / denom) * 100)}%。換算スコアは、この回の1問ずつの難しさから出した本番の点 (難しい回は同じ正答数でも高く出る)。下の小さい数字は誤差の幅。緑=正解 / 赤=あなたの誤答。
                            </div>
                            <a href="#weak" style={{ flexBasis: '100%', textAlign: 'center', fontSize: '12px', fontWeight: 800, color: INK, background: GOLD, textDecoration: 'none', borderRadius: '8px', padding: '10px 14px' }}>
                                弱点レポートを見る -- 落とした型と単語
                            </a>
                        </div>
                    </div>
                );
            })()}

            {/* ===== BOOKLET ===== */}
            <div className="booklet" style={{ maxWidth: '900px', margin: isMobile ? '10px auto' : '18px auto', background: PAPER, boxShadow: '0 8px 40px rgba(0,0,0,0.10)', borderRadius: '2px', padding: isMobile ? '22px 15px 60px' : '46px 56px 76px', fontSize: isMobile ? '15px' : '15.5px', lineHeight: PAPER_LINE_HEIGHT, color: INK }}>
                {/* cover */}
                <div style={{ textAlign: 'center', borderBottom: `2px solid ${INK}`, paddingBottom: '18px' }}>
                    <div style={{ fontSize: '26px', fontWeight: 900, color: INK, letterSpacing: '1px' }}>
                        <span style={{ color: GOLD }}>SCORE</span>PASS
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: SUB, marginTop: '4px' }}>
                        {hasListening
                            ? <>TOEIC&reg; L&amp;R 形式 フル模試 &mdash; 200問 (Listening 100 / Reading 100)</>
                            : <>TOEIC&reg; L&amp;R 形式 リーディング模試 &mdash; 100問 (Part 5&ndash;7)</>}
                    </div>
                    <div style={{ fontSize: '11px', color: SUB, marginTop: '8px' }}>
                        {t.title.replace(/.*(\d\d)$/, 'Test $1')} ・ {hasListening ? '制限時間の目安: Listening 約45分 / Reading 75分' : '制限時間の目安: 75分'}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '18px', marginTop: '14px', fontSize: '11px', color: SUB, flexWrap: 'wrap' }}>
                        <span>氏名 __________________</span>
                        <span>日付 ____________</span>
                        <span>点数 ______ / {hasListening ? 200 : 100}</span>
                    </div>
                </div>

                {/* ===== LISTENING ===== */}
                {hasListening && (
                <div className="part-block">
                    <PartHeader id="p1" tag="PART 1"
                        section={{
                            title: 'LISTENING TEST',
                            paras: [
                                'In the Listening test, you will show how well you understand spoken English. The entire Listening test lasts approximately 45 minutes. There are four parts, and directions are given for each part.',
                                'On this screen, press 通しで聞く at the top to hear the whole Listening test in order, with the same answer time as the real test. You can also press the play button beside each question. In the real test each recording is played only one time.',
                            ],
                        }}
                        dir="For each question, you will hear four statements about a picture. Select the one statement that best describes what you see. (In the real test the statements are heard, not printed.)" />
                    {t.part1.map(q => (
                        <div key={q.no} className="qcard" style={{ marginTop: '16px', display: isMobile ? 'block' : 'flex', gap: '16px' }}>
                            <div style={{ flexShrink: 0, width: isMobile ? '100%' : (q.photo ? '360px' : '240px') }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                                    <QNo no={q.no} /><PlayBtn text={q.transcript} src={q.audio?.main} label="4文を聞く" />
                                </div>
                                {q.photo ? (
                                    // 本番の冊子と同じ白黒写真。枠と角丸は付けない
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={q.photo} alt={`Photograph ${q.no}`} loading="lazy"
                                        style={{ display: 'block', width: '100%', aspectRatio: '3/2', objectFit: 'cover', background: '#eee' }} />
                                ) : (
                                    <div style={{ border: `1px solid ${LINE}`, borderRadius: '10px', overflow: 'hidden', background: '#fff', aspectRatio: '4/3' }}
                                        dangerouslySetInnerHTML={{ __html: q.svg || '' }} />
                                )}
                            </div>
                            <div style={{ flex: 1, marginTop: isMobile ? '10px' : 0 }}>
                                <ChoiceList no={q.no} choices={hideText(q.statements)} answer={q.answer} />
                                <JpQ no={q.no} />
                                <SetBridge no={q.no} />
                                {reveal && explainByNo.has(q.no) ? (
                                    <div style={{ marginTop: '8px' }}>
                                        <QView q={explainByNo.get(q.no)!.q} choices={q.statements} answer={q.answer} isMobile={isMobile} />
                                    </div>
                                ) : reveal ? (
                                    <NoteBox answer={q.answer} note={`${q.sceneDescription} ${q.note}`} />
                                ) : null}
                            </div>
                        </div>
                    ))}

                    {/* PART 2 */}
                    <PartHeader id="p2" tag="PART 2" dir="You will hear a question or statement followed by three responses. Select the best response and mark the letter (A), (B), or (C). (In the real test these are heard, not printed.)" />
                    <div style={colsStyle}>
                        {t.part2.map(q => (
                            <div key={q.no} className="qcard" style={{ paddingBottom: '1.5em' }}>
                                <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                                    <QNo no={q.no} />
                                    <span style={{ flex: 1 }}>{showListenText ? q.prompt : 'Mark your answer on your answer sheet.'}</span>
                                    <PlayBtn text={`${q.prompt}. (A) ${q.responses[0]?.text} (B) ${q.responses[1]?.text} (C) ${q.responses[2]?.text}`} src={q.audio?.main} label="" />
                                </div>
                                <div style={{ paddingLeft: '2.75em' }}>
                                <ChoiceList no={q.no} choices={hideText(q.responses as Choice[])} answer={q.answer} />
                                <JpQ no={q.no} />
                                <SetBridge no={q.no} />
                                {reveal && explainByNo.has(q.no) ? (
                                    <div style={{ marginTop: '8px' }}>
                                        <QView q={explainByNo.get(q.no)!.q} choices={q.responses as Choice[]} answer={q.answer} isMobile={isMobile} />
                                    </div>
                                ) : (!explainByNo.has(q.no) && <Explain note={q.note} answer={q.answer} />)}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* PART 3 */}
                    <PartHeader id="p3" tag="PART 3" dir="You will hear conversations between two or more people. You will be asked to answer three questions about what the speakers say in each conversation. Select the best response to each question and mark the letter (A), (B), (C), or (D)." />
                    <div style={colsStyle}>{t.part3.map(s => <div key={s.no} className="qcard"><Listen34 set={s} kind="conversation" /></div>)}</div>

                    {/* PART 4 */}
                    <PartHeader id="p4" tag="PART 4" dir="You will hear talks given by a single speaker. You will be asked to answer three questions about what the speaker says in each talk. Select the best response to each question and mark the letter (A), (B), (C), or (D)." />
                    <div style={colsStyle}>{t.part4.map(s => <div key={s.no} className="qcard"><Listen34 set={s} kind="talk" /></div>)}</div>
                    <div style={{ marginTop: '1.4em', textAlign: 'center', fontWeight: 700 }}>
                        This is the end of the Listening test. Turn to Part 5 in your test book.
                    </div>
                </div>
                )}

                {/* ===== READING ===== */}
                <div className={hasListening ? 'part-block section-break' : 'part-block'}>
                    <PartHeader id="p5" tag="PART 5"
                        section={{
                            title: 'READING TEST',
                            paras: [
                                'In the Reading test, you will read a variety of texts and answer several different types of reading comprehension questions. The entire Reading test lasts 75 minutes. There are three parts, and directions are given for each part. You are encouraged to answer as many questions as possible within the time allowed.',
                            ],
                        }}
                        dir="A word or phrase is missing in each of the sentences below. Four answer choices are given below each sentence. Select the best answer to complete the sentence. Then mark the letter (A), (B), (C), or (D)." />
                    <div style={colsStyle}>
                        {t.part5.map(q => (
                            <div key={q.no} className="qcard">
                                <Q no={q.no} text={paperStem(q.sentence)}>
                                    <ChoiceList no={q.no} choices={q.choices} answer={q.answer} />
                                    <JpQ no={q.no} />
                                    <SetBridge no={q.no} />
                                    {reveal && explainByNo.has(q.no) ? (
                                        <div style={{ marginTop: '8px' }}>
                                            <QView q={explainByNo.get(q.no)!.q} choices={q.choices} answer={q.answer} question={q.sentence} isMobile={isMobile} />
                                        </div>
                                    ) : reveal ? (
                                        <NoteBox answer={q.answer} note={q.note} tag={q.tag} />
                                    ) : null}
                                </Q>
                            </div>
                        ))}
                    </div>

                    {/* PART 6 */}
                    <PartHeader id="p6" tag="PART 6" dir="Read the texts that follow. A word, phrase, or sentence is missing in parts of each text. Four answer choices for each question are given below the text. Select the best answer to complete the text. Then mark the letter (A), (B), (C), or (D)." />
                    {t.part6.map(set => (
                        <div key={set.no} className="qcard" style={{ marginTop: '2.6em' }}>
                            <PaperSetIntro text={set.intro} />
                            <Part6Passage set={set} />
                            <JpBody firstNo={set.questions[0]?.no} />
                            <SetBridge setKey={`p6-${set.range}`} />
                            <div style={colsStyle}>
                                {set.questions.map(q => (
                                    <Q key={q.no} no={q.no} gap="1.3em">
                                        <ChoiceList no={q.no} choices={q.choices} answer={q.answer} />
                                        <JpQ no={q.no} />
                                        {!explainByNo.has(q.no) && <Explain note={q.note} answer={q.answer} />}
                                    </Q>
                                ))}
                            </div>
                            {reveal && <SetExplainBlock range={set.range}
                                meta={set.questions.map(q => ({ no: q.no, choices: q.choices, answer: q.answer }))} />}
                        </div>
                    ))}

                    {/* PART 7 */}
                    <PartHeader id="p7" tag="PART 7" dir="In this part you will read a selection of texts, such as magazine and newspaper articles, e-mails, and instant messages. Each text or set of texts is followed by several questions. Select the best answer for each question and mark the letter (A), (B), (C), or (D)." />
                    {t.part7single.map(s => <div key={`s${s.no}`} className="qcard"><Part7Block set={s} /></div>)}
                    {t.part7multiple.map(s => <div key={`m${s.no}`} className="qcard"><Part7Block set={s} /></div>)}
                </div>

                {/* ===== 弱点レポート (採点後) ===== */}
                {graded && (
                    <ToeicWeakness test={t} explain={explain} glossary={glossary} answers={answers} isMobile={isMobile} anchorTop={anchorTop} />
                )}

                {/* ===== ANSWER KEY + SCRIPTS ===== */}
                <div id="scripts" className="section-break" style={{ marginTop: '36px', scrollMarginTop: anchorTop }}>
                    <div style={{ background: INK, color: '#fff', borderRadius: '8px', padding: '10px 16px', fontSize: '15px', fontWeight: 900, letterSpacing: '1px' }}>ANSWER KEY ・ 解答一覧</div>
                    <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(5, 1fr)' : 'repeat(10, 1fr)', gap: '4px', marginTop: '12px' }}>
                        {t.answerKey.map(k => {
                            const ok = answers[k.no] === k.answer;
                            const done = answers[k.no] != null;
                            return (
                                <div key={k.no} style={{ border: `1px solid ${LINE}`, borderRadius: '6px', padding: '4px 2px', textAlign: 'center', background: graded && done ? (ok ? '#ECFDF5' : '#FEF2F2') : '#fff' }}>
                                    <div style={{ fontSize: '9px', color: SUB }}>{k.no}</div>
                                    <div style={{ fontSize: '13px', fontWeight: 800, color: graded && done ? (ok ? GREEN : RED) : INK }}>{k.answer}</div>
                                </div>
                            );
                        })}
                    </div>

                    {showScripts && (
                        <div style={{ marginTop: '20px' }}>
                            <div style={{ fontSize: '14px', fontWeight: 900, color: INK, marginBottom: '10px' }}>LISTENING SCRIPTS ・ リスニング台本</div>
                            <ScriptBlock title="Part 1 ・ 写真描写" items={t.part1.map(q => ({ head: `No. ${q.no}`, body: q.transcript }))} />
                            <ScriptBlock title="Part 2 ・ 応答" items={t.part2.map(q => ({ head: `No. ${q.no}`, body: `${q.prompt}\n(A) ${q.responses[0]?.text}\n(B) ${q.responses[1]?.text}\n(C) ${q.responses[2]?.text}` }))} />
                            <ScriptBlock title="Part 3 ・ 会話" items={t.part3.map(s => ({ head: `Q ${s.range} (${s.context})`, body: s.transcript }))} />
                            <ScriptBlock title="Part 4 ・ 説明文" items={t.part4.map(s => ({ head: `Q ${s.range} (${s.talkType})`, body: s.transcript }))} />
                        </div>
                    )}
                </div>

                {/* ===== DISCLAIMER ===== */}
                <div style={{ marginTop: '30px', background: '#FAF8F2', border: `1px solid ${LINE}`, borderRadius: '10px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '10px', fontWeight: 800, color: SUB, letterSpacing: '1px', marginBottom: '6px' }}>ご利用にあたって</div>
                    <p style={{ margin: 0, fontSize: '10.5px', lineHeight: 1.85, color: SUB }}>
                        本テストは英語学習者向けの非公式・自主制作のオリジナル模試です。TOEIC&reg; の実施団体 Educational Testing Service (ETS) および国際ビジネスコミュニケーション協会 (IIBC) とは一切関係がなく、これらの団体が監修・公認・推奨するものではありません。掲載している問題文・本文・リスニング台本・図はすべて当サービスが独自に作成したオリジナルであり、実際の試験問題(いわゆる過去問)を転載・複製したものではありません。TOEIC は ETS の登録商標です。換算スコアは当サービス独自の換算表によるものです。
                    </p>
                </div>
            </div>
        </div>
    );
}

function btnStyle(bg: string, fg: string, ghost = false, mobile = false): React.CSSProperties {
    return {
        padding: mobile ? '8px 13px' : '7px 14px', borderRadius: '8px', border: ghost ? '1px solid #A8A29E' : 'none',
        background: bg, color: fg, fontSize: '12px', fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0,
    };
}

function ScriptBlock({ title, items }: { title: string; items: { head: string; body: string }[] }) {
    return (
        <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '12px', fontWeight: 800, color: DEEPGOLD, marginBottom: '6px' }}>{title}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {items.map((it, i) => (
                    <div key={i} style={{ border: `1px solid ${LINE}`, borderRadius: '8px', padding: '9px 12px', background: '#fff' }}>
                        <div style={{ fontSize: '10px', fontWeight: 800, color: SUB, marginBottom: '3px' }}>{it.head}</div>
                        <div style={{ fontSize: '12px', lineHeight: 1.7, color: '#292524', whiteSpace: 'pre-line' }}>{it.body}</div>
                    </div>
                ))}
            </div>
        </div>
    );
}
