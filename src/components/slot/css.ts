/**
 * 台の見た目(CSS)。Tailwind には頼らない。大きさは全部 --u(筐体の幅 / 390)の倍数なので、どの幅でも同じ形になる。
 * 光とネオンは絵にせず、ここで描く(動かすため)。動かすのは transform と opacity だけ(60fps を保つため)。
 */
const u = (n: number) => `calc(var(--u) * ${n})`;
const GOLD = 'linear-gradient(180deg,#fff8d0 0%,#ffe066 30%,#ffb300 52%,#fff0a0 64%,#c97a00 100%)';
const CHROME = 'linear-gradient(180deg,#f4f4fb 0%,#8b8b99 22%,#fdfdff 45%,#6c6c7a 62%,#d9d9e6 82%,#55555f 100%)';
const RAINBOW = 'linear-gradient(90deg,#ff3b3b,#ff9d00,#ffe600,#2fd45a,#22c8ff,#6a5cff,#ff5ad1,#ff3b3b)';

export const SLOT_CSS = `
@property --sxa { syntax: '<angle>'; inherits: false; initial-value: 0deg; }
.sx { --u: 1px; --tc: #ffcc33; position: relative; width: 100%; aspect-ratio: 390 / 780; overflow: hidden; border-radius: ${u(18)}; color: #fff; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; touch-action: manipulation; contain: layout paint; isolation: isolate;
  background: linear-gradient(180deg,#2b2236 0%,#17111f 26%,#0c0911 100%); font-family: "Arial Black","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP","Meiryo",sans-serif; font-weight: 900; }
.sx.mini { aspect-ratio: 390 / 150; border-radius: ${u(12)}; }
.sx *, .sx *::before, .sx *::after { box-sizing: border-box; }
.sx img { display: block; max-width: none; pointer-events: none; -webkit-user-drag: none; }
.sx-body { position: absolute; inset: 0; will-change: transform; }

/* ── 上のパネル(ロゴ) ── */
.sx-top { position: absolute; left: 0; right: 0; top: 0; height: ${u(78)}; background-size: cover; background-position: center 35%; }
.sx-top::after { content: ''; position: absolute; inset: 0; background: radial-gradient(120% 90% at 50% 0%,rgba(20,8,40,.05),rgba(14,8,24,.62) 70%),linear-gradient(180deg,transparent 55%,#17111f); }
.sx-logo { position: absolute; left: 0; right: 0; top: ${u(7)}; text-align: center; z-index: 1; filter: drop-shadow(0 ${u(2)} 0 #3b1500) drop-shadow(0 ${u(3)} ${u(5)} rgba(0,0,0,.8)); }
.sx-logo b { display: block; font-size: ${u(36)}; line-height: 1.05; font-style: italic; letter-spacing: .01em; background: ${GOLD}; -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-text-stroke: ${u(.6)} #fff6c8; transform: skewX(-4deg); }
.sx-logo i { display: block; margin-top: ${u(1)}; font-size: ${u(9.5)}; font-style: normal; letter-spacing: .34em; color: #fff; text-shadow: 0 0 ${u(6)} #ff5ad1, 0 0 ${u(2)} #ff5ad1; }
.sx-bulbs { position: absolute; left: ${u(10)}; right: ${u(10)}; top: ${u(62)}; height: ${u(6)}; display: flex; justify-content: space-between; z-index: 1; }
.sx-bulbs s { width: ${u(5)}; height: ${u(5)}; border-radius: 50%; background: #fff3c0; box-shadow: 0 0 ${u(5)} ${u(1)} var(--tc); opacity: .28; animation: sx-chase 1.6s linear infinite; }
.sx[data-heat="0"] .sx-bulbs s { animation-duration: 2.8s; }
.sx[data-heat="3"] .sx-bulbs s, .sx[data-heat="4"] .sx-bulbs s { animation-duration: .7s; }
.sx[data-heat="5"] .sx-bulbs s, .sx[data-heat="6"] .sx-bulbs s { animation-duration: .36s; }
@keyframes sx-chase { 0%, 60%, 100% { opacity: .22; } 20% { opacity: 1; } }

/* ── 液晶 ── */
.sx-lcdw { position: absolute; left: ${u(8)}; top: ${u(70)}; width: ${u(374)}; height: ${u(232)}; padding: ${u(5)}; border-radius: ${u(12)}; background: ${CHROME}; box-shadow: 0 ${u(3)} ${u(8)} rgba(0,0,0,.7), inset 0 0 0 ${u(1)} rgba(0,0,0,.5); }
.sx-lcd { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: ${u(8)}; background: #05040a; box-shadow: inset 0 0 0 ${u(1.5)} #000; }
.sx-bg { position: absolute; inset: -4%; width: 108%; height: 108%; object-fit: cover; opacity: 0; transition: opacity .5s linear; animation: sx-drift 22s ease-in-out infinite alternate; will-change: transform; }
@keyframes sx-drift { from { transform: translate3d(-1.5%,0,0) scale(1.02); } to { transform: translate3d(1.5%,-1%,0) scale(1.06); } }
.sx-lcd[data-bg="day"] .sx-bg[data-s="day"], .sx-lcd[data-bg="dusk"] .sx-bg[data-s="dusk"], .sx-lcd[data-bg="night"] .sx-bg[data-s="night"], .sx-lcd[data-bg="battle"] .sx-bg[data-s="battle"], .sx-lcd[data-bg="zone"] .sx-bg[data-s="zone"] { opacity: 1; }
.sx-dim { position: absolute; inset: 0; background: #000; opacity: 0; transition: opacity .25s linear; }
.sx-lcd.dim .sx-dim { opacity: .62; }
.sx-vig { position: absolute; inset: 0; box-shadow: inset 0 0 ${u(34)} rgba(0,0,0,.6); border-radius: inherit; pointer-events: none; }
.sx-glow { position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 0 ${u(26)} ${u(4)} var(--tc); opacity: 0; pointer-events: none; }
.sx-glow.on { animation: sx-pulse .42s ease-in-out infinite alternate; }
@keyframes sx-pulse { from { opacity: .25; } to { opacity: 1; } }
.sx-crack { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.sx-crack g { opacity: 0; }
.sx-lcd[data-crack="1"] .sx-crack .c1, .sx-lcd[data-crack="2"] .sx-crack .c1, .sx-lcd[data-crack="2"] .sx-crack .c2, .sx-lcd[data-crack="3"] .sx-crack g { opacity: 1; }
.sx-pal { position: absolute; left: 4%; bottom: -3%; height: 62%; transform-origin: 50% 100%; will-change: transform; filter: drop-shadow(0 ${u(4)} ${u(4)} rgba(0,0,0,.55)); }
.sx-pal img { height: 100%; width: auto; animation: sx-bob 2.6s ease-in-out infinite; transform-origin: 50% 100%; }
@keyframes sx-bob { 0%, 100% { transform: translateY(0) scale(1,1); } 50% { transform: translateY(-3%) scale(.985,1.02); } }
.sx-riv { position: absolute; right: 2%; bottom: -8%; height: 96%; opacity: 0; will-change: transform, opacity; filter: drop-shadow(0 ${u(4)} ${u(6)} rgba(0,0,0,.7)); }
.sx-riv img { height: 100%; width: auto; }
.sx-hit { position: absolute; left: 50%; top: 52%; width: ${u(150)}; height: ${u(150)}; margin: ${u(-75)} 0 0 ${u(-75)}; border-radius: 50%; opacity: 0; pointer-events: none;
  background: radial-gradient(circle,#fff 0%,#fff8c0 18%,rgba(255,180,40,.85) 34%,rgba(255,80,20,.35) 55%,transparent 70%); will-change: transform, opacity; }

/* 液晶の上の札と計器 */
.sx-mode { position: absolute; left: ${u(8)}; top: ${u(8)}; padding: ${u(3)} ${u(9)} ${u(2)}; border-radius: ${u(5)}; font-size: ${u(10.5)}; letter-spacing: .12em; background: rgba(8,6,14,.72); border: ${u(1)} solid rgba(255,255,255,.35); }
.sx[data-mode="CZ"] .sx-mode { background: linear-gradient(90deg,#3d1bd1,#22a2ff); border-color: #bfe4ff; }
.sx[data-mode="BONUS"] .sx-mode { background: linear-gradient(90deg,#c21a1a,#ff8a00); border-color: #ffe9a8; }
.sx[data-mode="RUSH"] .sx-mode, .sx[data-mode="FEVER"] .sx-mode { background: ${RAINBOW}; background-size: 300% 100%; animation: sx-slide 2s linear infinite; border-color: #fff; text-shadow: 0 ${u(1)} ${u(2)} rgba(0,0,0,.9); }
@keyframes sx-slide { to { background-position: 300% 0; } }
.sx-cz { position: absolute; right: ${u(8)}; top: ${u(7)}; font-size: ${u(11)}; text-align: right; text-shadow: 0 ${u(1)} ${u(3)} #000; display: none; }
.sx-cz b { font-size: ${u(24)}; color: #7fd6ff; margin: 0 ${u(3)}; }
.sx[data-mode="CZ"] .sx-cz { display: block; }
.sx-rush { position: absolute; left: 0; right: 0; top: ${u(6)}; text-align: center; display: none; pointer-events: none; }
.sx[data-mode="RUSH"] .sx-rush, .sx[data-mode="FEVER"] .sx-rush { display: block; }
.sx-rush .n { display: inline-block; font-size: ${u(46)}; line-height: 1.15; padding: .08em .2em .04em .1em; margin: -.06em -.08em 0 -.04em; font-style: italic; background: ${GOLD}; -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 ${u(2)} 0 #3b1500) drop-shadow(0 0 ${u(6)} rgba(255,170,0,.9)); will-change: transform; }
.sx-rush .l { font-size: ${u(11)}; margin: 0 ${u(4)}; text-shadow: 0 ${u(1)} ${u(3)} #000; }
.sx-rush .c { position: absolute; right: ${u(8)}; top: ${u(2)}; font-size: ${u(10)}; letter-spacing: .1em; text-align: right; text-shadow: 0 ${u(1)} ${u(3)} #000; }
.sx-rush .c b { display: block; font-size: ${u(22)}; line-height: 1; color: #ff8be0; }
.sx-orbs { position: absolute; left: 50%; bottom: ${u(7)}; transform: translateX(-50%); display: flex; gap: ${u(5)}; align-items: center; padding: ${u(3)} ${u(8)}; border-radius: ${u(10)}; background: rgba(6,4,12,.6); border: ${u(1)} solid rgba(255,255,255,.22); }
.sx-orb { width: ${u(13)}; height: ${u(13)}; border-radius: 50%; background: radial-gradient(circle at 35% 30%,#fff,#d8d8de 45%,#8a8a94); box-shadow: 0 0 ${u(3)} rgba(255,255,255,.4); will-change: transform; }
.sx-orb.ghost { opacity: .22; width: ${u(8)}; height: ${u(8)}; }
.sx-orb[data-t="2"] { background: radial-gradient(circle at 35% 30%,#fff,#3b9dff 45%,#0a3d99); box-shadow: 0 0 ${u(7)} #3b9dff; }
.sx-orb[data-t="3"] { background: radial-gradient(circle at 35% 30%,#fff,#2fd45a 45%,#0a6b25); box-shadow: 0 0 ${u(7)} #2fd45a; }
.sx-orb[data-t="4"] { background: radial-gradient(circle at 35% 30%,#fff,#ff3b3b 45%,#8a0a0a); box-shadow: 0 0 ${u(9)} #ff3b3b; }
.sx-orb[data-t="5"] { background: radial-gradient(circle at 35% 30%,#fff,#ffcc33 45%,#a86a00); box-shadow: 0 0 ${u(11)} #ffcc33; }
.sx-orb[data-t="6"] { background: conic-gradient(#ff3b3b,#ffe600,#2fd45a,#22c8ff,#6a5cff,#ff5ad1,#ff3b3b); box-shadow: 0 0 ${u(12)} #fff; animation: sx-spin 1s linear infinite; }
@keyframes sx-spin { to { transform: rotate(360deg); } }

/* カットイン */
/* 結果の札や英語の札が出ているあいだは、下の「まだ終わらせるな」を消す(文字が重なって見えるため) */
.sx-lcd:has(.sx-res.on) .sx-after, .sx-lcd:has(.sx-study.on) .sx-after { opacity: 0 !important; animation: none !important; }
.sx-mov { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity .18s linear; pointer-events: none; }
.sx-mov.on { opacity: 1; }
.sx.mini .sx-mov { display: none; }
.sx-lcd.film .sx-card { opacity: 0 !important; transition: opacity .15s linear; }
.sx-shelf { position: absolute; left: 0; right: 0; top: 17%; height: 70%; display: flex; justify-content: center; gap: ${u(9)}; pointer-events: none; }
.sx-sh { position: relative; height: 100%; aspect-ratio: 2 / 3; border-radius: ${u(7)}; opacity: 0; transform: translate3d(0,26%,0) scale(.72); transition: opacity .14s linear, transform .24s cubic-bezier(.2,1.5,.4,1); background: #14101f center / cover no-repeat; overflow: hidden; box-shadow: 0 0 0 ${u(2.5)} var(--rc,#fff), 0 0 0 ${u(4)} rgba(20,10,0,.75), 0 ${u(5)} ${u(12)} rgba(0,0,0,.65); will-change: transform, opacity; }
.sx-sh.on { opacity: 1; transform: none; }
.sx-sh.mon { background-color: #fffdf7; background-size: 92% auto; background-position: center 30%; background-image: none; }
.sx-sh b { position: absolute; left: 0; right: 0; bottom: 0; padding: ${u(14)} ${u(3)} ${u(5)}; text-align: center; font-size: ${u(14)}; line-height: 1.15; font-weight: 800; color: #fff; background: linear-gradient(180deg,rgba(8,5,14,0),rgba(8,5,14,.88) 45%,rgba(8,5,14,.96)); font-family: "Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP","Meiryo",sans-serif; overflow-wrap: anywhere; }
.sx-sh span { display: none; position: absolute; left: 0; right: 0; top: 0; padding: ${u(4)} ${u(3)}; text-align: center; font-size: ${u(11)}; line-height: 1.25; font-weight: 800; color: #1c1917; background: rgba(255,253,247,.94); font-family: "Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP","Meiryo",sans-serif; }
.sx-sh b:empty { display: none; }
.sx-sh.mon { background-size: 96% auto; background-position: center 50%; }
.sx-shelf.hit .sx-sh { animation: sx-shhit .5s ease-in-out infinite alternate; }
.sx-shelf.hit .sx-sh span:not(:empty) { display: block; }
@keyframes sx-shhit { from { box-shadow: 0 0 0 ${u(2.5)} var(--rc,#fff), 0 0 ${u(6)} ${u(2)} var(--rc,#fff), 0 ${u(5)} ${u(12)} rgba(0,0,0,.65); transform: scale(1); } to { box-shadow: 0 0 0 ${u(3.5)} #fff, 0 0 ${u(18)} ${u(6)} var(--rc,#fff), 0 ${u(5)} ${u(12)} rgba(0,0,0,.65); transform: scale(1.045); } }
.sx-lcd.scene .sx-shelf, .sx[data-mode="RUSH"] .sx-shelf, .sx[data-mode="FEVER"] .sx-shelf, .sx.mini .sx-shelf { display: none; }
.sx-study { position: absolute; left: 3%; right: 3%; top: 5%; bottom: 5%; display: flex; gap: ${u(10)}; padding: ${u(9)}; border-radius: ${u(12)}; background: radial-gradient(120% 90% at 80% 0%,rgba(120,70,220,.35),rgba(0,0,0,0) 60%),linear-gradient(160deg,#1e1438,#080512); box-shadow: 0 0 0 ${u(1.5)} #ffd76a, 0 0 0 ${u(3.5)} #6b4300, 0 ${u(8)} ${u(22)} rgba(0,0,0,.75), inset 0 0 ${u(26)} rgba(255,200,80,.16); opacity: 0; transform: translate3d(0,16%,0) scale(.93); transition: opacity .2s linear, transform .34s cubic-bezier(.2,1.35,.4,1); pointer-events: none; z-index: 2; font-family: "Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP","Meiryo",sans-serif; font-style: normal; will-change: transform, opacity; }
.sx-study.on { opacity: 1; transform: none; pointer-events: auto; }
.sx-study .art { position: relative; flex: none; height: 100%; aspect-ratio: 2 / 3; border-radius: ${u(8)}; background: #14101f center / cover no-repeat; box-shadow: 0 0 0 ${u(2)} #ffd76a, 0 0 0 ${u(3.2)} #5a3800, 0 ${u(4)} ${u(10)} #000; overflow: hidden; }
.sx-study .art::after { content: ''; position: absolute; top: -20%; bottom: -20%; left: -60%; width: 45%; background: linear-gradient(100deg,rgba(255,255,255,0),rgba(255,255,255,.55),rgba(255,255,255,0)); transform: skewX(-18deg); animation: sx-shine 2.8s ease-in-out infinite; }
@keyframes sx-shine { 0%, 55% { left: -60%; } 100% { left: 130%; } }
.sx-study .tx { position: relative; flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding-bottom: ${u(44)}; }
.sx-study .tx small { font-size: ${u(9)}; letter-spacing: .32em; color: #ffd76a; font-weight: 800; margin-bottom: ${u(5)}; }
.sx-study .tx b { font-size: ${u(31)}; line-height: 1.1; font-weight: 900; color: #fff; letter-spacing: .01em; text-shadow: 0 ${u(2)} 0 #3b1c00, 0 0 ${u(14)} rgba(255,205,100,.75); overflow-wrap: anywhere; }
.sx-study .tx b.s1 { font-size: ${u(25)}; } .sx-study .tx b.s2 { font-size: ${u(20)}; } .sx-study .tx b.s3 { font-size: ${u(15)}; line-height: 1.2; } .sx-study .tx b.s4 { font-size: ${u(11.5)}; line-height: 1.22; }
.sx-study.noart .tx b { font-size: ${u(38)}; } .sx-study.noart .tx b.s1 { font-size: ${u(31)}; } .sx-study.noart .tx b.s2 { font-size: ${u(25)}; } .sx-study.noart .tx b.s3 { font-size: ${u(18)}; } .sx-study.noart .tx b.s4 { font-size: ${u(13.5)}; }
.sx-study .tx i { font-style: normal; margin-top: ${u(8)}; min-height: ${u(24)}; font-size: ${u(17)}; line-height: 1.3; font-weight: 800; color: rgba(255,233,168,.38); }
.sx-study.fl .tx i { color: #ffe9a8; animation: sx-ans .3s cubic-bezier(.2,1.5,.4,1) both; text-shadow: 0 0 ${u(10)} rgba(255,190,70,.7); }
.sx-call { position: absolute; left: 50%; bottom: ${u(3)}; z-index: 4; display: flex; align-items: baseline; gap: ${u(8)}; padding: ${u(4)} ${u(16)}; border-radius: ${u(18)}; white-space: nowrap; pointer-events: none; background: linear-gradient(180deg,#3a2506,#0c0702); box-shadow: 0 0 0 ${u(1.5)} #ffd76a, 0 ${u(4)} ${u(12)} rgba(0,0,0,.8), 0 0 ${u(16)} rgba(255,200,80,.45); font-family: "Arial Black","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif; animation: sx-callin 1.9s cubic-bezier(.2,1.4,.4,1) both; }
.sx-call b { font-size: ${u(15)}; font-weight: 900; letter-spacing: .08em; color: #ffe9a8; text-shadow: 0 ${u(1)} 0 #3b1c00; }
.sx-call i { font-style: normal; font-size: ${u(14)}; font-weight: 900; color: #7cffb0; text-shadow: 0 0 ${u(8)} rgba(60,255,150,.7); }
.sx-call.hot { box-shadow: 0 0 0 ${u(2)} #fff3b0, 0 0 ${u(22)} #ffb300, 0 ${u(4)} ${u(12)} rgba(0,0,0,.8); } .sx-call.hot b { color: #fff; font-size: ${u(18)}; }
@keyframes sx-callin { 0% { opacity: 0; transform: translate(-50%,60%) scale(.5); } 10% { opacity: 1; transform: translate(-50%,0) scale(1.14); } 18% { transform: translate(-50%,0) scale(1); } 84% { opacity: 1; transform: translate(-50%,0) scale(1); } 100% { opacity: 0; transform: translate(-50%,-40%) scale(.96); } }
.sx-call em { font-style: normal; font-size: ${u(17)}; font-weight: 900; color: #ffcc33; text-shadow: 0 0 ${u(8)} rgba(255,190,40,.9), 0 ${u(1)} 0 #3b1c00; margin-right: ${u(-2)}; }
.sx-call.c2 { box-shadow: 0 0 0 ${u(2)} #ffd86b, 0 0 ${u(18)} #ff9d00, 0 ${u(4)} ${u(12)} rgba(0,0,0,.8); } .sx-call.c2 em { font-size: ${u(20)}; color: #ffe27a; }
.sx-call.c3 { box-shadow: 0 0 0 ${u(2)} #fff, 0 0 ${u(26)} #ff5ad1, 0 0 ${u(40)} #5ad1ff, 0 ${u(4)} ${u(12)} rgba(0,0,0,.8); } .sx-call.c3 em { font-size: ${u(23)}; color: #fff; text-shadow: 0 0 ${u(10)} #ff5ad1, 0 0 ${u(18)} #5ad1ff; }
.sx.mini .sx-call { display: none; }
@keyframes sx-ans { from { transform: scale(1.9); opacity: 0; } to { transform: none; opacity: 1; } }
.sx-study .bt { position: absolute; left: 0; right: 0; bottom: 0; display: flex; gap: ${u(6)}; }
.sx-study .bt button { flex: 1; height: ${u(36)}; border-radius: ${u(18)}; border: 0; padding: 0; cursor: pointer; font: inherit; font-size: ${u(13.5)}; font-weight: 900; color: #3b1c00; background: linear-gradient(180deg,#fff3b0,#ffc93a 45%,#f09a00); box-shadow: 0 ${u(3)} 0 #7a4a00, 0 ${u(5)} ${u(8)} rgba(0,0,0,.5), inset 0 ${u(1)} 0 rgba(255,255,255,.8); }
.sx-study .bt button:active { transform: translateY(${u(2)}); box-shadow: 0 ${u(1)} 0 #7a4a00; }
.sx-study .bt button.ng { color: #e7e5e4; background: linear-gradient(180deg,#4a4458,#262133); box-shadow: 0 ${u(3)} 0 #0e0b16, 0 ${u(5)} ${u(8)} rgba(0,0,0,.5), inset 0 ${u(1)} 0 rgba(255,255,255,.18); }
.sx.mini .sx-study { display: none; }
.sx-cut { position: absolute; left: -6%; right: -6%; top: 14%; height: 72%; transform: translate3d(-115%,0,0) skewX(-12deg); will-change: transform; overflow: hidden; pointer-events: none;
  background: linear-gradient(180deg,rgba(255,255,255,.95) 0,var(--tc) 9%,color-mix(in srgb,var(--tc) 55%,#000) 50%,var(--tc) 91%,rgba(255,255,255,.95) 100%); box-shadow: 0 0 ${u(18)} var(--tc); }
.sx-cut.rb { background: ${RAINBOW}; background-size: 220% 100%; animation: sx-slide 1s linear infinite; }
.sx-cut::before { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(90deg,rgba(255,255,255,.0) 0 ${u(14)},rgba(255,255,255,.22) ${u(14)} ${u(16)}); animation: sx-speed .25s linear infinite; }
@keyframes sx-speed { to { transform: translate3d(${u(-64)},0,0); } }
.sx-cut img { position: absolute; right: 7%; top: -3%; height: 250%; width: auto; transform: skewX(12deg); filter: drop-shadow(${u(-5)} 0 0 rgba(0,0,0,.45)); will-change: transform; }

/* 大きな文字 */
.sx-word { position: absolute; left: 0; right: 0; top: 50%; text-align: center; font-size: ${u(40)}; line-height: 1.1; font-style: italic; white-space: nowrap; opacity: 0; pointer-events: none; will-change: transform, opacity; transform: translateY(-50%);
  background: ${GOLD}; -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 ${u(2.5)} 0 #3b1500) drop-shadow(0 0 ${u(10)} rgba(255,170,0,.95)); }
.sx-word.s { font-size: ${u(30)}; }
.sx-word.blue { background: linear-gradient(180deg,#fff,#9fe2ff 35%,#2a8cff 60%,#d6f3ff 75%,#1b46c9); -webkit-background-clip: text; background-clip: text; filter: drop-shadow(0 ${u(2.5)} 0 #071a5c) drop-shadow(0 0 ${u(10)} rgba(60,150,255,.95)); }
.sx-word.rb { background: ${RAINBOW}; background-size: 200% 100%; -webkit-background-clip: text; background-clip: text; animation: sx-slide 1.2s linear infinite; filter: drop-shadow(0 ${u(2.5)} 0 #fff) drop-shadow(0 0 ${u(10)} rgba(255,255,255,.9)); }
.sx-adds { position: absolute; inset: 0; pointer-events: none; }
.sx-add { position: absolute; left: 0; right: 0; top: 44%; text-align: center; font-size: ${u(44)}; font-style: italic; line-height: 1; will-change: transform, opacity; color: var(--tc); text-shadow: 0 ${u(2)} 0 #2a0d00, 0 0 ${u(10)} var(--tc), 0 0 ${u(3)} #fff; }

/* RUSH で流れる札 */
.sx-card { position: absolute; left: 7%; right: 7%; top: 31%; height: 43%; display: none; flex-direction: column; align-items: center; justify-content: center; gap: ${u(4)}; border-radius: ${u(10)}; background: linear-gradient(180deg,rgba(255,255,255,.97),rgba(246,240,225,.97)); border: ${u(2)} solid #ffcc33; box-shadow: 0 ${u(4)} ${u(12)} rgba(0,0,0,.6), 0 0 ${u(12)} rgba(255,200,60,.7); color: #1c1917; will-change: transform, opacity; font-family: "Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP","Meiryo",sans-serif; }
.sx[data-mode="RUSH"] .sx-card.has, .sx[data-mode="FEVER"] .sx-card.has { display: flex; }
.sx-card b { font-size: ${u(22)}; line-height: 1.15; padding: 0 ${u(10)}; text-align: center; font-weight: 800; }
.sx-card span { font-size: ${u(12)}; color: #57534e; font-weight: 700; padding: 0 ${u(10)}; text-align: center; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.sx-card { overflow: hidden; } .sx-card b { overflow-wrap: anywhere; max-height: 100%; }

/* ボタン演出 */
.sx-btnp { position: absolute; left: 50%; top: 50%; width: ${u(120)}; height: ${u(120)}; margin: ${u(-60)} 0 0 ${u(-60)}; border-radius: 50%; display: none; align-items: center; justify-content: center; flex-direction: column; --p: 0;
  background: radial-gradient(circle at 40% 30%,#fff 0,#ff8f8f 16%,#e01212 55%,#7a0000 100%); box-shadow: 0 0 0 ${u(5)} #2a0606, 0 0 0 ${u(8)} #ffcc33, 0 0 ${u(26)} ${u(6)} rgba(255,60,60,.9); animation: sx-btn .38s ease-in-out infinite alternate; }
.sx-btnp.on { display: flex; }
.sx-btnp b { font-size: ${u(26)}; line-height: 1; font-style: italic; text-shadow: 0 ${u(2)} 0 #5a0000; }
.sx-btnp i { font-size: ${u(11)}; font-style: normal; margin-top: ${u(3)}; text-shadow: 0 ${u(1)} 0 #5a0000; }
.sx-btnp::after { content: ''; position: absolute; inset: ${u(-13)}; border-radius: 50%; background: conic-gradient(#fff calc(var(--p) * 1%),rgba(255,255,255,.12) 0); -webkit-mask: radial-gradient(circle,transparent 62%,#000 63%,#000 68%,transparent 69%); mask: radial-gradient(circle,transparent 62%,#000 63%,#000 68%,transparent 69%); }
@keyframes sx-btn { from { transform: scale(.94); } to { transform: scale(1.06); } }

/* 役物(液晶の上から落ちてくる台の部品) */
.sx-yaku { position: absolute; left: 50%; top: 0; width: ${u(210)}; height: ${u(96)}; margin-left: ${u(-105)}; transform: translate3d(0,-130%,0); will-change: transform; pointer-events: none; z-index: 3; filter: drop-shadow(0 ${u(6)} ${u(8)} rgba(0,0,0,.8)); }
.sx-yaku .w { position: absolute; top: ${u(14)}; width: ${u(92)}; height: ${u(40)}; background: ${GOLD}; }
.sx-yaku .w.l { left: 0; clip-path: polygon(100% 20%,0 0,18% 34%,6% 40%,26% 62%,16% 68%,100% 100%); }
.sx-yaku .w.r { right: 0; clip-path: polygon(0 20%,100% 0,82% 34%,94% 40%,74% 62%,84% 68%,0 100%); }
.sx-yaku .g { position: absolute; left: 50%; top: 0; width: ${u(84)}; height: ${u(96)}; margin-left: ${u(-42)}; background: ${GOLD}; clip-path: polygon(50% 0,100% 16%,92% 68%,50% 100%,8% 68%,0 16%); }
.sx-yaku .g::after { content: ''; position: absolute; inset: ${u(7)}; background: radial-gradient(circle at 40% 30%,#fff,#ff7a7a 20%,#c40f0f 60%,#5c0000); clip-path: polygon(50% 0,100% 16%,92% 68%,50% 100%,8% 68%,0 16%); }
.sx-yaku em { position: absolute; left: 0; right: 0; top: ${u(22)}; text-align: center; font-size: ${u(36)}; line-height: 1; font-style: normal; color: #fff7d1; text-shadow: 0 ${u(2)} 0 #5c0000, 0 0 ${u(8)} #ffec99; z-index: 1; }
.sx-yaku.lit .g { animation: sx-lit .2s linear infinite alternate; }
@keyframes sx-lit { from { filter: brightness(1); } to { filter: brightness(1.7); } }

/* 集計 */
.sx-res { position: absolute; left: 8%; right: 8%; top: 12%; bottom: 12%; display: none; flex-direction: column; align-items: center; justify-content: center; gap: ${u(5)}; border-radius: ${u(10)}; background: rgba(8,6,14,.86); border: ${u(1)} solid rgba(255,255,255,.3); }
.sx-res.on { display: flex; }
.sx-res h4 { margin: 0; font-size: ${u(15)}; letter-spacing: .2em; color: #d6d3d1; font-weight: 900; }
.sx-res .big { font-size: ${u(50)}; line-height: 1.15; padding: .06em .2em .04em .1em; font-style: italic; background: ${GOLD}; -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 ${u(2)} 0 #3b1500); }
.sx-res .big small { font-size: ${u(13)}; margin-right: ${u(6)}; color: #fff; -webkit-text-fill-color: #e7e5e4; font-style: normal; }
.sx-res p { margin: 0; font-size: ${u(12)}; letter-spacing: .1em; color: #e7e5e4; }
.sx-res p b { font-size: ${u(18)}; color: #ff8be0; margin: 0 ${u(4)}; }
.sx-after { position: absolute; left: 0; right: 0; bottom: ${u(36)}; text-align: center; font-size: ${u(15)}; letter-spacing: .3em; color: #fff3df; text-shadow: 0 ${u(1.5)} 0 #3a0d00, 0 0 ${u(4)} #3a0d00, 0 0 ${u(10)} #ff6a00, 0 0 ${u(18)} #ff6a00; opacity: 0; font-weight: 800; font-family: "Hiragino Mincho ProN","Yu Mincho",serif; }
.sx[data-mode="AFTER"] .sx-after { animation: sx-ember2 1.8s ease-in-out infinite; }
@keyframes sx-ember2 { 0%, 100% { opacity: .6; } 50% { opacity: 1; } }
@keyframes sx-ember { 0%, 100% { opacity: .25; } 50% { opacity: 1; } }

/* ── 計器の帯 ── */
.sx-info { position: absolute; left: ${u(10)}; right: ${u(10)}; top: ${u(305)}; height: ${u(22)}; display: flex; align-items: center; justify-content: space-between; padding: 0 ${u(8)}; border-radius: ${u(5)}; background: #07050b; border: ${u(1)} solid #3a3344; font-size: ${u(9)}; letter-spacing: .08em; color: #a8a29e; font-weight: 700; font-family: "Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP","Meiryo",sans-serif; }
.sx-info b { font-family: "Courier New",monospace; font-size: ${u(14)}; color: #ff5a3c; text-shadow: 0 0 ${u(5)} #ff2a00; margin-left: ${u(5)}; letter-spacing: .06em; }

/* ── リール ── */
.sx-reelw { position: absolute; left: ${u(8)}; top: ${u(330)}; width: ${u(374)}; height: ${u(238)}; padding: ${u(10)} ${u(14)}; border-radius: ${u(12)}; background: ${CHROME}; box-shadow: 0 ${u(3)} ${u(8)} rgba(0,0,0,.7), inset 0 0 0 ${u(1)} rgba(0,0,0,.5); }
.sx-reelw::before { content: ''; position: absolute; inset: ${u(4)}; border-radius: ${u(9)}; background: linear-gradient(180deg,#3b2a05,#8a6a12 30%,#f6d35b 50%,#8a6a12 70%,#3b2a05); }
.sx-win { position: relative; width: 100%; height: 100%; border-radius: ${u(5)}; overflow: hidden; background: #14100c; box-shadow: 0 0 0 ${u(2)} #0a0704; }
.sx-cv { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.sx-shade { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(180deg,rgba(8,5,2,.78) 0,rgba(8,5,2,.22) 13%,rgba(255,255,255,.05) 34%,rgba(255,255,255,.12) 50%,rgba(255,255,255,.05) 66%,rgba(8,5,2,.22) 87%,rgba(8,5,2,.78) 100%); }
.sx-pay { position: absolute; left: 0; right: 0; top: 50%; height: ${u(2)}; margin-top: ${u(-1)}; background: linear-gradient(90deg,rgba(255,60,60,.9),rgba(255,60,60,0) 6%,rgba(255,60,60,0) 94%,rgba(255,60,60,.9)); pointer-events: none; }
.sx-leds { position: absolute; top: ${u(14)}; bottom: ${u(14)}; width: ${u(6)}; display: flex; flex-direction: column; justify-content: space-between; z-index: 1; }
.sx-leds.l { left: ${u(4)}; } .sx-leds.r { right: ${u(4)}; }
.sx-leds s { width: ${u(6)}; height: ${u(6)}; border-radius: 50%; background: #fff; box-shadow: 0 0 ${u(6)} ${u(1.5)} var(--tc); opacity: .18; }
.sx[data-heat="1"] .sx-leds s, .sx[data-heat="2"] .sx-leds s, .sx[data-heat="3"] .sx-leds s, .sx[data-heat="4"] .sx-leds s, .sx[data-heat="5"] .sx-leds s, .sx[data-heat="6"] .sx-leds s { animation: sx-chase .5s linear infinite; }
.sx-rflash { position: absolute; inset: 0; background: var(--tc); opacity: 0; pointer-events: none; mix-blend-mode: screen; will-change: opacity; }

/* ── ランプの段 ── */
.sx-lampw { position: absolute; left: ${u(8)}; right: ${u(8)}; top: ${u(572)}; height: ${u(46)}; display: flex; align-items: center; justify-content: space-between; }
.sx-seg { width: ${u(118)}; height: ${u(34)}; border-radius: ${u(6)}; background: #07050b; border: ${u(1)} solid #3a3344; padding: ${u(2)} ${u(8)}; display: flex; flex-direction: column; justify-content: center; }
.sx-seg span { font-size: ${u(7.5)}; letter-spacing: .14em; color: #a8a29e; font-weight: 700; font-family: "Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP","Meiryo",sans-serif; }
.sx-seg b { font-family: "Courier New",monospace; font-size: ${u(17)}; line-height: 1; color: #ff5a3c; text-shadow: 0 0 ${u(5)} #ff2a00; text-align: right; letter-spacing: .08em; }
.sx-seg.g b { color: #5dff8a; text-shadow: 0 0 ${u(5)} #00d94a; }
.sx-lamp { position: relative; width: ${u(58)}; height: ${u(46)}; clip-path: polygon(50% 0,100% 22%,90% 76%,50% 100%,10% 76%,0 22%); background: ${CHROME}; display: flex; align-items: center; justify-content: center; }
.sx-lamp::before { content: ''; position: absolute; inset: ${u(3)}; clip-path: inherit; background: radial-gradient(circle at 50% 35%,#3a3040,#17121d 70%); }
.sx-lamp::after { content: ''; position: absolute; inset: ${u(3)}; clip-path: inherit; background: radial-gradient(circle at 50% 40%,#fff 0,#fff3a8 22%,#ffb300 60%,#ff6a00 100%); opacity: 0; }
.sx-lamp em { position: relative; z-index: 1; font-style: normal; font-size: ${u(22)}; line-height: 1; color: #4b4057; font-family: "Hiragino Mincho ProN","Yu Mincho",serif; font-weight: 900; }
.sx-lamp.on::after { opacity: 1; animation: sx-lamp .5s ease-in-out infinite alternate; }
.sx-lamp.on em { color: #7a2a00; text-shadow: 0 0 ${u(4)} #fff; }
.sx-lamp.on.rb::after { background: conic-gradient(from var(--sxa),#ff3b3b,#ffe600,#2fd45a,#22c8ff,#6a5cff,#ff5ad1,#ff3b3b); animation: sx-rot 1s linear infinite; opacity: 1; }
.sx-lamp.on.rb em { color: #fff; text-shadow: 0 0 ${u(4)} #000, 0 0 ${u(8)} #fff; }
@keyframes sx-lamp { from { filter: brightness(.9); } to { filter: brightness(1.35); } }
@keyframes sx-rot { to { --sxa: 360deg; } }
.sx-lampglow { position: absolute; left: 50%; top: ${u(595)}; width: ${u(190)}; height: ${u(120)}; margin: ${u(-60)} 0 0 ${u(-95)}; border-radius: 50%; background: radial-gradient(closest-side,rgba(255,200,60,.85),rgba(255,140,0,.3) 55%,transparent); opacity: 0; pointer-events: none; transition: opacity .12s linear; }
.sx-lampglow.on { opacity: 1; }

/* ── 下のパネルとボタン ── */
.sx-deck { position: absolute; left: 0; right: 0; top: ${u(622)}; bottom: 0; background-size: cover; background-position: center 20%; }
.sx-deck::before { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg,#0c0911 0,rgba(12,9,17,.35) 30%,rgba(12,9,17,.25) 70%,rgba(12,9,17,.8)); }
.sx-big { position: absolute; left: 50%; top: ${u(22)}; width: ${u(112)}; height: ${u(112)}; margin-left: ${u(-56)}; border-radius: 50%; border: 0; padding: 0; cursor: pointer; color: #fff; font: inherit; -webkit-tap-highlight-color: transparent;
  background: radial-gradient(circle at 40% 28%,#fff 0,#ffe9a0 12%,#ffb300 42%,#b86a00 78%,#5c3200 100%); box-shadow: 0 0 0 ${u(5)} #1a1206, 0 0 0 ${u(8)} #cfcfda, 0 0 0 ${u(10)} #55555f, 0 ${u(8)} ${u(10)} rgba(0,0,0,.7); will-change: transform; transition: transform .06s ease-out; }
.sx-big:active, .sx-big.dn { transform: translateY(${u(4)}) scale(.97); }
.sx-big b { display: block; font-size: ${u(22)}; line-height: 1; color: #3b1c00; text-shadow: 0 ${u(1)} 0 rgba(255,255,255,.6); font-family: "Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP","Meiryo",sans-serif; font-weight: 900; }
.sx-big.hot { background: radial-gradient(circle at 40% 28%,#fff 0,#ff9f9f 14%,#e01212 52%,#7a0000 100%); animation: sx-btn .3s ease-in-out infinite alternate; box-shadow: 0 0 0 ${u(5)} #2a0606, 0 0 0 ${u(8)} #ffcc33, 0 0 ${u(26)} ${u(6)} rgba(255,60,60,.9); }
.sx-big.hot b { color: #fff; font-style: italic; text-shadow: 0 ${u(2)} 0 #5a0000; font-family: inherit; }
.sx-sub { position: absolute; top: ${u(58)}; width: ${u(58)}; height: ${u(40)}; border-radius: ${u(9)}; border: ${u(1.5)} solid #8b8b99; background: linear-gradient(180deg,#3a3344,#17121d); color: #d6d3d1; font-size: ${u(10.5)}; font-weight: 800; cursor: pointer; padding: 0; font-family: "Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP","Meiryo",sans-serif; box-shadow: 0 ${u(3)} ${u(5)} rgba(0,0,0,.6); }
.sx-sub.l { left: ${u(30)}; } .sx-sub.r { right: ${u(30)}; }
.sx-sub.a { top: ${u(34)}; } .sx-sub.b { top: ${u(82)}; }
.sx-sub.red { border-color: #f87171; color: #fecaca; }
.sx-sub.xl { top: ${u(38)}; width: ${u(70)}; height: ${u(80)}; font-size: ${u(12.5)}; border-width: ${u(2)}; }
.sx-sub.xl.l { left: ${u(22)}; } .sx-sub.xl.r { right: ${u(22)}; }
.sx-sub.xl.red { background: linear-gradient(180deg,#b91c1c,#5f0f0f); color: #fff; box-shadow: 0 ${u(3)} ${u(5)} rgba(0,0,0,.6), 0 0 ${u(10)} rgba(248,113,113,.55); }
.sx-sub:active { transform: translateY(${u(2)}); }
.sx-sub.on { border-color: #ffcc33; color: #ffe9a0; box-shadow: 0 0 ${u(8)} rgba(255,200,60,.7); }
.sx-sub i { display: block; font-style: normal; font-size: ${u(8)}; color: #a8a29e; margin-top: ${u(1)}; }

/* ── 筐体のふちの光 ── */
.sx-edge { position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: 5; box-shadow: inset 0 0 ${u(16)} ${u(3)} var(--tc); opacity: 0; will-change: opacity; }
.sx-edge.on { opacity: .9; }
.sx-edge.pulse { animation: sx-pulse .3s ease-in-out infinite alternate; }
.sx-ring { position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: 5; padding: ${u(5)}; opacity: 0; transition: opacity .3s linear;
  background: conic-gradient(from var(--sxa),#ff3b3b,#ffe600,#2fd45a,#22c8ff,#6a5cff,#ff5ad1,#ff3b3b); -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); }
.sx[data-mode="RUSH"] .sx-ring, .sx[data-mode="FEVER"] .sx-ring { opacity: 1; animation: sx-rot 2.2s linear infinite; }
.sx[data-mode="FEVER"] .sx-ring { animation-duration: .8s; padding: ${u(8)}; }
.sx[data-mode="AFTER"] .sx-edge { --tc: #ff6a00; animation: sx-ember 1.8s ease-in-out infinite; }
.sx[data-mode="CZ"] .sx-edge { --tc: #3b9dff; opacity: .55; }
.sx[data-mode="BONUS"] .sx-edge { --tc: #ffb300; opacity: .8; }
.sx-flash { position: absolute; inset: 0; background: #fff; opacity: 0; pointer-events: none; z-index: 6; will-change: opacity; }
.sx-black { position: absolute; inset: 0; background: #000; opacity: 0; pointer-events: none; z-index: 4; will-change: opacity; }
.sx-fx { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 7; }

/* ── 小さい台(カードの上に重ねる)。リールとランプだけ。液晶の演出は、リールの上に重ねて出す ── */
.sx.mini .sx-top, .sx.mini .sx-info, .sx.mini .sx-deck, .sx.mini .sx-bg, .sx.mini .sx-pal, .sx.mini .sx-orbs, .sx.mini .sx-vig { display: none; }
.sx.mini .sx-reelw { left: ${u(56)}; top: ${u(6)}; width: ${u(278)}; height: ${u(138)}; padding: ${u(7)} ${u(11)}; }
.sx.mini .sx-lcdw { left: ${u(56)}; top: ${u(6)}; width: ${u(278)}; height: ${u(138)}; padding: 0; background: none; box-shadow: none; z-index: 2; pointer-events: none; }
.sx.mini .sx-lcd { background: none; box-shadow: none; }
.sx.mini .sx-lcd.scene { background: rgba(6,4,12,.7); }
.sx.mini .sx-word { font-size: ${u(30)}; } .sx.mini .sx-word.s { font-size: ${u(22)}; }
.sx.mini .sx-mode { left: ${u(4)}; top: ${u(4)}; font-size: ${u(8)}; padding: ${u(2)} ${u(5)}; }
.sx.mini .sx-rush .n { font-size: ${u(26)}; } .sx.mini .sx-rush .c { display: none; }
.sx.mini .sx-card, .sx.mini .sx-res { top: 6%; bottom: 6%; height: auto; }
.sx.mini .sx-res .big { font-size: ${u(30)}; } .sx.mini .sx-res h4 { font-size: ${u(11)}; } .sx.mini .sx-res p { font-size: ${u(10)}; }
.sx.mini .sx-btnp { width: ${u(86)}; height: ${u(86)}; margin: ${u(-43)} 0 0 ${u(-43)}; }
.sx.mini .sx-yaku { transform: translate3d(0,-130%,0) scale(.7); }
.sx.mini .sx-after { bottom: ${u(4)}; font-size: ${u(9)}; }
.sx.mini .sx-lampw { left: ${u(4)}; right: ${u(4)}; top: ${u(6)}; height: ${u(138)}; align-items: stretch; }
.sx.mini .sx-seg { width: ${u(46)}; height: auto; padding: ${u(2)} ${u(3)}; align-items: center; justify-content: center; gap: ${u(4)}; }
.sx.mini .sx-seg b { font-size: ${u(13)}; text-align: center; } .sx.mini .sx-seg span { font-size: ${u(6.5)}; letter-spacing: 0; }
.sx.mini .sx-lamp { position: absolute; left: ${u(2)}; top: ${u(-2)}; width: ${u(34)}; height: ${u(28)}; z-index: 3; }
.sx.mini .sx-lamp em { font-size: ${u(13)}; }
.sx.mini .sx-lampglow { left: ${u(22)}; top: ${u(14)}; width: ${u(110)}; height: ${u(80)}; margin: ${u(-40)} 0 0 ${u(-55)}; }
`;
