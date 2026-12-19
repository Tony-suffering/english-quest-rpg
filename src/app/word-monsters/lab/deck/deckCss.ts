/** 言葉の札で 組む旅(Deck.tsx)の見た目 */
export const GOLD = '#F6C85F', num = '"Arial Black", Arial, sans-serif', serif = '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif';
export const CSS = `
.dk { position: fixed; inset: 0; z-index: 200; overflow: hidden; background: #0C0A10; color: #FFF8E2; font-family: "Hiragino Sans", "Noto Sans JP", sans-serif; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; touch-action: manipulation; }
.dk button { font-family: inherit; cursor: pointer; color: inherit; -webkit-tap-highlight-color: transparent; }
.dk-col { position: relative; height: 100%; width: 100%; max-width: 440px; margin: 0 auto; display: flex; flex-direction: column; background: #14111A; box-shadow: 0 0 60px #000; }
.dk-top { flex: none; display: flex; align-items: center; gap: 6px; padding: calc(env(safe-area-inset-top) + 6px) 10px 6px; background: #0E0C13; border-bottom: 1px solid rgba(246,200,95,.18); }
.dk-path { flex: 1; display: flex; align-items: center; gap: 3px; }
.dk-path i { font-style: normal; font-size: 10px; font-weight: 800; padding: 3px 6px; border-radius: 9px; color: #7E7662; background: rgba(255,255,255,.04); white-space: nowrap; }
.dk-path i.done { color: #A99B6E; text-decoration: line-through; }
.dk-path i.now { color: #1A1206; background: ${GOLD}; }
.dk-top button { flex: none; height: 26px; padding: 0 9px; border-radius: 9px; border: 1px solid rgba(255,246,200,.25); background: none; font-size: 10.5px; font-weight: 800; color: #C9BB94; }
.dk-foe { position: relative; flex: 1; min-height: 150px; overflow: hidden; background: linear-gradient(180deg, rgba(12,10,16,.25), rgba(12,10,16,.05) 40%, rgba(20,17,26,.95) 96%), url(/study-monster/battle.webp) 50% 60% / cover; }
.dk-intent { position: absolute; left: 0; right: 0; top: 8px; display: flex; justify-content: center; align-items: flex-start; gap: 6px; padding: 0 8px; z-index: 3; }
.dk-it { display: flex; align-items: center; gap: 5px; padding: 5px 10px; border-radius: 12px; background: rgba(12,10,16,.9); border: 1.5px solid rgba(255,246,200,.3); font-size: 12px; font-weight: 800; color: #C9BB94; }
.dk-it b { font-family: Georgia, serif; font-size: 13px; color: #E8D9A8; }
.dk-it.first { border-color: #F2705A; padding: 7px 13px; box-shadow: 0 4px 16px rgba(0,0,0,.6); animation: dk-pop .25s both; }
.dk-it.first b { font-size: 19px; color: #fff; }
.dk-it.first em { font-style: normal; font-family: ${num}; font-size: 19px; color: #FFB4A6; }
.dk-it em { font-style: normal; font-family: ${num}; font-size: 12px; }
.dk-it.paper { background: #F1EBDA; border-color: #BDB294; }
.dk-it.paper b, .dk-it.first.paper b { color: #1A1206; }
.dk-it.paper small { color: #8A5A3C; }
.dk-it u { display: block; text-decoration: none; font-size: 9.5px; font-weight: 800; color: #C9BB94; line-height: 1.1; margin-top: 1px; font-family: "Hiragino Sans", "Noto Sans JP", sans-serif; }
.dk-it.off b, .dk-it.off em { text-decoration: line-through; opacity: .55; }
.dk-it small { display: block; font-size: 9px; color: #F2A090; letter-spacing: 1px; line-height: 1; margin-bottom: 2px; }
.dk-mon { position: absolute; left: 50%; top: 74px; height: 44%; max-height: 250px; aspect-ratio: 1; transform: translateX(-50%); object-fit: contain; filter: drop-shadow(0 10px 12px rgba(0,0,0,.7)); pointer-events: none; }
.dk-foe.big { background: radial-gradient(ellipse at 50% 55%, color-mix(in srgb, var(--t) 38%, transparent), rgba(8,6,12,.82) 78%), url(/study-monster/battle.webp) 50% 60% / cover; }
.dk-foe.big .dk-mon { top: auto; height: 96%; max-height: none; bottom: 14px; filter: drop-shadow(0 0 26px color-mix(in srgb, var(--t) 70%, transparent)) drop-shadow(0 14px 14px rgba(0,0,0,.8)); }
.dk-foe.boss .dk-mon { height: 112%; bottom: -4%; }
.dk-foe.big .dk-fbar { left: 0; right: 0; bottom: 0; padding: 18px 14px 8px; background: linear-gradient(180deg, transparent, rgba(8,6,12,.75) 40%); }
.dk-mon.dead { animation: dk-die .5s both; }
.dk-fbar { position: absolute; left: 14px; right: 14px; bottom: 8px; z-index: 2; }
.dk-fname { display: flex; align-items: baseline; gap: 6px; font-size: 11.5px; font-weight: 800; text-shadow: 0 1px 3px #000; margin-bottom: 3px; flex-wrap: wrap; }
.dk-fname span { color: #C9BB94; font-size: 10px; }
.dk-hp { position: relative; height: 15px; border-radius: 8px; background: rgba(0,0,0,.65); border: 1.5px solid rgba(255,246,200,.5); overflow: hidden; }
.dk-hp div { position: absolute; inset: 0; transform-origin: 0 50%; background: linear-gradient(90deg, #C2410C, #F2705A); transition: transform .25s; }
.dk-hp.me div { background: linear-gradient(90deg, #2E8B3A, #7FD35A); }
.dk-hp b { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-family: ${num}; font-size: 10.5px; text-shadow: 0 1px 2px #000, 0 0 3px #000; }
.dk-chips { display: flex; flex-wrap: wrap; gap: 3px; }
.dk-chip { font-size: 9.5px; font-weight: 800; padding: 2px 6px; border-radius: 7px; background: rgba(12,10,16,.85); border: 1px solid rgba(255,246,200,.28); color: #E8D9A8; white-space: nowrap; }
.dk-chip.blk { border-color: #5AA9F2; color: #BFE0FF; }
.dk-chip.bad { border-color: #F2705A; color: #FFC2B6; }
.dk-chip.good { border-color: #7FD35A; color: #CFF5BE; }
.dk-chip.vow { border-color: #B98CF5; color: #E2CFFF; }
.dk-chip.vow.x { text-decoration: line-through; opacity: .6; }
.dk-log { flex: none; height: 24px; overflow: hidden; padding: 4px 12px 0; background: #0E0C13; border-top: 1px solid rgba(246,200,95,.18); }
.dk-log p { margin: 0; font-size: 10.5px; line-height: 1.5; color: #A99B6E; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dk-log p b { font-family: Georgia, serif; font-size: 11.5px; color: ${GOLD}; }
.dk-log p.foe b { color: #FF9C8A; }
.dk-log p i { font-style: normal; font-weight: 800; }
.dk-me { flex: none; padding: 6px 12px 0; display: flex; align-items: center; gap: 8px; }
.dk-me img { flex: none; width: 38px; height: 38px; object-fit: contain; filter: drop-shadow(0 2px 3px #000); }
.dk-me > div { flex: 1; min-width: 0; }
.dk-me .dk-chips { margin-top: 3px; min-height: 16px; }
.dk-ctl { flex: none; display: flex; align-items: center; gap: 8px; padding: 6px 12px; }
.dk-en { display: flex; align-items: center; gap: 4px; font-size: 10px; font-weight: 800; color: #C9BB94; }
.dk-en b { display: flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 50%; font-family: ${num}; font-size: 18px; color: #1A1206; background: radial-gradient(circle at 35% 30%, #FFF6C8, ${GOLD} 60%, #B8841E); box-shadow: 0 0 12px rgba(246,200,95,.5); }
.dk-en b.zero { background: #3A3542; color: #8E8674; box-shadow: none; }
.dk-pile { flex: 1; font-size: 10px; color: #8E8674; line-height: 1.35; }
.dk-end { flex: none; height: 38px; padding: 0 14px; border-radius: 12px; border: 1.5px solid ${GOLD}; background: rgba(246,200,95,.1); font-size: 12.5px; font-weight: 900; color: ${GOLD}; }
.dk-end.go { background: ${GOLD}; color: #1A1206; animation: dk-glow .7s infinite alternate; }
.dk-hand { flex: none; display: flex; flex-wrap: wrap; gap: 5px; padding: 4px 8px calc(env(safe-area-inset-bottom) + 14px); min-height: 118px; align-content: flex-start; }
.dk-card { position: relative; width: calc((100% - 20px) / 5); height: 100px; padding: 0; border-radius: 10px; border: 1.5px solid rgba(246,200,95,.55); background: linear-gradient(170deg, #2A2532, #19161F 70%); display: flex; flex-direction: column; align-items: center; justify-content: center; animation: dk-deal .22s both; transition: transform .08s, opacity .15s; }
.dk-card:active { transform: translateY(-4px) scale(1.03); }
.dk-card.paper { background: linear-gradient(170deg, #F7F2E4, #E4DCC6 80%); border-color: #BDB294; box-shadow: inset 0 0 0 3px rgba(255,255,255,.5); }
.dk-card.paper .w { color: #1A1206; font-family: Georgia, "Times New Roman", serif; }
.dk-card.got { border-color: var(--k); background: linear-gradient(170deg, color-mix(in srgb, var(--k) 26%, #2A2532), #19161F 72%); }
.dk-card .j { position: absolute; left: 2px; right: 2px; top: 22px; font-size: 9px; font-weight: 800; line-height: 1.1; text-align: center; color: var(--k); white-space: nowrap; overflow: hidden; }
.dk-card.big .j { top: 26px; font-size: 11px; }
.dk-card.ally { border-color: ${GOLD}; background: #19161F; overflow: hidden; }
.dk-card.ally img { position: absolute; left: 2px; top: 8px; width: calc(100% - 4px); height: calc(100% - 26px); object-fit: contain; }
.dk-card.ally .w { position: absolute; left: 0; right: 0; bottom: 3px; font-size: 9.5px !important; color: ${GOLD}; }
.dk-card.no { opacity: .38; }
.dk-card.pend { border-color: #fff; box-shadow: 0 0 14px #fff; transform: translateY(-8px); }
.dk-card.tgt { border-color: #7FD35A; box-shadow: 0 0 10px rgba(127,211,90,.6); }
.dk-card .w { font-family: Arial, "Helvetica Neue", sans-serif; font-weight: 700; font-size: 12.5px; line-height: 1.15; text-align: center; padding: 0 2px; color: #FFF8E2; }
.dk-card .c { position: absolute; left: -4px; top: -4px; width: 21px; height: 21px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: ${num}; font-size: 11.5px; color: #1A1206; background: ${GOLD}; border: 1.5px solid #14111A; }
.dk-card .u { position: absolute; right: 4px; top: 2px; font-size: 10px; color: ${GOLD}; letter-spacing: -1px; }
.dk-card .k { position: absolute; left: 0; right: 0; bottom: 5px; display: flex; justify-content: center; }
.dk-card.big { width: 104px; height: 138px; animation: dk-pop .3s both; }
.dk-card.big .c { width: 26px; height: 26px; font-size: 14px; }
.dk-card.big .band { position: absolute; left: 0; right: 0; bottom: 30px; text-align: center; font-size: 9.5px; color: #8E8674; font-weight: 800; }
.dk-card.small { width: calc((100% - 15px) / 4); height: 78px; animation: none; }
.dk-say { position: absolute; left: 10px; right: 10px; z-index: 6; box-sizing: border-box; padding: 8px 12px 8px; border-radius: 14px; background: #F4EDDA; color: #1A1206; border: 2px solid #1A1206; box-shadow: 0 6px 0 rgba(0,0,0,.45); pointer-events: none; }
.dk-say.me { bottom: 52px; margin-right: 34px; background: #F8E6A8; transform-origin: 12% 100%; animation: dk-say .26s cubic-bezier(.2,1.5,.4,1) both, dk-gone .4s 7s both; }
.dk-say.foe { bottom: 52px; margin-left: 34px; transform-origin: 80% 0; animation: dk-say .26s cubic-bezier(.2,1.5,.4,1) both, dk-gone .4s 7s both; }
.dk-foe.big .dk-say { bottom: 60px; }
.dk-say::after { content: ""; position: absolute; width: 14px; height: 14px; background: inherit; border: 2px solid #1A1206; border-top: 0; border-left: 0; }
.dk-say.me::after { left: 26px; bottom: -9px; transform: rotate(45deg); }
.dk-say.foe::after { right: 40px; top: -9px; transform: rotate(-135deg); }
@media (max-height: 760px) { .dk-mon { top: 56px; } .dk-gain { top: 8px; transform: scale(.72); } }
.dk-say .who { font-size: 9.5px; font-weight: 900; color: #7A5A1E; letter-spacing: 1px; }
.dk-say .en { margin: 1px 0 2px; font-family: Georgia, "Times New Roman", serif; font-size: 15px; font-weight: 700; line-height: 1.28; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.dk-say .en mark { background: var(--k, #F2705A); color: #fff; padding: 0 4px; border-radius: 4px; }
.dk-say .ja { font-size: 10.5px; line-height: 1.4; color: #4A3F28; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.dk-say .fx { margin-top: 4px; padding-top: 4px; border-top: 1px dashed rgba(26,18,6,.35); font-size: 11.5px; font-weight: 900; line-height: 1.35; color: #1A1206; }
.dk-gain { position: absolute; right: 8px; top: 70px; z-index: 22; display: flex; flex-direction: column; gap: 8px; transform: scale(.86); transform-origin: 100% 0; pointer-events: none; animation: dk-gone .35s 1.9s both; }
.dk-gain > div { position: relative; width: 118px; height: 150px; animation: dk-pop .2s both; }
.dk-gain .in { position: absolute; inset: 0; border-radius: 12px; border: 2px solid var(--k); background: linear-gradient(170deg, color-mix(in srgb, var(--k) 40%, #2A2532), #19161F 75%); box-shadow: 0 0 30px var(--k); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; text-align: center; }
.dk-gain .in small { font-size: 9.5px; font-weight: 900; letter-spacing: 2px; color: ${GOLD}; }
.dk-gain .in b { font-family: Arial, sans-serif; font-size: 16px; color: #fff; padding: 0 4px; }
.dk-gain .in i { font-style: normal; font-size: 12px; font-weight: 900; color: var(--k); padding: 0 6px; line-height: 1.25; }
.dk-gain .in em { font-style: normal; font-family: ${num}; font-size: 11px; color: #C9BB94; }
.dk-gain .pa { position: absolute; inset: 0; border-radius: 12px; background: linear-gradient(170deg, #F7F2E4, #E4DCC6 80%); display: flex; align-items: center; justify-content: center; font-family: Georgia, serif; font-weight: 700; font-size: 16px; color: #1A1206; }
.dk-gain .pa.l { clip-path: polygon(0 0, 56% 0, 44% 14%, 58% 30%, 42% 46%, 57% 62%, 43% 80%, 54% 100%, 0 100%); animation: dk-tear-l .75s .28s cubic-bezier(.5,0,.8,.4) both; }
.dk-gain .pa.r { clip-path: polygon(56% 0, 100% 0, 100% 100%, 54% 100%, 43% 80%, 57% 62%, 42% 46%, 58% 30%, 44% 14%); animation: dk-tear-r .75s .28s cubic-bezier(.5,0,.8,.4) both; }
.dk-count { margin: 12px auto 0; width: 100%; max-width: 300px; text-align: center; }
.dk-count b { font-family: ${num}; font-size: 22px; color: ${GOLD}; }
.dk-count span { font-size: 11px; color: #C9BB94; font-weight: 800; }
.dk-count div { margin-top: 5px; height: 6px; border-radius: 3px; background: rgba(255,255,255,.08); overflow: hidden; }
.dk-count div i { display: block; height: 100%; background: ${GOLD}; }
.dk-book li u { text-decoration: none; margin-left: 6px; font-size: 9px; font-weight: 900; padding: 1px 5px; border-radius: 6px; background: ${GOLD}; color: #1A1206; }
.dk-next .ws span.p { background: #F1EBDA; color: #1A1206; }
.dk-ghost { position: fixed; z-index: 950; pointer-events: none; margin: 0; }
.dk-pendmsg { position: absolute; left: 0; right: 0; bottom: 124px; text-align: center; z-index: 5; pointer-events: none; }
.dk-pendmsg span { display: inline-block; padding: 5px 14px; border-radius: 12px; background: #fff; color: #1A1206; font-size: 12px; font-weight: 900; }
.dk-peek { position: absolute; inset: 0; z-index: 30; background: rgba(8,6,12,.82); display: flex; align-items: center; justify-content: center; padding: 20px; animation: dk-in .15s both; }
.dk-peek > div { width: 100%; max-width: 340px; box-sizing: border-box; padding: 18px 18px 14px; border-radius: 16px; background: #1D1924; border: 1.5px solid ${GOLD}; }
.dk-peek h3 { margin: 0 0 2px; font-family: Georgia, serif; font-size: 27px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
.dk-peek small { font-size: 10.5px; color: #8E8674; font-weight: 800; }
.dk-peek .l { margin: 10px 0 4px; font-family: Georgia, serif; font-size: 15px; line-height: 1.45; color: #FFF8E2; }
.dk-peek .lj { margin: 0; font-size: 12px; line-height: 1.5; color: #C9BB94; }
.dk-peek .last { margin: 10px 0 0; padding-top: 8px; border-top: 1px solid rgba(255,246,200,.18); font-size: 11.5px; line-height: 1.5; color: #E8D9A8; }
.dk-peek .x { margin-top: 10px; font-size: 10px; color: #8E8674; text-align: center; }
.dk-page { flex: 1; overflow-y: auto; padding: 16px 16px calc(env(safe-area-inset-bottom) + 18px); display: flex; flex-direction: column; }
.dk-page > * { flex-shrink: 0; }
.dk-page.mid::before, .dk-page.mid::after { content: ""; flex: 1 0 0; }
.dk-kick { font-size: 11px; font-weight: 900; letter-spacing: 4px; color: ${GOLD}; text-align: center; }
.dk-page h1 { margin: 6px 0 8px; font-family: ${serif}; font-size: 34px; line-height: 1.2; text-align: center; letter-spacing: 1px; }
.dk-page h2 { margin: 2px 0 4px; font-family: ${serif}; font-size: 22px; text-align: center; }
.dk-lead { margin: 0 0 12px; font-size: 12px; line-height: 1.7; color: #C9BB94; text-align: center; }
.dk-hint { margin: 8px 0 0; font-size: 10.5px; color: #8E8674; text-align: center; }
.dk-row3 { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; }
.dk-ptn { flex: 1; min-width: 0; padding: 8px 4px 9px; border-radius: 14px; border: 1.5px solid rgba(255,246,200,.22); background: rgba(255,255,255,.03); text-align: center; }
.dk-ptn.on { border-color: ${GOLD}; background: rgba(246,200,95,.12); }
.dk-ptn img { width: 70px; height: 70px; object-fit: contain; }
.dk-ptn b { display: block; font-size: 12px; }
.dk-ptn span { display: block; margin-top: 3px; font-family: Georgia, serif; font-size: 11px; line-height: 1.35; color: #E8D9A8; }
.dk-go { display: block; width: 100%; margin: 14px 0 0; height: 50px; border-radius: 14px; border: 0; background: ${GOLD}; color: #1A1206; font-size: 16px; font-weight: 900; box-shadow: 0 4px 0 #8A641A; }
.dk-go:active { transform: translateY(3px); box-shadow: 0 1px 0 #8A641A; }
.dk-sub { display: block; width: 100%; margin: 9px 0 0; height: 42px; border-radius: 12px; border: 1px solid rgba(255,246,200,.3); background: none; font-size: 12.5px; font-weight: 800; color: #C9BB94; }
.dk-opt { display: block; width: 100%; margin: 0 0 8px; padding: 10px 13px; border-radius: 13px; border: 1.5px solid rgba(255,246,200,.25); background: rgba(255,255,255,.035); text-align: left; }
.dk-opt:active { border-color: ${GOLD}; }
.dk-opt b { display: block; font-size: 14px; color: #FFF8E2; }
.dk-opt span { display: block; margin-top: 2px; font-size: 11.5px; line-height: 1.5; color: #C9BB94; }
.dk-opt span.g { color: #CFF5BE; }
.dk-opt span.r { color: #FFB4A6; }
.dk-next { display: flex; align-items: center; gap: 10px; margin: 0 0 12px; padding: 8px 12px; border-radius: 14px; background: rgba(242,112,90,.08); border: 1px solid rgba(242,112,90,.35); }
.dk-next img { width: 74px; height: 74px; object-fit: contain; flex: none; }
.dk-next b { font-size: 14px; }
.dk-next small { display: block; font-size: 10.5px; color: #C9BB94; margin-top: 1px; }
.dk-next .ws { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 5px; }
.dk-next .ws span { display: inline-flex; align-items: center; gap: 3px; padding: 2px 7px; border-radius: 8px; background: rgba(12,10,16,.7); font-family: Georgia, serif; font-size: 12px; }
.dk-nums { display: flex; gap: 8px; margin: 10px 0 4px; }
.dk-nums div { flex: 1; padding: 9px 2px 7px; border-radius: 12px; background: rgba(255,255,255,.04); text-align: center; }
.dk-nums b { display: block; font-family: ${num}; font-size: 25px; line-height: 1; color: ${GOLD}; }
.dk-nums span { display: block; margin-top: 4px; font-size: 9.5px; color: #C9BB94; }
.dk-nums em { display: block; font-style: normal; font-size: 9px; font-weight: 900; color: #7FD35A; height: 11px; }
.dk-book { margin: 10px 0 0; padding: 0; list-style: none; }
.dk-book li { padding: 6px 0; border-top: 1px solid rgba(255,246,200,.1); font-size: 11.5px; line-height: 1.5; color: #C9BB94; }
.dk-book li b { font-family: Georgia, serif; font-size: 13.5px; color: #FFF8E2; }
.dk-book li i { font-style: normal; color: ${GOLD}; font-weight: 800; }
.dk-own { margin: 10px 0 0; font-size: 10.5px; color: #8E8674; text-align: center; line-height: 1.6; }
.dk-grid { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 8px; }
.dk-flash { position: absolute; left: 0; right: 0; top: 30%; z-index: 20; text-align: center; pointer-events: none; font-family: ${serif}; font-size: 30px; font-weight: 900; color: #FFF6C8; text-shadow: 0 3px 0 #1A1206, 0 0 22px #000; animation: dk-flash 1.1s both; }
@keyframes dk-say { from { scale: .8; opacity: 0; } to { scale: 1; opacity: 1; } }
@keyframes dk-gone { to { opacity: 0; visibility: hidden; } }
@keyframes dk-tear-l { 0% { transform: none; } 12% { transform: translateX(-3px) rotate(-2deg); } 100% { transform: translate(-70px, 120px) rotate(-38deg); opacity: 0; } }
@keyframes dk-tear-r { 0% { transform: none; } 12% { transform: translateX(3px) rotate(2deg); } 100% { transform: translate(70px, 130px) rotate(34deg); opacity: 0; } }
@keyframes dk-pop { from { transform: scale(.7); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes dk-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
@keyframes dk-deal { from { opacity: 0; transform: translateY(26px) rotate(4deg); } to { opacity: 1; transform: none; } }
@keyframes dk-glow { from { box-shadow: 0 0 0 rgba(246,200,95,0); } to { box-shadow: 0 0 16px rgba(246,200,95,.9); } }
@keyframes dk-die { to { opacity: 0; transform: translateX(-50%) scale(.6) rotate(14deg); filter: brightness(4); } }
@keyframes dk-flash { 0% { opacity: 0; transform: scale(.6); } 18% { opacity: 1; transform: scale(1.08); } 30% { transform: scale(1); } 80% { opacity: 1; } 100% { opacity: 0; transform: translateY(-14px); } }
@media (max-height: 720px) { .dk-card { height: 88px; } .dk-hand { min-height: 98px; } .dk-say .en { font-size: 13px; } .dk-say { padding: 6px 10px 6px; } }
`;
