/**
 * 最初の頁の曲(2026-12-23)。DuelGame の setBgm と同じ動きの、小さい版。
 * あちらは 50万字のカード対戦の部品で、曲を鳴らすためだけに全部を読ませると 最初の画面が遅くなる。
 */
let el: HTMLAudioElement | null = null, name: string | null = null;
const timers = new WeakMap<HTMLAudioElement, number>();
const vol = (n: string) => n.startsWith('battle') ? .34 : n === 'victory' ? .5 : .42;
function fade(a: HTMLAudioElement, to: number, ms: number, then?: () => void) {
    window.clearInterval(timers.get(a)); const from = a.volume, t0 = performance.now();
    const id = window.setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); a.volume = Math.max(0, Math.min(1, from + (to - from) * k)); if (k >= 1) { window.clearInterval(id); then?.(); } }, 40);
    timers.set(a, id);
}
/** 声が鳴っている間だけ 曲を下げる */
export function duck(on: boolean) { if (el && name) fade(el, vol(name) * (on ? .42 : 1), on ? 160 : 500); }
/** 曲を替える。前の曲は 0.6秒で消えていく。null で止める */
export function setTune(n: string | null) {
    if (n === name) { if (n && el?.paused && !document.hidden) el.play().catch(() => { /* まだ操作が無い */ }); return; }
    const old = el; if (old) fade(old, 0, 600, () => old.pause()); el = null; name = null; if (!n) return;
    const a = new Audio(`/duel/bgm/${n}.mp3?v=3`); a.loop = n !== 'victory'; a.volume = 0; el = a; name = n;
    a.play().then(() => { if (el === a) fade(a, vol(n), 700); else a.pause(); }).catch(() => { if (el === a) { el = null; name = null; } });   // 操作の前は鳴らせない。次に押した時にもう一度
}
