/**
 * 場所を移るときの幕(2026-12-22)。前は 次の地図の絵が届くまで、緑一色の上にコインだけが浮いていた。
 * 主人公を中心に円が閉じる → 閉じている間に 次の絵を読み込む → 新しい立ち位置から円が開く。上下の札はそのまま残る。
 */
const DARK = '#0B0907', still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 絵を先に読む。遅い回線でも cap ミリ秒で先へ進む(残りは地図の側が ふわっと出す) */
export const loaded = new Set<string>();
export const preload = (src: string, cap = 5000) => new Promise<void>(ok => {
    if (!src) { ok(); return; }
    const im = new Image(), t = window.setTimeout(ok, cap), end = () => { window.clearTimeout(t); ok(); };
    im.src = src; im.decode().then(() => { loaded.add(src); end(); }, end);
});

let busy = false;
export async function warp(host: HTMLElement | null, src: string, /** 閉じきった時。場所の名前をここで出す(遅い回線で 真っ黒のまま待たせない) */ shut: () => void, run: () => void) {
    if (!host || busy) { shut(); run(); return; }
    busy = true; document.documentElement.dataset.warping = '1';   // 舞う葉も いっしょに隠す
    const veil = document.createElement('div'), hole = document.createElement('div');
    veil.dataset.warp = ''; veil.style.cssText = 'position:absolute;inset:0;z-index:50;overflow:hidden';   // 閉じている間の押しまちがいも ここで受ける
    hole.style.cssText = `position:absolute;translate:-50% -50%;border-radius:50%;box-shadow:0 0 0 200vmax ${DARK}`;
    veil.appendChild(hole); host.appendChild(veil);
    let far = 0;
    const aim = () => {
        const h = host.getBoundingClientRect(), r = host.querySelector('[data-walker]')?.getBoundingClientRect();
        const x = r ? r.left + r.width / 2 - h.left : h.width / 2, y = r ? r.top + r.height * .6 - h.top : h.height / 2;
        hole.style.left = `${x}px`; hole.style.top = `${y}px`; far = 2 * Math.hypot(Math.max(x, h.width - x), Math.max(y, h.height - y)) + 8;
    };
    const size = (a: number, b: number, ms: number, easing: string) => hole.animate([{ width: `${a}px`, height: `${a}px` }, { width: `${b}px`, height: `${b}px` }], { duration: still() ? 1 : ms, easing, fill: 'forwards' }).finished.catch(() => { /* 画面が先に変わった */ });
    try {
        const got = preload(src); aim(); await size(far, 0, 340, 'cubic-bezier(.5,0,.5,1)');
        shut(); await got; run();
        await new Promise(r => window.setTimeout(r, 120));   // 新しい地図が立ち、主人公が置かれるのを待つ
        delete document.documentElement.dataset.warping; aim(); await size(0, far, 520, 'cubic-bezier(.4,0,.3,1)');
    } finally { delete document.documentElement.dataset.warping; veil.remove(); busy = false; }
}
