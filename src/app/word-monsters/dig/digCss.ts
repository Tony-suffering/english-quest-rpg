/** 叫んで掘れ(Dig.tsx)の見た目 */
export const GOLD = '#F6C85F', serif = '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif', num = '"Arial Black", Arial, sans-serif';
export const CSS = `
.dg { position: fixed; inset: 0; z-index: 200; overflow: hidden; background: #140C08; color: #FFF8E2; font-family: "Hiragino Sans", "Noto Sans JP", sans-serif; user-select: none; -webkit-user-select: none; }
.dg canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; display: block; }
.dg button { font-family: inherit; cursor: pointer; }
.dg-near { position: absolute; inset: 0; pointer-events: none; opacity: 0; box-shadow: inset 0 90px 110px rgba(124,58,237,.85), inset 0 0 70px rgba(76,29,149,.8); }
.dg-top { position: absolute; left: 0; right: 0; top: 0; padding: calc(env(safe-area-inset-top) + 10px) 12px 0; max-width: 620px; margin: 0 auto; pointer-events: none; }
.dg-row { display: flex; gap: 7px; align-items: center; }
.dg-row button { pointer-events: auto; min-height: 46px; padding: 0 12px; border-radius: 14px; border: 1px solid rgba(255,246,200,.35); background: rgba(11,9,7,.72); color: #E8D9A8; font-size: 13px; font-weight: 800; white-space: nowrap; }
.dg-depth { font-family: ${num}; font-size: 33px; line-height: 1; min-width: 92px; text-shadow: 0 3px 0 #1A1206, 0 0 14px #000; }
.dg-depth small { font-size: 16px; margin-left: 2px; }
.dg-gauge { position: relative; flex: 1; height: 24px; border-radius: 12px; border: 2px solid rgba(255,246,200,.6); background: rgba(11,9,7,.75); overflow: hidden; }
.dg-gauge div { position: absolute; inset: 0; transform-origin: 0 50%; transform: scaleX(0); background: linear-gradient(90deg, #C2410C, ${GOLD}); }
.dg-gauge b { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 11.5px; letter-spacing: 2px; text-shadow: 0 1px 3px #000, 0 0 2px #000; }
.dg-gauge.on { animation: dg-glow .3s infinite alternate; }
.dg-target { margin: 9px auto 0; width: fit-content; max-width: 100%; box-sizing: border-box; padding: 7px 20px 9px; border-radius: 16px; background: rgba(14,10,6,.88); border: 2px solid ${GOLD}; text-align: center; animation: dg-pop .35s cubic-bezier(.2,1.6,.4,1) both; }
.dg-target small { display: block; font-size: 11px; font-weight: 800; color: ${GOLD}; }
.dg-target b { display: block; line-height: 1.35; }
.dg-target i { display: block; font-style: normal; font-size: 12px; color: #E8D9A8; margin-top: 2px; }
.dg-bad { margin: 7px auto 0; width: fit-content; padding: 5px 14px; border-radius: 12px; background: rgba(76,29,149,.94); font-size: 14px; font-weight: 800; animation: dg-pop .25s both; }
.dg-bad b { font-family: Georgia, serif; font-size: 17px; }
.dg-charge { position: absolute; inset: 0; pointer-events: none; text-align: center; }
.dg-word { position: absolute; left: 0; right: 0; top: 56%; font-family: ${num}; font-style: italic; font-weight: 900; line-height: 1; letter-spacing: -1px; -webkit-text-stroke: 3px #1A1206; paint-order: stroke fill; animation: dg-slam .22s cubic-bezier(.2,1.4,.4,1) both; z-index: 45; }
.dg-ja { position: absolute; left: 0; right: 0; top: 69%; font-size: 20px; font-weight: 900; text-shadow: 0 2px 5px #000, 0 0 12px #000; z-index: 45; }
.dg-how { position: absolute; left: 50%; top: 76%; transform: translateX(-50%); white-space: nowrap; padding: 8px 18px; border-radius: 99px; background: ${GOLD}; color: #1A1206; font-size: 15px; font-weight: 900; animation: dg-glow .35s infinite alternate; z-index: 45; }
.dg-vbar { position: absolute; left: 25%; right: 25%; top: 83%; height: 12px; border-radius: 8px; background: rgba(0,0,0,.6); overflow: hidden; }
.dg-vbar div { height: 100%; background: #86EFAC; transform-origin: 0 50%; transform: scaleX(0); }
.dg-combo { position: absolute; right: 16px; top: 20%; font-size: 24px; font-weight: 900; color: #FFF6C8; transform: rotate(6deg); text-shadow: 0 3px 0 #1A1206; }
.dg-boom { position: absolute; left: 0; right: 0; top: 24%; text-align: center; pointer-events: none; font-family: ${num}; font-style: italic; font-weight: 900; font-size: min(15vw, 88px); color: #FFF6C8; -webkit-text-stroke: 3px #1A1206; paint-order: stroke fill; text-shadow: 0 5px 0 #1A1206, 0 0 40px ${GOLD}; animation: dg-boom .9s both; }
.dg-splash { position: absolute; left: 0; right: 0; top: 20%; text-align: center; pointer-events: none; padding: 8px 0; background: linear-gradient(90deg, transparent, rgba(8,5,3,.8) 25% 75%, transparent); animation: dg-splash 2.4s both; }
.dg-splash small { display: block; font-size: 13px; font-weight: 900; letter-spacing: 4px; color: ${GOLD}; }
.dg-splash b { font-family: ${serif}; font-size: 32px; }
.dg-coach { position: absolute; left: 50%; bottom: calc(env(safe-area-inset-bottom) + 34px); transform: translateX(-50%); width: min(340px, 88vw); box-sizing: border-box; padding: 11px 16px; text-align: center; border-radius: 14px; background: rgba(11,9,7,.88); border: 1px solid rgba(255,246,200,.5); font-size: 14.5px; font-weight: 800; line-height: 1.5; pointer-events: none; }
.dg-coach small { display: block; font-size: 11px; color: #C9BB94; }
.dg-title { position: absolute; inset: 0; overflow-y: auto; background: linear-gradient(180deg, rgba(10,6,3,.1), rgba(10,6,3,.5) 45%, #0B0705 92%), url(/study-monster/battle.webp) 50% 30% / cover; display: flex; }
.dg-tin { margin: auto; width: min(400px, 100%); box-sizing: border-box; padding: 26px 20px calc(env(safe-area-inset-bottom) + 22px); text-align: center; }
.dg-tin > small { font-size: 12px; font-weight: 900; letter-spacing: 5px; color: ${GOLD}; text-shadow: 0 1px 4px #000; }
.dg-title h1 { margin: 4px 0 8px; font-size: min(25vw, 108px); line-height: .98; font-weight: 900; font-style: italic; letter-spacing: -4px; -webkit-text-stroke: 8px #1A1206; paint-order: stroke fill; text-shadow: 0 9px 0 #1A1206, 0 0 50px rgba(246,200,95,.7); }
.dg-title h1 span { display: block; animation: dg-slam .35s .1s cubic-bezier(.2,1.4,.4,1) both; }
.dg-title h1 span + span { color: ${GOLD}; animation-delay: .35s; }
.dg-title p { margin: 12px 0; font-size: 17px; font-weight: 900; text-shadow: 0 2px 6px #000; }
.dg-title a { display: inline-block; padding: 12px; color: #C9BB94; font-size: 12.5px; }
.dg-pick { display: flex; gap: 8px; overflow-x: auto; justify-content: safe center; margin: 4px 0 14px; padding: 3px; }
.dg-pick button { flex: none; width: 76px; height: 76px; border: 3px solid; border-radius: 18px; padding: 4px; }
.dg-pick img { width: 100%; height: 100%; object-fit: contain; }
.dg-go { display: block; width: 100%; min-height: 66px; border: 2px solid #FFF6C8; border-radius: 18px; background: linear-gradient(180deg, #FFE9A0, ${GOLD} 55%, #C8962E); color: #2A1F08; font-size: 23px; font-weight: 900; letter-spacing: 4px; box-shadow: 0 6px 0 #7A5A14; }
.dg-go:active { transform: translateY(4px); box-shadow: 0 2px 0 #7A5A14; }
.dg-go:disabled { filter: grayscale(.7); }
.dg-mic { width: 100%; margin-top: 15px; min-height: 54px; border-radius: 15px; border: 2px solid rgba(255,246,200,.5); background: rgba(11,9,7,.8); color: #FFF8E2; }
.dg-mic b { display: block; font-size: 14.5px; }
.dg-mic span { font-size: 11px; color: #C9BB94; }
.dg-mic.on { background: #14632F; border-color: #86EFAC; }
.dg-rule { margin: 14px auto 4px; padding: 0; list-style: none; counter-reset: r; display: grid; gap: 5px; width: fit-content; text-align: left; font-size: 13.5px; font-weight: 800; color: #FFF8E2; text-shadow: 0 1px 4px #000; }
.dg-rule li { counter-increment: r; }
.dg-rule li::before { content: counter(r); display: inline-block; width: 19px; margin-right: 8px; border-radius: 99px; text-align: center; font-size: 12px; line-height: 19px; color: #1A1206; background: ${GOLD}; text-shadow: none; }
.dg-rec { margin: 13px 0; font-size: 13px; color: #E8D9A8; }
.dg-rec b { color: #FFF6C8; font-size: 16px; }
.dg-over { position: absolute; inset: 0; z-index: 60; overflow-y: auto; display: flex; background: rgba(6,3,10,.62); padding: 16px; }
.dg-card { margin: auto; width: min(420px, 100%); box-sizing: border-box; text-align: center; padding: 20px 18px; border-radius: 22px; background: rgba(20,13,8,.96); border: 1px solid rgba(246,200,95,.5); animation: dg-pop .35s both; }
.dg-card > small { font-size: 14px; font-weight: 900; letter-spacing: 3px; }
.dg-big { font-family: ${num}; font-size: 84px; line-height: 1; }
.dg-big i { font-size: 34px; font-style: normal; }
.dg-new { display: inline-block; margin-top: 6px; padding: 4px 18px; border-radius: 99px; background: ${GOLD}; color: #1A1206; font-weight: 900; }
.dg-sub { flex: 1; width: 100%; min-height: 48px; margin-top: 13px; border-radius: 14px; border: 1px solid rgba(255,246,200,.35); background: rgba(255,255,255,.05); color: #FFF8E2; font-size: 14px; font-weight: 800; }
.dg-list { margin-top: 18px; text-align: left; }
.dg-list h3 { font-size: 12.5px; color: #C4A5FF; margin: 0 0 5px; }
.dg-list.ok h3 { color: ${GOLD}; }
.dg-list button { display: flex; width: 100%; gap: 10px; align-items: baseline; padding: 9px 4px; background: none; border: none; border-bottom: 1px solid rgba(255,246,200,.14); color: #FFF8E2; text-align: left; }
.dg-list button b { font-family: Georgia, serif; font-size: 17px; }
.dg-list button span { font-size: 13px; color: #D8CBA8; }
@keyframes dg-pop { from { opacity: 0; transform: scale(.8) } to { opacity: 1; transform: none } }
@keyframes dg-slam { from { opacity: 0; transform: scale(2.6) } to { opacity: 1; transform: none } }
@keyframes dg-glow { from { box-shadow: 0 0 6px ${GOLD} } to { box-shadow: 0 0 26px #FFF6C8 } }
@keyframes dg-boom { 0% { opacity: 0; transform: scale(3) rotate(-8deg) } 18% { opacity: 1; transform: scale(1) rotate(-5deg) } 75% { opacity: 1; transform: scale(1.06) rotate(-5deg) } 100% { opacity: 0; transform: scale(1.4) rotate(-5deg) } }
@keyframes dg-splash { 0% { opacity: 0; transform: translateX(-60px) } 14%, 78% { opacity: 1; transform: none } 100% { opacity: 0; transform: translateX(60px) } }
@media (prefers-reduced-motion: reduce) { .dg * { animation-duration: .01s !important; } }
/* 広い画面: 出題の板を左の余白へ。結晶に重ねない(遊ぶ幅は 高さの 77%) */
@media (min-aspect-ratio: 8/5) {
    .dg-top { max-width: none; }
    .dg-row { max-width: 560px; margin: 0 auto; }
    .dg-target, .dg-bad { position: absolute; box-sizing: border-box; left: 20px; width: min(340px, calc((100vw - 78vh) / 2 - 36px)); max-width: none; margin: 0; }
    .dg-target { top: 24vh; padding: 14px 16px 16px; }
    .dg-bad { top: calc(24vh + 170px); text-align: center; }
    .dg-coach { left: auto; right: 20px; transform: none; bottom: 30vh; width: min(300px, calc((100vw - 78vh) / 2 - 36px)); }
}
@media (max-height: 620px) { .dg-title h1 { font-size: 62px } .dg-title h1 span { display: inline-block } .dg-ja { top: 72% } .dg-how { top: 82% } }
`;
