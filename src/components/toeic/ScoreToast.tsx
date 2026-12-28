'use client';
/**
 * どの画面にいても、TOEIC の予想が動いたら上から知らせる (2026-12-18)。
 * 旅で言葉を当てても、スロットでも、模試でも、同じ1つの数字が動く。押すと /score (伸びの全部) が開く。
 * その日に初めて開いたときは、いまの予想ときのうからの差を1回だけ出す。
 * 材料が少ないうち (thin) は出さない。
 */
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { measure, record, signature } from './scoreMeter';
import { syncLater } from './scoreSync';

const QUIET = [/^\/sanji/ /* 漫画の上に出さない */, /^\/english\/scorepass\/print/, /^\/english\/debate/, /^\/karuta/, /^\/mine/, /^\/score/, /^\/admin/, /^\/english\/students/, /^\/word-monsters\/eater/, /^\/word-monsters\/stuck/, /^\/word-duel\/(quest|first)/ /* 上の帯が同じ点を出している(2026-12-22) */, /^\/word-monsters\/koe/ /* 物語の上に 点の札を出さない。見積もりは 無線日誌に出る(2026-12-24) */];
const GREET = 'toeic:meter:greet:v1';
const day = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

type Note = { total: number; delta: number; label: string };

export default function ScoreToast() {
    const path = usePathname() || '';
    const [note, setNote] = useState<Note | null>(null);
    const sig = useRef('');
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const quiet = QUIET.some(r => r.test(path));

    useEffect(() => {
        if (typeof window === 'undefined' || !/toniolab\.com$|localhost$|127\.0\.0\.1$/.test(location.hostname)) return;
        const show = (n: Note) => { setNote(n); if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setNote(null), 4200); };
        const check = (first: boolean) => {
            const s = signature();
            if (!first && s === sig.current) return;
            sig.current = s;
            const m = measure();
            if (!first || m.words + m.exam > 0) syncLater(m);   // 予想を本物にするための記録 (名前なし)
            if (m.thin) return;
            const r = record(m);
            if (quiet) return;
            if (r.delta !== 0) { show({ total: m.total, delta: r.delta, label: r.delta > 0 ? '予想が上がった' : '予想が下がった' }); return; }
            if (first) {
                try { if (localStorage.getItem(GREET) === day()) return; localStorage.setItem(GREET, day()); } catch { return; }
                const d = r.yesterday === undefined ? r.sinceFirst : m.total - r.yesterday;
                show({ total: m.total, delta: d, label: r.yesterday === undefined ? 'いまの予想' : 'きのうから' });
            }
        };
        const t0 = setTimeout(() => check(true), 1500);
        const iv = setInterval(() => check(false), 3000);
        const onStorage = () => check(false);
        window.addEventListener('storage', onStorage);
        return () => { clearTimeout(t0); clearInterval(iv); window.removeEventListener('storage', onStorage); if (timer.current) clearTimeout(timer.current); };
    }, [quiet]);

    if (!note || quiet) return null;
    const up = note.delta > 0, sign = note.delta > 0 ? '+' : note.delta < 0 ? '−' : '±';
    return (
        <a href="/score" data-score-toast onClick={() => setNote(null)}
            style={{ position: 'fixed', left: '50%', top: 'calc(env(safe-area-inset-top, 0px) + 10px)', transform: 'translateX(-50%)', zIndex: 2147483000, display: 'flex', alignItems: 'center', gap: 10, padding: '8px 14px 8px 12px', borderRadius: 999, background: 'rgba(16,13,8,.94)', border: '1px solid #D4AF37', boxShadow: '0 8px 24px rgba(0,0,0,.35)', color: '#FFF8E2', textDecoration: 'none', fontFamily: '"Zen Kaku Gothic New", "Noto Sans JP", sans-serif', whiteSpace: 'nowrap', maxWidth: 'calc(100vw - 16px)', boxSizing: 'border-box', animation: 'scoreToastIn .35s cubic-bezier(.2,.9,.3,1.2)' }}>
            <style>{'@keyframes scoreToastIn{from{opacity:0;transform:translate(-50%,-14px)}to{opacity:1;transform:translate(-50%,0)}}'}</style>
            <span style={{ fontSize: 9, letterSpacing: 2.5, color: '#C9BB94' }}>TOEIC 予想<span style={{ letterSpacing: 0, marginLeft: 3, fontSize: 8.5, color: '#9C9072' }}>試作</span></span>
            <span style={{ fontFamily: 'Georgia, serif', fontSize: 22, fontWeight: 900, color: '#F6C85F', lineHeight: 1 }}>{note.total}</span>
            <span style={{ fontSize: 11, color: '#C9BB94' }}>{note.label}</span>
            <span style={{ fontFamily: 'Georgia, serif', fontSize: 15, fontWeight: 900, color: up ? '#4ADE80' : note.delta < 0 ? '#F87171' : '#C9BB94' }}>{sign}{Math.abs(note.delta)}</span>
        </a>
    );
}
