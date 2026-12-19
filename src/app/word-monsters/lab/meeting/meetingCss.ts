/** 会議は 言葉で勝て の見た目。暗い地に金。会議室の机と紙 */
export const CSS = `
.mt-root{position:fixed;inset:0;background:#0B0907;color:#EDE6D6;font-family:"Hiragino Sans","Yu Gothic",Meiryo,sans-serif;overflow:hidden;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:manipulation}
.mt-col{position:relative;height:100%;max-width:560px;margin:0 auto;display:flex;flex-direction:column;padding:6px 8px 8px;box-sizing:border-box;gap:5px;background:radial-gradient(120% 60% at 50% 0,#1d1710 0,#0B0907 70%)}
.mt-col button{font-family:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.mt-kicker{font-size:11px;letter-spacing:3px;color:#B79A55}
.mt-title,.mt-result{position:absolute;inset:0;z-index:30;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:20px 22px;box-sizing:border-box;text-align:center;background:rgba(11,9,7,.94)}
.mt-result{background:#0B0907}
.mt-say-0{height:100%;display:flex;align-items:center;justify-content:center;font-size:10.5px;color:#6f654f;letter-spacing:1px}
.mt-title h1,.mt-result h2{margin:0;font-family:"Yu Mincho","Hiragino Mincho ProN",Georgia,serif;font-size:27px;letter-spacing:3px;color:#F6C85F;font-weight:900}
.mt-result h2{font-size:22px}
.mt-lead{margin:0;font-size:12.5px;line-height:1.9;color:#CFC6B2}
.mt-att{width:100%;max-width:330px;border:1px solid #3a2f1c;border-radius:10px;padding:8px 12px;background:#14100a}
.mt-att-h{font-size:10.5px;letter-spacing:2px;color:#8f7d55;margin-bottom:4px}
.mt-att-r{display:flex;align-items:center;gap:10px;padding:3px 0;font-size:12px;text-align:left}
.mt-att-r img{width:40px;height:40px;object-fit:contain}
.mt-att-r b{color:#F6C85F;width:34px}
.mt-att-r span{color:#CFC6B2}
.mt-goal{font-size:11px;color:#B79A55}
.mt-go{border:0;border-radius:999px;background:linear-gradient(#F6C85F,#C89B3C);color:#1a1206 !important;font-weight:900;font-size:15px;letter-spacing:3px;padding:12px 44px;cursor:pointer;box-shadow:0 4px 0 #6d5114}
.mt-go:disabled{opacity:.4}
.mt-go:active{translate:0 2px;box-shadow:0 2px 0 #6d5114}
.mt-rec{font-size:10.5px;color:#8f7d55}

.mt-hud{display:flex;align-items:center;gap:10px;height:38px;flex:none}
.mt-hud small{font-size:9.5px;color:#8f7d55}
.mt-clock b,.mt-dec b{font-size:19px;color:#EDE6D6;margin:0 2px;font-variant-numeric:tabular-nums}
.mt-dec b.ok{color:#F6C85F}
.mt-mood{flex:1;position:relative}
.mt-mood small{display:block;margin-bottom:2px}
.mt-bar{position:relative;height:7px;border-radius:4px;background:#2a2217;overflow:visible}
.mt-bar i{display:block;height:100%;border-radius:4px;transition:width .3s}
.mt-bar u{position:absolute;top:-3px;width:2px;height:13px;background:#EDE6D6;opacity:.7}
.mt-mood em,.mt-pile em{position:absolute;right:0;top:-4px;font-style:normal;font-weight:900;font-size:15px;animation:mt-float .9s ease-out both;pointer-events:none}
.mt-pile em{right:44px;top:-12px}
em.up{color:#8FD694}em.dn{color:#FF7A5C}
@keyframes mt-float{0%{opacity:0;translate:0 8px;scale:.6}20%{opacity:1;translate:0 0;scale:1.3}40%{scale:1}100%{opacity:0;translate:0 -16px}}

.mt-seats{display:flex;justify-content:space-around;align-items:flex-end;flex:none;height:104px}
.mt-seat{position:relative;width:31%;display:flex;flex-direction:column;align-items:center}
.mt-seat img{height:66px;width:auto;max-width:100%;object-fit:contain;filter:drop-shadow(0 4px 6px rgba(0,0,0,.6));transition:filter .3s}
.mt-seat.talk img{animation:mt-talk .5s ease-out}
@keyframes mt-talk{0%{translate:0 0;scale:1}30%{translate:0 8px;scale:1.14}100%{translate:0 0;scale:1}}
.mt-seat.a2 img{filter:drop-shadow(0 0 6px #C2553A) saturate(1.2)}
.mt-seat.a3 img{filter:drop-shadow(0 0 10px #ff3b1f) saturate(1.5) hue-rotate(-12deg);animation:mt-mad .35s linear infinite}
@keyframes mt-mad{0%,100%{translate:0 0}25%{translate:-1.5px 0}75%{translate:1.5px 0}}
.mt-seat.ally img{filter:drop-shadow(0 0 8px #F6C85F)}
.mt-plate{display:flex;align-items:center;gap:5px;margin-top:2px;padding:2px 10px;border-radius:3px;background:#EDE6D6;color:#1a1206;font-size:11px;font-weight:900;letter-spacing:2px;box-shadow:0 2px 0 #8f7d55}
.mt-plate i{font-style:normal;font-size:9px;letter-spacing:0;padding:0 4px;border-radius:3px}
.mt-plate i.al{background:#C89B3C;color:#1a1206}.mt-plate i.an{background:#C2553A;color:#fff}
.mt-turn{width:70%;height:3px;border-radius:2px;background:#2a2217;margin-top:4px;overflow:hidden}
.mt-turn i{display:block;height:100%;background:#B79A55}
.mt-next{position:absolute;top:0;left:50%;translate:-50% 0;z-index:3;display:flex;flex-direction:column;gap:3px;width:104%;pointer-events:none}
.mt-seat.rev img{opacity:.3}
.mt-next span{display:block;font-size:9.5px;line-height:1.3;padding:2px 6px;border-radius:4px;background:rgba(20,16,10,.92);border:1px solid #5b4a22;color:#EDE6D6;white-space:nowrap;overflow:hidden}
.mt-next b{display:block;color:#F6C85F;font-family:Georgia,serif;font-size:11px}

.mt-say{flex:none;height:98px;box-sizing:border-box;border-radius:10px;padding:6px 10px;border:1px solid transparent;overflow:hidden;pointer-events:none}
.mt-say.on{background:#EDE6D6;color:#1a1206;border-color:#8f7d55;animation:mt-say .28s cubic-bezier(.2,1.5,.4,1) both;transform-origin:50% 0}
.mt-say.mine.on{background:#F6E3A8;transform-origin:50% 100%}
.mt-say.miss.on{background:#3a342b;color:#CFC6B2;border-color:#5a5246}
@keyframes mt-say{0%{scale:.9;opacity:0}100%{scale:1;opacity:1}}
.mt-say-h{display:flex;align-items:baseline;gap:6px;white-space:nowrap;overflow:hidden}
.mt-say-who{font-size:9.5px;font-weight:900;padding:1px 5px;border-radius:3px;background:#1a1206;color:#EDE6D6;flex:none}
.mt-say-w{font-size:15px;font-weight:900;letter-spacing:.5px;flex:none}
.mt-say-t{font-size:10.5px;font-weight:700;color:#7a4b12;overflow:hidden;text-overflow:ellipsis}
.mt-say.miss .mt-say-t{color:#FF9A7C}
.mt-say-en{font-size:12px;line-height:1.3;font-weight:600;margin-top:2px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.mt-say-ja{font-size:10.5px;line-height:1.35;margin-top:2px;opacity:.82;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}

.mt-table{position:relative;flex:1;min-height:150px;border-radius:16px;background:linear-gradient(#3b2a17,#2a1d0f);border:2px solid #5b4320;box-shadow:inset 0 0 30px rgba(0,0,0,.55);padding:8px;box-sizing:border-box;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(2,1fr);gap:6px}
.mt-table.frozen{border-color:#5CC8F5;box-shadow:inset 0 0 30px rgba(92,200,245,.3)}
.mt-empty{grid-column:1/4;grid-row:1/3;display:flex;align-items:center;justify-content:center;font-size:11px;color:#8f7d55;letter-spacing:2px}
.mt-frz,.mt-later{position:absolute;bottom:3px;font-size:9px;pointer-events:none}
.mt-frz{right:10px;color:#9fe0ff}.mt-later{left:10px;color:#B79A55}
.mt-it{position:relative;display:flex;flex-direction:column;gap:2px;text-align:left;border:2px solid #cfc3a4;border-radius:6px;background:#F3ECD9;color:#1a1206 !important;padding:4px 6px 6px;cursor:pointer;min-height:0;min-width:0;overflow:hidden;box-shadow:0 3px 0 rgba(0,0,0,.4)}
.mt-it.sel{border-color:#F6C85F;box-shadow:0 0 0 2px #F6C85F,0 0 14px #F6C85F99}
.mt-it.in{animation:mt-in .38s cubic-bezier(.2,1.5,.4,1) both}
@keyframes mt-in{0%{translate:0 -50px;rotate:-8deg;opacity:0}100%{translate:0 0;rotate:0deg;opacity:1}}
.mt-it.pulse{animation:mt-pulse .42s ease-out}
@keyframes mt-pulse{0%{scale:1.14;background:#F6C85F}100%{scale:1}}
.mt-it.hot .mt-it-d i{background:#D23A1E}
.mt-it.hot{animation:mt-hot .5s linear infinite}
@keyframes mt-hot{0%,100%{rotate:0deg}25%{rotate:-.8deg}75%{rotate:.8deg}}
.mt-it-k{display:flex;align-items:center;gap:4px;font-size:9px;font-weight:900;letter-spacing:1px}
.k-task .mt-it-k{color:#9b2c12}.k-proposal .mt-it-k{color:#1f5c8a}.k-topic .mt-it-k{color:#4f5b1a}
.mt-it-k i{font-style:normal;background:#1a1206;color:#F6C85F;padding:0 3px;border-radius:2px;letter-spacing:0}
.mt-it-k em{font-style:normal;margin-left:auto;font-weight:600;color:#7d735e;letter-spacing:0}
.mt-it-t{flex:1;font-size:10.5px;line-height:1.3;font-weight:700;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.mt-it-w{display:flex;align-items:center;gap:2px}
.mt-it-w i{width:8px;height:10px;background:#fff;border:1px solid #7d735e;border-radius:1px;box-shadow:1px 1px 0 #7d735e}
.mt-it-w b{margin-left:auto;font-size:13px}
.mt-it-d{display:block;height:4px;border-radius:2px;background:#cfc3a4;overflow:hidden}
.mt-it-d i{display:block;height:100%;background:#2f7d4f}
.frozen .mt-it-d i{background:#5CC8F5}

.mt-me{flex:none;display:flex;align-items:center;gap:8px;height:30px}
.mt-pile{position:relative;flex:1;display:flex;align-items:center;gap:6px}
.mt-pile small{font-size:9.5px;color:#8f7d55;white-space:nowrap}
.mt-pile b{font-size:17px;font-variant-numeric:tabular-nums}
.mt-pile b small{font-size:10px}
.mt-cells{flex:1;display:flex;gap:2px}
.mt-cells i{flex:1;height:14px;border-radius:2px;background:#2a2217}
.mt-cells i.f{background:#EDE6D6;box-shadow:0 2px 0 #8f7d55}
.mt-pile.high .mt-cells i.f{background:#FF7A5C;box-shadow:0 2px 0 #8a2d18}
.mt-pile.high b{color:#FF7A5C}
.mt-re{flex:none;border:1px solid #5b4a22;background:#14100a;border-radius:999px;font-size:10px;padding:5px 10px;color:#B79A55 !important;cursor:pointer}

.mt-hand{flex:none;display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.mt-card{position:relative;height:50px;border-radius:8px;border:1.5px solid #8a6c2a;background:linear-gradient(#241b0e,#16100a);cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;box-shadow:0 3px 0 #000;padding:0 2px}
.mt-card b{font-family:Georgia,"Times New Roman",serif;color:#F6C85F;letter-spacing:.5px;font-size:16px}
.mt-card:active{translate:0 2px;box-shadow:0 1px 0 #000}
.mt-card.none{opacity:.35;border-style:dashed}
.mt-card.adj{border-color:#5a5246;background:#14100a}
.mt-card.adj b{color:#8f7d55;font-size:14px}
.mt-card.adj.ready{border-color:#F6C85F;background:linear-gradient(#F6C85F,#C89B3C);animation:mt-ready .8s ease-in-out infinite}
.mt-card.adj.ready b{color:#1a1206}
@keyframes mt-ready{0%,100%{box-shadow:0 3px 0 #000,0 0 0 0 #F6C85F88}50%{box-shadow:0 3px 0 #000,0 0 0 7px #F6C85F00}}
.mt-lamps{display:flex;gap:3px}
.mt-lamps i{font-style:normal;font-size:8.5px;padding:0 4px;border-radius:3px;background:#2a2217;color:#6f654f}
.mt-lamps i.on{background:#3d5a2a;color:#d8f0c0}
.mt-card.adj.ready .mt-lamps i.on{background:#1a1206;color:#F6C85F}
.mt-lamps i.no{background:#C2553A;color:#fff}

.mt-ghost{position:absolute;z-index:20;box-sizing:border-box;border-radius:6px;background:#F3ECD9;color:#1a1206;border:2px solid #cfc3a4;padding:6px;font-size:10px;font-weight:700;overflow:hidden;pointer-events:none;animation:mt-g-fly .6s cubic-bezier(.5,0,.8,.5) both}
.mt-ghost b{position:absolute;left:50%;top:50%;translate:-50% -50%;rotate:-12deg;font-size:15px;letter-spacing:2px;color:#B3261E;border:2.5px solid #B3261E;border-radius:4px;padding:1px 7px;background:rgba(243,236,217,.9);white-space:nowrap}
.g-pass b{color:#1f6b3a;border-color:#1f6b3a}
@keyframes mt-g-fly{0%{translate:0 0;scale:1.08;opacity:1}35%{translate:0 0;scale:1;opacity:1}100%{translate:var(--dx) var(--dy);scale:.25;opacity:0}}
.g-cut,.g-merge{animation-name:mt-g-cut}
@keyframes mt-g-cut{0%{scale:1.08;opacity:1;rotate:0deg}40%{scale:1;opacity:1;rotate:0deg}100%{scale:.2;opacity:0;rotate:24deg}}

.mt-peek{position:absolute;left:10px;right:10px;bottom:176px;z-index:25;border-radius:12px;background:#EDE6D6;color:#1a1206;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.7);border:2px solid #F6C85F;pointer-events:none}
.mt-peek b{font-family:Georgia,serif;font-size:19px}
.mt-peek .en,.mt-quote .en{font-size:13.5px;line-height:1.4;font-weight:600;margin-top:4px}
.mt-peek .ja,.mt-quote .ja{font-size:11.5px;line-height:1.5;margin-top:3px;opacity:.82}
.mt-quote{max-width:340px;border-left:3px solid #F6C85F;padding:2px 0 2px 10px;text-align:left;color:#EDE6D6}
.mt-nums{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;width:100%;max-width:360px}
.mt-nums div{position:relative;border:1px solid #3a2f1c;border-radius:8px;padding:6px 2px;background:#14100a}
.mt-nums small{display:block;font-size:9px;color:#8f7d55}
.mt-nums b{font-size:20px;color:#F6C85F;font-variant-numeric:tabular-nums}
.mt-nums b small{display:inline;font-size:10px}
.mt-nums i{position:absolute;top:-7px;right:-4px;font-style:normal;font-size:9px;background:#C2553A;color:#fff;border-radius:3px;padding:0 4px}
.mt-min{width:100%;max-width:360px;max-height:30vh;overflow:auto;text-align:left;border-top:1px solid #3a2f1c}
.mt-min-0{font-size:11px;color:#8f7d55;padding:8px 0;text-align:center}
.mt-min-r{display:grid;grid-template-columns:92px 1fr;column-gap:8px;padding:4px 0;border-bottom:1px solid #2a2217;font-size:11px}
.mt-min-r b{font-family:Georgia,serif;color:#F6C85F;font-size:13px}
.mt-min-r span{color:#EDE6D6;font-weight:700}
.mt-min-r em{grid-column:1/3;font-style:normal;font-size:10px;color:#9c917b;line-height:1.4}
@media (max-height:720px){.mt-seats{height:90px}.mt-seat img{height:54px}.mt-say{height:92px}.mt-card{height:44px}.mt-title,.mt-result{gap:8px;padding:10px 22px}.mt-min{max-height:22vh}}
`;
