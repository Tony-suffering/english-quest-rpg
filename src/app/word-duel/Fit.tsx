'use client';

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

/**
 * どの大きさの画面でも、場面を全部おさめる箱。
 * 2026-12-24 テスターの iPhone(412x607)で、戦いの問題と選択肢が画面の下に切れた。X やインスタの中で開くと 高さは 500〜640 しかない。
 * 場面は「高さ h・幅 w の画面」が要るものとして組む。画面がそれより小さいときだけ、その大きさの画面として組んでから 全体を縮めて見せる。
 * 足りている画面では 何も変わらない(縮めない・広げない)。
 *   - 包むのは 画面いっぱいの場面(position: fixed; inset: 0)。縮めている間は、この箱が その場面にとっての画面になる
 *   - z = 場面の重なりの順。中の z-index は この箱の中だけで効く
 *   - 中に data-fit-grow の付いた箱があれば、その中身が あふれた分だけ さらに縮める(長い解説が出た時の保険)。
 *     場面が続いている間は 戻さないので、大きさが ふらつかない。max = その上限(これより長い中身は 縮めきらず、箱の中で送って読む)
 *     開いた直後は すぐ合わせる。そのあとは 少し待って まだあふれている時だけ(絵が縮む途中の 一瞬のあふれで 縮めたままにしない)
 *   - 縮めている間は data-fit に 縮みの数、--fit-vh に「場面の高さの 1/100」を出す。
 *     場面の中で vh を使う動き(落ちる・飛ぶ)は calc(N * var(--fit-vh, 1vh)) と書くと、場面の大きさに合う
 * 演出(quest/Fx.ts)は 画面の座標で動くので、縮めても ずれない。場面の中の絵そのものを動かす距離だけ 縮みの分を割る(Fx.ts の fitOf)。
 * 横向きのスマホは 高さが 400 もないので、入るが小さい。1回だけ「縦向きなら 大きく表示されます」と出す(文は GPT に編集させた 2026-12-24)。
 * 確かめる道具は scripts/duel-fit-all.mjs。
 */
const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const scaleOf = (need: number, w: number) => Math.min(1, Math.floor(Math.min(window.innerHeight / need, window.innerWidth / w) * 1000) / 1000);
const TURN_KEY = 'duel:fit:turn';

export default function Fit({ h, w = 360, z, max = 900, children }: { h: number; w?: number; z?: number; max?: number; children: ReactNode }) {
    const box = useRef<HTMLDivElement | null>(null), born = useRef(0);
    const [need, setNeed] = useState(h);   // この場面が要る高さ。増えるだけ
    // 最初の1コマから 縮めた形で組む。あとから縮めると、同じコマで相手の位置を測る演出(Encounter)が 縮める前の場所へ運んでしまう。
    // この箱を使う場面は どれも 押したあとにブラウザの側で初めて出るので、サーバーの描画との食い違いは出ない
    const [s, setS] = useState(() => (typeof window === 'undefined' ? 1 : scaleOf(h, w)));
    const [turn, setTurn] = useState(false);
    useIso(() => {
        const on = () => setS(scaleOf(need, w));
        on(); window.addEventListener('resize', on);
        return () => window.removeEventListener('resize', on);
    }, [need, w]);
    useEffect(() => {
        const el = box.current; if (!el) return;
        if (!born.current) born.current = performance.now();
        let raf = 0, timer = 0;
        const ask = () => { if (!raf) raf = requestAnimationFrame(look); };
        // 中身の大きさは 字の折り返し・絵の読み込み・窓の大きさでも変わる。足された物だけでなく 大きさも見張る
        const seen = new WeakSet<Element>(), ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(ask);
        const watch = (x: Element) => { if (ro && !seen.has(x)) { seen.add(x); ro.observe(x); } };
        const grow = () => {
            const g = el.querySelector<HTMLElement>('[data-fit-grow]'); if (!g) return;
            const over = g.scrollHeight - g.clientHeight;
            if (over > 2) setNeed(n => Math.max(n, Math.min(Math.max(max, h), Math.ceil(window.innerHeight / s + over + 2))));
        };
        function look() {
            raf = 0; const g = el!.querySelector<HTMLElement>('[data-fit-grow]'); if (!g) return;
            watch(g); for (const c of Array.from(g.children)) watch(c);
            if (g.scrollHeight - g.clientHeight <= 2) return;
            if (performance.now() - born.current < 450) grow();
            else if (!timer) timer = window.setTimeout(() => { timer = 0; grow(); }, 300);
        }
        const mo = new MutationObserver(ask); mo.observe(el, { childList: true, subtree: true, characterData: true });
        el.addEventListener('load', ask, true); ask();
        return () => { mo.disconnect(); ro?.disconnect(); el.removeEventListener('load', ask, true); if (raf) cancelAnimationFrame(raf); if (timer) window.clearTimeout(timer); };
    }, [s, max, h]);
    // 横向きのスマホ: 1回だけ知らせて、4秒で消す
    useEffect(() => {
        if (s >= .8 || window.innerWidth <= window.innerHeight || !window.matchMedia('(pointer: coarse)').matches) { setTurn(false); return; }
        try { if (sessionStorage.getItem(TURN_KEY)) return; sessionStorage.setItem(TURN_KEY, '1'); } catch { return; }
        setTurn(true);
    }, [s]);
    useEffect(() => { if (!turn) return; const t = window.setTimeout(() => setTurn(false), 4200); return () => window.clearTimeout(t); }, [turn]);
    const st = { position: 'fixed', left: 0, top: 0, width: `${100 / s}%`, height: `${100 / s}%`, zIndex: z, transform: s < 1 ? `scale(${s})` : undefined, transformOrigin: '0 0', '--fit-vh': s < 1 ? `${Math.round(100000 / s) / 100000}vh` : undefined } as CSSProperties;
    return (
        <>
            <div ref={box} data-fit={s < 1 ? s : undefined} style={st}>{children}</div>
            {turn && <div data-fit-turn role="status" style={{ position: 'fixed', left: 10, top: '50%', transform: 'translateY(-50%)', zIndex: (z ?? 0) + 1, padding: '8px 12px', borderRadius: 12, background: 'rgba(11,9,7,.88)', border: '1px solid rgba(255,246,200,.35)', color: '#FFF8E2', fontSize: 12, fontWeight: 800, lineHeight: 1.5, textAlign: 'center', pointerEvents: 'none' }}>縦向きなら<br />大きく表示されます</div>}
        </>
    );
}
