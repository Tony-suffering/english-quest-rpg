/**
 * 別の入口で足した画面(入口・灯台の日誌・七夜の覚え書き・最後の頁・読みこみ待ち)の色と形。最初の瓶の形は KoeZero.tsx の中。物語の部品(quest/Koe.tsx)と同じ夜の色にそろえてある。
 * 名前は どれも ks- で始め、自分の箱の中だけを指す。部品の中の字や余白には さわらない。
 * 入口・日誌・最後の頁は、幅 360 × 高さ 495(X の中のブラウザ)で 全部が1画面に入る大きさで組んである。字は 12px 以上、押す所は 44px 以上。
 * 高さは vh で決めていない(下に寄せる・真ん中に置く、だけで組む)。入りきらない画面では 切れずに 中を送れる。
 */
export const INK = '#05050E', ICE = '#B9C8FF', PALE = '#F3F1FF';
export const serif = '"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", "Noto Serif JP", serif', num = '"Arial Black", Arial, sans-serif';

export const SOLO_CSS = `
@keyframes ks-in{from{opacity:0}to{opacity:1}}
@keyframes ks-wait{0%,100%{opacity:.15;transform:scaleX(.35)}50%{opacity:.85;transform:scaleX(1)}}
.ks-root{position:fixed;inset:0;z-index:92;background:${INK};color:${PALE};overflow:hidden;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.ks-wait{position:absolute;inset:0;background:${INK}}
.ks-wait::after{content:"";position:absolute;left:50%;top:50%;width:64px;height:1px;margin-left:-32px;background:${ICE};animation:ks-wait 1.6s ease-in-out infinite}
.ks-go{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:52px;min-width:208px;padding:0 26px;border-radius:99px;border:0;background:linear-gradient(180deg,#F4F1FF,#AFC0FF);color:#14183A;font-weight:900;font-size:17px;line-height:1.3;font-family:inherit;text-decoration:none;cursor:pointer;box-shadow:0 0 26px rgba(150,175,255,.45);transition:transform .1s}
.ks-go:active{transform:scale(.97)}
.ks-go:focus-visible{outline:3px solid ${PALE};outline-offset:3px}

.ks-door{position:absolute;inset:0}
.ks-door-img{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;object-position:50% 50%}
.ks-door[data-kind="fleet"] .ks-door-img{object-position:61% 40%}
.ks-door[data-kind="radio"] .ks-door-img{object-position:71% 50%}
@media (max-aspect-ratio:53/100){.ks-door[data-kind="radio"] .ks-door-img{object-position:62% 50%}}
.ks-door-veil{position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,5,14,.3) 0%,rgba(5,5,14,0) 20%,rgba(5,5,14,.42) 46%,rgba(5,5,14,.9) 70%,${INK} 100%)}
.ks-door-scroll{position:absolute;inset:0;overflow-y:auto;display:flex;flex-direction:column}
.ks-door-gap{flex:1 0 72px}
.ks-door-body{flex:none;width:100%;max-width:520px;margin:0 auto;box-sizing:border-box;padding:0 18px calc(env(safe-area-inset-bottom) + 12px);text-align:center}
.ks-door-small{margin:0 0 4px;font-size:12px;line-height:1.5;letter-spacing:.06em;color:rgba(243,241,255,.9);text-shadow:0 1px 6px #000,0 0 3px #000;text-wrap:balance;animation:ks-in 1s .05s both}
.ks-door-title{margin:0;padding-left:.22em;font-family:${serif};font-weight:900;font-size:clamp(40px,13vw,68px);line-height:1.15;letter-spacing:.22em;white-space:nowrap;text-shadow:0 0 36px rgba(140,165,255,.7),0 2px 14px #000;animation:ks-in 1.1s .15s both}
.ks-door-line{margin:6px 0 14px;font-family:${serif};font-weight:700;font-size:17px;line-height:1.6;text-shadow:0 2px 10px #000,0 0 3px #000;animation:ks-in 1s .35s both}
.ks-door-recap{margin:0 0 12px;font-size:12.5px;line-height:1.65;color:#D8DCF6;text-shadow:0 1px 6px #000;text-wrap:balance;animation:ks-in .8s both}
.ks-door-recap b{display:block;padding-left:.3em;font-size:12px;font-weight:700;letter-spacing:.3em;color:${ICE}}
.ks-door-go{animation:ks-in .9s .5s both}
.ks-door-under{margin:10px 0 0;font-size:12px;line-height:1.5;color:rgba(243,241,255,.88);text-wrap:balance}
.ks-door-mark{margin:8px 0 0;font-size:12px;line-height:1.45;color:rgba(243,241,255,.52);text-wrap:balance}
@media (max-height:560px){.ks-door-gap{flex-basis:40px}.ks-door-title{font-size:40px}.ks-door-line{margin:4px 0 10px;font-size:16px}.ks-door-recap{margin-bottom:8px}.ks-door-under{margin-top:8px}.ks-door-mark{margin-top:6px}}
.ks-hint{display:none;position:absolute;left:0;right:0;top:max(8px,env(safe-area-inset-top));z-index:93;margin:0;padding:0 14px;text-align:center;font-size:12px;line-height:1.5;color:rgba(243,241,255,.78);text-shadow:0 1px 6px #000,0 0 3px #000;pointer-events:none;animation:ks-in 1s 1.4s both}
.ks-root:has([data-koe="trial"]) .ks-hint{display:block}

.ks-page{position:fixed;inset:0;background:radial-gradient(120% 70% at 50% 0%,#151B40 0%,${INK} 72%);animation:ks-in .6s both}
.ks-page-scroll{position:absolute;inset:0;overflow-y:auto;display:flex;flex-direction:column;box-sizing:border-box;padding:max(8px,env(safe-area-inset-top)) 12px calc(env(safe-area-inset-bottom) + 8px)}
.ks-sheet{position:relative;flex:none;width:100%;max-width:420px;margin:auto;box-sizing:border-box;padding:11px 16px 10px 24px;border:1px solid rgba(185,200,255,.22);border-radius:14px;background:rgba(10,12,30,.74);box-shadow:0 18px 50px rgba(0,0,0,.5)}
.ks-sheet::before{content:"";position:absolute;left:13px;top:11px;bottom:11px;width:1px;background:rgba(185,200,255,.2)}
.ks-head{margin:0 0 6px;padding-bottom:7px;border-bottom:1px solid rgba(185,200,255,.2);font-family:${serif};font-size:14px;font-weight:700;line-height:1.5;letter-spacing:.22em;color:${ICE}}
.ks-faint{margin:0 0 3px}
.ks-faint p{margin:0;font-family:${serif};font-size:12px;font-weight:700;line-height:1.45;color:rgba(201,207,238,.4);word-break:keep-all;overflow-wrap:anywhere;text-wrap:balance;animation:ks-in .7s .15s both}
.ks-story{margin:0 0 4px;font-family:${serif};font-size:15px;font-weight:700;line-height:1.65;color:${PALE};word-break:keep-all;overflow-wrap:anywhere;text-wrap:balance;animation:ks-in .7s both}
.ks-memo{margin:8px 0 0;padding-left:10px;border-left:2px solid rgba(185,200,255,.5);animation:ks-in .7s .9s both}
.ks-memo b{display:block;font-size:12px;font-weight:700;line-height:1.5;letter-spacing:.24em;color:${ICE}}
.ks-memo span{display:block;font-size:13px;line-height:1.65;color:#E4E7FA;word-break:auto-phrase;text-wrap:balance}
.ks-memo small{display:block;margin-top:2px;font-size:12px;line-height:1.55;color:rgba(201,207,238,.74);word-break:auto-phrase;text-wrap:balance}
.ks-memo .ks-rule{word-break:keep-all;overflow-wrap:anywhere;font-family:${serif};font-size:13px;font-weight:700;line-height:1.7;color:${PALE}}
.ks-caught{display:grid;grid-template-columns:max-content 1fr;column-gap:12px;row-gap:1px;margin:2px 0 0}
.ks-caught div{display:contents}
.ks-caught dt{margin:0;min-height:21px;font-size:12px;line-height:1.75;color:rgba(201,207,238,.72);white-space:nowrap}
.ks-caught dd{margin:0;min-height:21px;font-size:13px;line-height:1.62;color:${PALE}}
.ks-tag{margin:8px 0 0;font-size:12px;line-height:1.5;letter-spacing:.08em;color:${ICE};animation:ks-in .7s 1.1s both}
.ks-count{margin:2px 0 0;font-size:12px;line-height:1.6;color:#C9CFEE;animation:ks-in .7s 1.2s both}
.ks-count span{white-space:nowrap}
.ks-count b{font-family:${num};font-size:19px;font-weight:900;line-height:1;color:${PALE}}
.ks-est{margin:5px 0 0;padding-top:5px;border-top:1px solid rgba(185,200,255,.14);animation:ks-in .7s 1.4s both}
.ks-est-wait{margin:0;font-size:12px;line-height:1.6;color:#C9CFEE}
.ks-est-wait span{white-space:nowrap}
.ks-est-row{margin:0;font-size:12px;line-height:1.6;color:${ICE}}
.ks-est-row span{white-space:nowrap}
.ks-est-row b{font-family:${num};font-size:15px;font-weight:400;color:${PALE};white-space:nowrap}
.ks-est-note{margin:1px 0 0;font-size:12px;line-height:1.45;color:rgba(243,241,255,.6)}
.ks-est-about{margin:-13px 0 -13px 6px;padding:13px 2px;border:0;background:none;color:${ICE};font-family:inherit;font-size:12px;line-height:1.5;text-decoration:underline;text-underline-offset:3px;white-space:nowrap;cursor:pointer}
.ks-next{margin:8px 0 0;min-height:48px;text-align:center}
.ks-next .ks-go{min-height:48px;font-size:16px;animation:ks-in .5s both}

.ks-about{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;box-sizing:border-box;padding:12px;background:rgba(5,5,14,.84);animation:ks-in .25s both}
.ks-about-box{display:flex;flex-direction:column;width:100%;max-width:420px;max-height:100%;box-sizing:border-box;padding:14px 16px 10px;border:1px solid rgba(185,200,255,.3);border-radius:14px;background:#0B0E24;box-shadow:0 18px 50px rgba(0,0,0,.6)}
.ks-about-head{flex:none;margin:0 0 8px;font-family:${serif};font-size:14px;font-weight:700;line-height:1.5;letter-spacing:.2em;color:${ICE}}
.ks-about-text{flex:1 1 auto;min-height:0;overflow-y:auto}
.ks-about-text p{margin:0 0 5px;font-size:12.5px;line-height:1.6;color:#E4E7FA;word-break:auto-phrase}
.ks-about-close{flex:none;align-self:center;min-height:44px;min-width:132px;margin-top:6px;border-radius:99px;border:1px solid rgba(185,200,255,.5);background:none;color:${PALE};font-family:inherit;font-size:14px;font-weight:700;cursor:pointer}

.ks-sum{display:flex;flex-direction:column}
.ks-sum-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;box-sizing:border-box;padding:max(10px,env(safe-area-inset-top)) 12px 6px}
.ks-sum .ks-sheet{margin:0 auto}
.ks-sum-list{list-style:none;margin:0;padding:0}
.ks-sum-list li{padding:7px 0;border-bottom:1px solid rgba(185,200,255,.12)}
.ks-sum-list li:first-child{padding-top:0}
.ks-sum-top{display:flex;align-items:baseline;gap:8px;margin:0;font-size:12.5px;line-height:1.5;color:${ICE}}
.ks-sum-top b{font-family:${serif};font-size:13.5px;font-weight:700;color:${PALE}}
.ks-sum-top i{margin-left:auto;font-style:normal;color:#C9CFEE;white-space:nowrap}
.ks-sum-top em{font-style:normal;font-family:${num};font-size:16px;font-weight:900;line-height:1;color:${PALE}}
.ks-sum-memo{margin:3px 0 0;font-family:${serif};font-size:13.5px;font-weight:700;line-height:1.65;color:${PALE};word-break:keep-all;overflow-wrap:anywhere;text-wrap:balance}
.ks-sum-who{margin:1px 0 0;font-size:12px;line-height:1.5;color:rgba(201,207,238,.66)}
.ks-sum-tale{margin:2px 0 0;font-family:${serif};font-size:13px;font-weight:700;line-height:1.6;text-align:center;color:#C9CFEE}
.ks-sum .ks-est{margin-top:10px;border-top:0;padding-top:0;animation:none}
.ks-sum-line{margin:12px 0 0;font-family:${serif};font-size:14px;font-weight:700;line-height:1.6;text-align:center;color:${PALE}}
.ks-sum-url{margin:4px 0 0;font-size:12px;line-height:1.5;letter-spacing:.06em;text-align:center;color:rgba(243,241,255,.5)}
.ks-sum-bar{flex:none;box-sizing:border-box;min-height:66px;padding:8px 12px calc(env(safe-area-inset-bottom) + 10px);text-align:center;border-top:1px solid rgba(185,200,255,.14);background:${INK}}
.ks-sum-bar .ks-go{min-height:48px;font-size:16px;animation:ks-in .5s both}

.ks-last-img{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;object-position:50% 24%}
.ks-last-veil{position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,5,14,.12) 0%,rgba(5,5,14,.3) 34%,rgba(5,5,14,.88) 60%,${INK} 100%)}
.ks-last{position:relative;flex:none;width:100%;max-width:420px;margin:auto auto 0;box-sizing:border-box;padding:0 8px 4px;text-align:center}
.ks-last .ks-head{margin-bottom:10px;padding-bottom:0;border-bottom:0;text-shadow:0 1px 6px #000}
.ks-last-line{margin:0;font-family:${serif};font-size:18px;font-weight:700;line-height:1.8;color:${PALE};text-shadow:0 2px 10px #000,0 0 3px #000;animation:ks-in 1s both}
.ks-last-small{margin:10px 0 0;font-size:12px;line-height:1.6;color:rgba(243,241,255,.74)}
.ks-last .ks-next .ks-go{font-size:15px}

.ks-oops{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:24px;box-sizing:border-box;text-align:center}
.ks-oops-line{margin:0;font-size:15px;line-height:1.8;color:${PALE}}
@media (prefers-reduced-motion:reduce){.ks-door *,.ks-page *,.ks-hint,.ks-wait::after{animation-duration:.01s!important;animation-delay:0s!important}.ks-root *,.ks-root *::before,.ks-root *::after{animation-iteration-count:1!important}}
`;
