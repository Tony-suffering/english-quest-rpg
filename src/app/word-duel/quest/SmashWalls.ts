/**
 * 壊す壁の描き手(2026-12-23)。Smash.tsx の中身の絵を ぜんぶここで描く。壁は4つ:
 *   rock  岩盤。ひびから光が漏れて、重い岩が転がり落ちる
 *   ice   奥行きのある氷。泡が閉じこめられ、熱で溶けて水が垂れ、長い破片が手前へ飛んでくる
 *   paper 白紙団の封。白い紙が重なり、言葉の墨がにじみ出て焦げ、まん中から裂けて 紙の嵐になる
 *   glass 星空のガラス。星と星が線でつながって ひびになり、時間が止まったように割れて、いっせいに落ちる
 * WebGL 1枚。模様は始めに1度だけ作り、かけらの動きは 頂点の計算だけで決まる(毎コマ送り直すのは粒だけ)。
 * WebGL が無い端末では、同じかけらを ふつうの canvas で描く。
 */
export type SmashKind = 'rock' | 'ice' | 'paper' | 'glass';
export const SMASH_KINDS: readonly SmashKind[] = ['rock', 'ice', 'paper', 'glass'];

const LAST = 'duel:smash:last:v1';
let lastKind = '';
/** 前と同じ壁を続けて出さない。覚えるのは rememberKind(画面に出たあと) */
export function pickKind(): SmashKind {
    let last = lastKind;
    try { last = localStorage.getItem(LAST) || lastKind; } catch { /* 読めなければ この画面の中の記憶だけ */ }
    const c = SMASH_KINDS.filter(k => k !== last);
    return c[Math.floor(Math.random() * c.length)];
}
export function rememberKind(k: SmashKind) { lastKind = k; try { localStorage.setItem(LAST, k); } catch { /* 置けなくても動く */ } }

type V2 = [number, number];
type RGB = [number, number, number];
const TAU = Math.PI * 2, rnd = Math.random;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/* ── 形を切る ─────────────────────────────── */

/** ひび1本ぶんの辺。p から q へ光が走る。thr = 溜めがここまで来たら光り始める */
type Edge = { a: V2; b: V2; thr: number; flip: boolean };
type Cell = { poly: V2[]; cx: number; cy: number; d: number; a: number; edges: Edge[] };
type Geo = { W: number; H: number; cx: number; cy: number };

const dist01 = (G: Geo, x: number, y: number) => Math.hypot((x - G.cx) / (G.W / 2), (y - G.cy) / (G.H / 2));
/** 辺の決まりは、両隣のかけらで必ず同じになるように 辺の位置だけから決める */
function edgeOf(G: Geo, a: V2, b: V2): Edge {
    const da = dist01(G, a[0], a[1]), db = dist01(G, b[0], b[1]);
    const mx = Math.round(a[0] + b[0]), my = Math.round(a[1] + b[1]), s = Math.sin(mx * 12.9898 + my * 78.233) * 43758.5453, h = s - Math.floor(s);
    return { a, b, thr: Math.min(da, db) * .62 + h * .16, flip: db < da };
}
function cellOf(G: Geo, poly: V2[]): Cell {
    let x = 0, y = 0; for (const p of poly) { x += p[0]; y += p[1]; } x /= poly.length; y /= poly.length;
    return { poly, cx: x, cy: y, d: dist01(G, x, y), a: Math.atan2(y - G.cy, x - G.cx), edges: poly.map((p, i) => edgeOf(G, p, poly[(i + 1) % poly.length])) };
}
const inView = (G: Geo, c: Cell, m: number) => c.poly.some(p => p[0] > -m && p[0] < G.W + m && p[1] > -m && p[1] < G.H + m) || (c.cx > 0 && c.cx < G.W && c.cy > 0 && c.cy < G.H);

/** 岩: 点ごとの縄張りで切る。まん中ほど細かい */
function rockCells(G: Geo): Cell[] {
    const M = 46, w = G.W + M * 2, h = G.H + M * 2, s = Math.sqrt(w * h / 135), nx = Math.ceil(w / s), ny = Math.ceil(h / s), pts: V2[] = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) pts.push([-M + (i + .5 + (rnd() - .5) * .85) * w / nx, -M + (j + .5 + (rnd() - .5) * .85) * h / ny]);
    for (let i = 0; i < 46; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * Math.min(G.W, G.H) * .42; pts.push([G.cx + Math.cos(a) * r, G.cy + Math.sin(a) * r * 1.15]); }
    const out: Cell[] = [];
    for (const p of pts) {
        let poly: V2[] = [[-M, -M], [G.W + M, -M], [G.W + M, G.H + M], [-M, G.H + M]];
        for (const q of pts) {
            if (q === p) continue;
            const dx = q[0] - p[0], dy = q[1] - p[1], c = (q[0] * q[0] + q[1] * q[1] - p[0] * p[0] - p[1] * p[1]) / 2, next: V2[] = [];
            for (let i = 0; i < poly.length; i++) {
                const a = poly[i], b = poly[(i + 1) % poly.length], sa = a[0] * dx + a[1] * dy - c, sb = b[0] * dx + b[1] * dy - c;
                if (sa <= 0) next.push(a);
                if ((sa < 0 && sb > 0) || (sa > 0 && sb < 0)) { const t = sa / (sa - sb); next.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
            }
            poly = next; if (poly.length < 3) break;
        }
        if (poly.length >= 3) out.push(cellOf(G, poly));
    }
    return out;
}
/** 氷: 当たった所から放射に割れる。細長い三角がそのまま 飛んでくる破片になる */
function iceCells(G: Geo): Cell[] {
    const n = 27, far = Math.hypot(G.W, G.H) * .72, rs = [0, .09, .22, .42, .68, 1.08].map(r => r * far), ang: number[] = [], out: Cell[] = [];
    for (let i = 0; i < n; i++) ang.push((i + (rnd() - .5) * .62) / n * TAU);
    const P: V2[][] = rs.map((r, j) => ang.map((a, i) => { const q = j === rs.length - 1 ? r : r * (1 + (rnd() - .5) * .42), b = a + (rnd() - .5) * .07 + (j % 2 && i % 2 ? .03 : 0); return [G.cx + Math.cos(b) * q, G.cy + Math.sin(b) * q] as V2; }));
    const add = (p: V2[]) => { const c = cellOf(G, p); if (inView(G, c, 40)) out.push(c); };
    for (let j = 0; j < rs.length - 1; j++) for (let i = 0; i < n; i++) {
        const k = (i + 1) % n;
        if (j === 0) { add([P[0][i], P[1][i], P[1][k]]); continue; }
        const a = P[j][i], b = P[j + 1][i], c = P[j + 1][k], d = P[j][k];
        if (rnd() < .82) { if (rnd() < .5) { add([a, b, d]); add([b, c, d]); } else { add([a, b, c]); add([a, c, d]); } } else add([a, b, c, d]);
    }
    return out;
}
/** ガラス: 星を結んだ三角。辺がそのまま 星座の線になる */
function glassCells(G: Geo): Cell[] {
    const M = 60, w = G.W + M * 2, h = G.H + M * 2, s = Math.sqrt(w * h / 88), nx = Math.round(w / s), ny = Math.round(h / s), pts: V2[] = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
        const ex = i === 0 || i === nx, ey = j === 0 || j === ny;
        pts.push([-M + (i + (ex ? 0 : (rnd() - .5) * .86)) * w / nx + rnd() * .01, -M + (j + (ey ? 0 : (rnd() - .5) * .86)) * h / ny + rnd() * .01]);
    }
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + rnd() * .4, r = s * (.35 + rnd() * .5); pts.push([G.cx + Math.cos(a) * r, G.cy + Math.sin(a) * r]); }
    const B = (w + h) * 4, all: V2[] = [...pts, [G.cx - B, G.cy - B], [G.cx + B, G.cy - B], [G.cx, G.cy + B]], N = pts.length;
    type Tri = { v: [number, number, number]; x: number; y: number; r: number };
    const tri = (a: number, b: number, c: number): Tri => {
        const [ax, ay] = all[a], [bx, by] = all[b], [cx, cy] = all[c], D = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)) || 1e-9, A = ax * ax + ay * ay, Q = bx * bx + by * by, C = cx * cx + cy * cy;
        const x = (A * (by - cy) + Q * (cy - ay) + C * (ay - by)) / D, y = (A * (cx - bx) + Q * (ax - cx) + C * (bx - ax)) / D;
        return { v: [a, b, c], x, y, r: (ax - x) ** 2 + (ay - y) ** 2 };
    };
    let ts: Tri[] = [tri(N, N + 1, N + 2)];
    for (let i = 0; i < N; i++) {
        const p = all[i], keep: Tri[] = [], rim = new Map<string, [number, number]>();
        for (const t of ts) {
            if ((p[0] - t.x) ** 2 + (p[1] - t.y) ** 2 >= t.r) { keep.push(t); continue; }
            for (const [a, b] of [[t.v[0], t.v[1]], [t.v[1], t.v[2]], [t.v[2], t.v[0]]]) { const k = a < b ? `${a}_${b}` : `${b}_${a}`; if (rim.has(k)) rim.delete(k); else rim.set(k, [a, b]); }
        }
        ts = keep; rim.forEach(([a, b]) => ts.push(tri(a, b, i)));
    }
    return ts.filter(t => t.v.every(v => v < N)).map(t => cellOf(G, t.v.map(v => all[v])));
}

/* ── シェーダ ─────────────────────────────── */

const NOISE = `
/* 計算の誤差で 升目の境に筋が出ないように、折り返しはなめらかにする */
vec2 tw(vec2 x){ return abs(fract(x)*2.-1.); }
float h1(vec2 p){ p=tw(p*vec2(.1731,.1379)+.07); p+=dot(p,p.yx+33.33); return tw(vec2((p.x+p.y)*p.x*3.57+p.y*1.9)).x; }
vec2 h2(vec2 p){ return vec2(h1(p),h1(p+17.31)); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p+3.7; a*=.5; } return s/.9375; }
/* 面で割った起伏: xy=いちばん近い点までのずれ z=その点の乱数 w=境目までの近さ */
vec4 cellf(vec2 p){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.; vec2 o=vec2(0.); float r=0.;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)); vec2 c=g+h2(i+g)-f; float d=dot(c,c); if(d<a){ b=a; a=d; o=c; r=h1(i+g+5.5); } else if(d<b) b=d; }
  return vec4(o,r,sqrt(b)-sqrt(a)); }
float facet(vec2 p){ vec4 c=cellf(p); vec2 t=vec2(fract(c.z*17.3),fract(c.z*41.7))-.5; return dot(t,-c.xy)*1.5+c.z*.35-(1.-smoothstep(0.,.09,c.w))*.12; }
`;
/** 模様を作る。uMode 0=色 1=でこぼこ */
const GEN: Record<SmashKind, string> = {
    rock: `
uniform vec3 uTone0,uTone1,uTone2;
float H(vec2 p){ vec2 w=vec2(fbm(p/170.),fbm(p/170.+7.3))-.5; vec2 q=p+w*70.; float s=(q.y+q.x*.3)/104.,f=fract(s);
  return smoothstep(0.,.8,f)*(1.-smoothstep(.86,1.,f))*.36+facet(q/118.)*.95+facet(q/43.+3.)*.36+fbm(p/24.)*.26+fbm(p/6.)*.09; }
const float AMP=30.;
vec4 A(vec2 p){ float h=H(p); vec4 c=cellf((p+(vec2(fbm(p/170.),fbm(p/170.+7.3))-.5)*70.)/118.); float f=fbm(p/60.+2.);
  vec3 k=mix(uTone1,uTone0,smoothstep(.1,.75,h+f*.35)); k=mix(k,uTone2,smoothstep(.7,1.25,h+c.z*.25)*.75);
  k*=.86+c.z*.26; k=mix(k,k*vec3(1.16,.94,.72),smoothstep(.55,.72,fbm(p/90.+vec2(9.,p.x*.004)))*.6);
  k*=1.-.45*smoothstep(.62,.7,vn(p/3.1))*vn(p/19.); k+=.09*smoothstep(.83,.9,vn(p/2.3+40.)); return vec4(k,h*.6); }`,
    ice: `
float H(vec2 p){ vec4 cf=cellf(p/190.); return fbm(p/120.)*1.1+dot(vec2(fract(cf.z*17.3),fract(cf.z*41.7))-.5,-cf.xy)*.9*smoothstep(0.,.25,cf.w)+fbm(p/22.)*.16+(1.-abs(vn(vec2(p.x*.9+p.y*.35,p.y*.05-p.x*.02)/7.)*2.-1.))*.035; }
const float AMP=26.;
float bub(vec2 p,float s){ vec2 i=floor(p/s),f=fract(p/s)-.5; float r=h1(i+3.); if(r<.55) return 0.; vec2 o=(h2(i)-.5)*.6; float R=(.05+.22*fract(r*9.7)*fract(r*9.7)),d=length((f-o)*vec2(1.,.82)); 
  float ring=smoothstep(R,R-.035,d)*(.28+.72*smoothstep(R*.55,R,d)); float hi=smoothstep(R*.4,0.,length(f-o+R*.4)); return clamp(ring+hi*.9,0.,1.); }
vec4 A(vec2 p){ float c=fbm(p/150.+fbm(p/60.)*.8); float b=max(max(bub(p,64.),bub(p+31.,29.)*.8),bub(p+vec2(11.,57.),15.)*.55);
  vec2 q=p+(vec2(fbm(p/90.),fbm(p/90.+4.))-.5)*80.; vec4 v=cellf(q/170.+9.),v2=cellf(q/vec2(120.,260.)+2.); float n=fbm(p/14.);
  float veil=(1.-smoothstep(0.,.03,v.w))*.9+smoothstep(.34,0.,v.w)*.32*n+(1.-smoothstep(0.,.018,v2.w))*.6+smoothstep(.2,0.,v2.w)*.18;
  /* 霜: 点から 羽のように伸びる結晶 */
  float fern=0.; vec2 fw=p+(vec2(vn(p/31.),vn(p/31.+9.))-.5)*22.; for(int i=0;i<3;i++){ float S=i==0?150.:i==1?88.:49.; vec4 fc=cellf(fw/S+float(i)*4.7); float fa=atan(fc.y,fc.x)+fc.z*6.,fd=length(fc.xy)*S; float arm=abs(fract(fa/1.0472)-.5)*1.0472*fd; float barb=abs(fract((fd-arm*1.3)/9.)-.5)*9.; fern=max(fern,max(smoothstep(2.2,.2,arm),smoothstep(2.4,.3,barb)*smoothstep(S*.27,2.,arm)*.75)*smoothstep(S*.85,S*.1,fd)); } float fr=fern*.50+fbm(p/26.)*.62+(vn(p/2.2)-.5)*.10;
  return vec4(c,b,clamp(veil,0.,1.),clamp(fr,0.,1.)); }`,
    paper: `
float H(vec2 p){ return facet(p/210.)*.5+facet(p/88.+4.)*.12+fbm(p/60.)*.3+fbm(p/vec2(17.,5.))*.05+vn(p/2.4)*.022; }
const float AMP=17.;
vec4 A(vec2 p){ float a=fbm(p/vec2(21.,4.)),b=fbm(p/vec2(5.,26.)+7.); float fib=smoothstep(.6,.78,max(a,b)); return vec4(.5+(a+b-1.)*.5+fib*.18,fbm(p/55.),fbm(p/24.)*.72+vn(p/5.)*.28,vn(p/1.7)); }`,
    glass: `
float H(vec2 p){ return fbm(p/210.)*.9+fbm(p/70.)*.18; }
const float AMP=20.;
float st(vec2 p,float s,float k){ vec2 i=floor(p/s),f=fract(p/s)-.5; float r=h1(i+k); vec2 o=(h2(i+k)-.5)*.7; float d=length(f-o)*s; float m=step(.52,r)*(.35+fract(r*13.)); return m*(exp(-d*d*1.1)+.16*exp(-d*.75)); }
vec4 A(vec2 p){ vec2 q=p+(vec2(fbm(p/150.),fbm(p/150.+5.))-.5)*170.; float band=exp(-pow((q.x*.62+q.y*.42-uSize.x*.5-uSize.y*.14)/(130.+uSize.x*.06),2.));
  float n=fbm(q/110.),m=fbm(q/46.+3.); vec3 c=mix(vec3(.010,.022,.075),vec3(.030,.075,.20),smoothstep(.2,.8,n));
  c+=band*(vec3(.16,.10,.34)*smoothstep(.25,.8,n)+vec3(.05,.22,.40)*smoothstep(.4,.85,m)+vec3(.42,.16,.34)*pow(smoothstep(.42,.9,n*m*2.),2.)); c*=1.-band*.55*smoothstep(.5,.72,fbm(q/38.+11.));
  float s=st(p,46.,1.)*1.2+st(p,23.,2.)*.6+st(p+9.,12.,4.)*(.18+band*.5); c+=s*mix(vec3(1.,.9,.76),vec3(.72,.86,1.),h1(floor(p/46.))); return vec4(c,clamp(s,0.,1.)); }`,
};
const GEN_VS = 'attribute vec2 aQ; void main(){ gl_Position=vec4(aQ,0.,1.); }';
const genFS = (k: SmashKind) => `precision highp float; uniform vec2 uSize,uTex; uniform float uMode; ${NOISE} ${GEN[k]}
void main(){ vec2 p=gl_FragCoord.xy/uTex*uSize+300.; if(uMode<.5){ gl_FragColor=A(p); return; } float e=1.2,h=H(p); vec2 g=vec2(H(p+vec2(e,0.))-h,H(p+vec2(0.,e))-h)/e*AMP; vec3 n=normalize(vec3(-g,1.)); gl_FragColor=vec4(n.xy*.5+.5,h*.6,fbm(p/30.)); }`;

const UNI = `precision highp float;
uniform vec2 uRes,uC,uPar,uShake,uLight,uFoeC; uniform float uK,uT,uEl,uR,uPow,uNow,uM,uFoeS,uHasFoe,uDpr,uStill,uZoom,uEnd; uniform vec3 uCol;
`;
const PROJ = `
const float CAM=900.;
vec4 proj(vec3 p){ p.xy+=(uPar*p.z*.16)*(1.-uStill); vec2 q=(p.xy-uRes*.5)*uZoom+uShake; float w=(CAM-p.z)/CAM; const float n=.05,f=5.; return vec4(q/(uRes*.5)*vec2(1.,-1.),(f+n)/(f-n)*w-2.*f*n/(f-n),w); }
vec3 rot(vec3 v,vec3 k,float a){ float c=cos(a),s=sin(a); return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c); }
`;
/** かけら(岩・氷・ガラス)の動き。打ち出しの時刻と初速だけで 位置が決まる */
const CHUNK_VS = (k: SmashKind) => `${UNI}${PROJ}
attribute vec3 aP,aA; attribute vec4 aN,aC,aV,aE;
varying vec2 vW; varying vec4 vE,vM; varying vec3 vP,vX,vY,vZ;
void main(){
  float d=aC.z,seed=aC.w; vec2 dir=vec2(cos(aV.x),sin(aV.x)); float ins=step(d,uR),live=step(0.,uT);
  float near=clamp(1.-d/(uK*1.35+.01),0.,1.)*(1.-live)*(1.-uStill);
  float late=step(.76,aV.y)*step(.3,d);
  ${k === 'glass' ? 'float delay=ins>.5?d*.015+late*(.16+seed*.12):.30+d*.1+seed*.12;' : 'float delay=ins>.5?d*.055+late*(.24+seed*.12):.40+d*.12+seed*.18;'}
  float t=max(uT-delay,0.),fall=max(1.25-d/max(uR,.1),.2),big=fract(seed*7.31),r1=fract(seed*13.7),r2=fract(seed*29.3);
  vec3 off=vec3(0.); float ang=0.; vec3 ax=normalize(aA);
  ${k === 'rock' ? `
  float f=mix(50.,fall*(400.+uPow*700.)*(.6+.7*r1),ins); vec3 v=vec3(dir*f,ins*(big<.24?620.+900.*r2:(r1-.3)*460.)); v.y-=ins*(170.+300.*r2);
  float G=1750.,fl=uRes.y-22.-aC.y-10.*r1; float th=(-v.y+sqrt(max(v.y*v.y+2.*G*max(fl,1.),0.)))/G; float y=v.y*t+.5*G*t*t; float spin=(r2-.5)*13.*(ins*.85+.15);
  float xt=t; if(t>th&&big>=.24){ float t2=t-th,v2=-.33*(v.y+G*th); y=min(fl,fl+v2*t2+.5*G*t2*t2); xt=th+(1.-exp(-3.*t2))/3.*.6; }
  off=vec3(v.x*xt,y,v.z*min(t,1.2)); ang=spin*xt;` : k === 'ice' ? `
  float f=mix(30.,fall*(330.+uPow*620.)*(.7+.6*r1),ins); float vz=ins*(big<.62?620.+1500.*r2*(.5+uPow*.6):(r1-.4)*420.);
  off=vec3(dir*f*t,vz*t); off.y+=.5*1150.*t*t*(big<.62?.45:1.)-ins*110.*t; float tip=1.-exp(-7.*t); ax=normalize(mix(vec3(-dir.y,dir.x,.001),ax,.18)); ang=-(.95*tip+t*(r1-.3)*3.4)*ins+(1.-ins)*(r1-.5)*t*2.;` : `
  float pop=(1.-exp(-13.*t))/13.,dr=max(t-.13-seed*.06,0.); float f=mix(60.,(560.+uPow*640.)*fall*(.6+.7*r1),ins);
  off=vec3(dir*f*(pop+dr*.16),(ins*(big<.35?900.+3000.*r2:(r1-.35)*900.))*(pop+dr*.12)); off.y+=.5*3500.*dr*dr*(.75+.5*r2); ang=(r2-.5)*(ins*.9+.1)*(pop*17.+dr*7.);`}
  vec3 L=aP; float push=near*near; L.xy*=1.-push*${k === 'glass' ? '.004' : k === 'ice' ? '.02' : '.05'};
  L=rot(L,ax,ang+near*sin(uNow*31.+seed*40.)*${k === 'rock' ? '.035' : '.006'}); 
  vec3 c=vec3(aC.xy,0.)+off; c.xy+=dir*push*${k === 'rock' ? '7.' : k === 'ice' ? '4.' : '1.5'}+vec2(sin(uNow*47.+seed*40.),cos(uNow*53.+seed*70.))*push*${k === 'rock' ? '2.2' : '.7'}; c.z+=push*${k === 'rock' ? '(8.+r1*34.)' : k === 'ice' ? '(4.+r1*14.)' : '4.'};
  ${k === 'glass' ? 'vec2 dm=(aC.xy+aP.xy-uRes*.5)/uRes.y; c.z-=dot(dm,dm)*70.*(1.-live);' : ''}
  c.xy+=dir*ins*(1.-exp(-26.*t))*${k === 'glass' ? '0.' : k === 'ice' ? '26.' : '34.'}*(.4+uPow*.6);
  if(uStill>.5){ c=vec3(aC.xy,0.); L=aP; }
  vec3 P=c+L; vP=P; vW=aC.xy+aP.xy; vE=aE; gl_Position=proj(P);${k === 'rock' ? '' : ' if(aN.w>.5&&live<.5) gl_Position=vec4(2.,2.,2.,1.);'}
  vX=rot(vec3(1.,0.,0.),ax,ang); vY=rot(vec3(0.,1.,0.),ax,ang); vZ=rot(aN.xyz,ax,ang);
  float gone=uStill>.5?(uT<0.?1.:1.-smoothstep(0.,.5,uT-(1.-ins)*.3)):1.-uEnd;
  vM=vec4(aN.w,seed,gone,near*(1.-live)+live*exp(-t*3.2)*ins);
}`;
const FCOM = `
varying vec2 vW; varying vec4 vE,vM; varying vec3 vP,vX,vY,vZ;
uniform sampler2D uA,uN,uFoe,uInk;
vec2 wuv(vec2 w){ return (w+uM)/(uRes+2.*uM); }
vec4 foe(vec2 p){ vec2 u=(p-uFoeC)/uFoeS+.5; vec2 s=step(0.,u)*step(u,vec2(1.)); return uHasFoe>.5?texture2D(uFoe,clamp(u,0.,1.))*s.x*s.y:vec4(0.); }
vec3 tone(vec3 c,float ex){ c=max(c,0.); float m=max(max(c.r,c.g),max(c.b,.001)); float o=1.-exp(-m*ex); c*=o/m; return mix(c,vec3(o),smoothstep(1.2,4.,m)*.6); }
vec2 scr(){ return vec2(gl_FragCoord.x/uDpr,uRes.y-gl_FragCoord.y/uDpr); }
/* ひび: 辺までの距離 e と 辺に沿った位置で、内から外へ走る光。x=芯 y=にじみ z=黒い溝 */
vec3 crack(float jag,float w){ float along=vE.y/max(vE.z,1.),K=uT>=0.?1.1:uK*1.04; float r=clamp((K-vE.w)/.13,0.,1.4); float on=smoothstep(0.,.12,r*1.12-along); float e=abs(vE.x)+jag; float g=clamp((K-vE.w)*1.6,0.,1.); 
  return vec3(smoothstep(w*(.4+g),w*(.4+g)*.25,e)*on,exp(-abs(vE.x)/(3.+g*13.))*on*(.25+g),smoothstep(w*(1.2+g*1.8),w*.4,e)*on); }
`;
const FRAG: Record<Exclude<SmashKind, 'paper'>, string> = {
    rock: `${UNI}${FCOM}
void main(){
  if(vM.z<=.003) discard;
  float side=step(.5,vM.x); vec2 u=wuv(side>.5?vec2(vE.y,vE.x*1.2)+fract(vM.y*vec2(3.7,9.1))*uRes*.6+20.:vW); vec4 a=texture2D(uA,u),nn=texture2D(uN,u); vec3 t=vec3(nn.xy*2.-1.,0.); t.z=sqrt(max(1.-dot(t.xy,t.xy),.05));
  float bev=side>.5?0.:smoothstep(9.,0.,vE.x)*clamp(vM.w*2.+step(0.,uT),0.,1.);
  vec3 n=side>.5?normalize(vZ+(vX*t.x+vY*t.y)*.6):normalize(vX*t.x+vY*t.y+vZ*(t.z-bev*.35));
  vec3 L=vec3(uLight,330.)-vP; float ld=length(L); L/=ld; float dif=max(dot(n,L),0.),att=1./(1.+ld*ld/(uRes.y*uRes.y*.42));
  vec3 Hv=normalize(L+vec3(0.,0.,1.)); float sp=pow(max(dot(n,Hv),0.),26.)*.32*(.4+a.a);
  vec3 alb=a.rgb*(side>.5?.42*(uT<0.?.35:1.)*(.7+.6*a.a):1.); alb*=mix(.62,1.12,smoothstep(.15,.75,nn.b));
  vec3 c=alb*(vec3(.20,.21,.27)+vec3(1.55,1.38,1.12)*dif*att*1.5)+vec3(1.,.9,.7)*sp*att; c+=alb*vec3(.25,.35,.6)*max(-n.y*.5+n.x*-.4,0.)*.35;
  float jag=(nn.b-.3)*8.+(a.a-.3)*7.+(nn.a-.5)*5.; float hs=fract(vE.w*57.3+vE.z*.37),far=clamp(length((vW-uC)/uRes)*1.25,0.,1.); float wd=mix(3.8,1.5,far)*(.35+.9*hs*hs); vec3 k=crack(side>.5?99.:jag,wd); float kv=mix(1.,.20+.6*hs,far); k.xy*=kv; float pul=.85+.15*sin(uNow*14.+vM.y*20.);
  c*=1.-k.z*.86*(1.-side); vec3 hot=mix(uCol*uCol*1.1,vec3(1.,.90,.62),smoothstep(.25,.95,k.x)); float decay=uT>=0.?exp(-uT*4.5):1.;
  c*=1.-.30*uK*(1.-step(0.,uT)); c+=(uCol*uCol*k.y*.85+hot*k.x*2.1)*pul*decay*(1.-side);
  /* 後ろの光が 割れ口を照らす */
  vec3 B=normalize(vec3(uC,-60.)-vP); float bl=max(dot(n,B),0.)*.75+side*.35; float dp=side>.5?smoothstep(.0,26.,vE.x):1.; c+=mix(uCol*uCol,vec3(1.,.88,.6),.22+.5*dp*side)*bl*vM.w*(side>.5?(.10+dp*dp*1.7):.7);
  c*=1.-.55*pow(length((vW-uRes*vec2(.5,.45))/uRes)*1.25,2.); c=tone(c,1.25);
  gl_FragColor=vec4(c,1.)*vM.z;
}`,
    ice: `${UNI}${FCOM}
float h1(float x){ return fract(sin(x*91.7)*437.5); }
void main(){
  if(vM.z<=.003) discard;
  float side=step(.5,vM.x),live=step(0.,uT); vec4 a=texture2D(uA,wuv(vW)),nn=texture2D(uN,wuv(vW)); vec2 t=nn.xy*2.-1.;
  float r=length((vW-uC)/vec2(1.,1.12))/(max(uRes.x,uRes.y*.62)*.62); float heat=smoothstep(uK*1.25+.05,uK*.35-.25,r)*smoothstep(0.,.12,uK);
  /* 溶けた水の筋 */
  float wet=0.; vec2 wn=vec2(0.);
  if(live<.5){ for(int i=0;i<2;i++){ float cs=i==0?21.:37.,x=vW.x+sin(vW.y*.03+float(i))*4.,id=floor(x/cs),h=h1(id+float(i)*31.); float px=(fract(x/cs)-.5)*cs+(h-.5)*7.; float st=uC.y-uRes.y*(.30*h1(id+7.)-.04); float hd=st+uRes.y*(uK*(.35+.75*h))*(.5+.5*h1(id*3.1))+sin(uNow*3.+h*9.)*5.; float w=(1.7+2.6*h)*(1.+1.0*smoothstep(26.,0.,abs(vW.y-hd+4.)));
      float m=smoothstep(w,w*.35,abs(px))*step(st,vW.y)*smoothstep(hd+w*1.4,hd-w,vW.y)*step(.3,h)*smoothstep(.08,.3,uK)*(1.-smoothstep(uRes.x*.46,uRes.x*.56,abs(vW.x-uC.x)*1.1)); wet=max(wet,m); wn.x+=m*px/w*.8; } }
  t=t*(1.-wet*.8)+wn; t*=1.+heat*.5;
  vec3 n=normalize(vX*t.x+vY*t.y+vZ*(side>.5?1.:sqrt(max(1.-dot(t,t),.08))));
  vec2 par=uPar*(1.-uStill)*22.+n.xy*16.; vec4 d1=texture2D(uA,wuv(vW+par*.8)),d2=texture2D(uA,wuv(vW*.78+uRes*.11+par*2.1));
  float up=1.-vW.y/uRes.y; vec3 deep=mix(vec3(.004,.07,.21),vec3(.02,.36,.68),up*.7+a.r*.35); vec3 c=mix(deep,vec3(.30,.76,1.),smoothstep(.42,.95,a.r*.7+d1.r*.35)*.60);
  vec4 f=foe(scr()+t*(13.-heat*7.)+uPar*5.); vec4 f2=foe(scr()+t*10.+vec2(5.,4.)); float fa=max(f.a,f2.a*.5); vec3 fc=f.rgb; float fb=foe(scr()+vec2(0.,-7.)).a; c*=1.-.55*fa*(1.-live); c=mix(c,fc*vec3(.62,.90,1.12)+vec3(.0,.03,.08),f.a*(.64+.30*heat)*(1.-.55*live)); c+=vec3(.35,.75,1.)*clamp(f.a-fb,0.,1.)*.45*(1.-live);
  c+=vec3(.42,.76,1.)*(d2.b*.13+d1.b*.26)*(1.-heat*.3); c+=vec3(.75,.93,1.)*(d1.g*.62+d2.g*.24);
  c=mix(c,vec3(.66,.88,1.),a.b*.12);
  float br=min(min(vW.x,uRes.x-vW.x)/uRes.x*1.6,min(vW.y,uRes.y-vW.y)/uRes.y*1.35); float fr=smoothstep(.34,-.02,br+uK*.12*(1.-live)-(a.a-.5)*.42)*(1.-heat)*(1.-wet); c=mix(c,mix(vec3(.16,.46,.74),vec3(.90,.98,1.),smoothstep(.22,.85,a.a)),fr*.84);
  vec3 L=normalize(vec3(uLight,300.)-vP),Hv=normalize(L+vec3(0.,0.,1.)); float nh=max(dot(n,Hv),0.); float dif=max(dot(n,L),0.); c*=.50+.95*dif*dif; c=mix(c,c*c*1.25+c*.25,.45);
  c+=vec3(.9,.98,1.)*(pow(nh,120.)*.55*(.3+a.r)+pow(nh,18.)*.07)*(1.+wet*1.5)*(1.-.6*live); float fre=pow(1.-clamp(abs(n.z),0.,1.),2.2); c+=vec3(.55,.85,1.)*fre*.7;
  c=mix(c,c*1.25+vec3(.10,.22,.30),wet*.6); c+=wet*vec3(.8,.95,1.)*(smoothstep(.25,.6,-wn.x)*.45+.5*pow(nh,24.)); c+=mix(uCol,vec3(1.,.93,.8),.25)*heat*(.16+.46*uK)*exp(-r*1.7)*(.5+1.*d1.r)*(1.-live)*(1.-f.a*.55);
  float hs=fract(vE.w*57.3+vE.z*.37),far=clamp(length((vW-uC)/uRes)*1.3,0.,1.); vec3 k=crack(side>.5?99.:(a.a-.5)*1.6,mix(2.4,1.1,far)*(.5+.7*hs)); k.y*=.35+.65*hs*(1.-far*.6); float dec=live>.5?exp(-uT*3.):1.; c=mix(c,vec3(.92,.99,1.),clamp(k.z*.42+smoothstep(26.,0.,vE.x)*k.y*.20,0.,1.)*(1.-side)); c+=(mix(uCol,vec3(1.,.95,.85),.45)*k.x*1.3+uCol*uCol*k.y*.42)*uK*dec*(1.-side)*mix(1.,.45,far);
  if(live>.5&&side<.5){ float sd=vM.y; c=c*(.75+.9*fract(sd*17.))+vec3(.03,.16,.26)*fract(sd*5.); float sw=vW.x*.7+vW.y*.5+sd*300.+uT*120.; c+=vec3(.55,.85,1.)*(smoothstep(.93,1.,sin(sw*.035))*.45+smoothstep(.97,1.,sin(sw*.06+1.))*.3)+vec3(.8,.95,1.)*pow(nh,30.)*.45; c+=vec3(.75,.95,1.)*smoothstep(3.2,.4,vE.x)*.8; c+=vec3(.45,.78,1.)*smoothstep(20.,0.,vE.x)*.10; }
  if(side>.5){ c=mix(c,vec3(.55,.88,1.),.35)+vec3(.8,.96,1.)*pow(nh,8.)*.7+vec3(.05,.12,.16); }
  c+=uCol*vM.w*live*.08; c*=mix(1.06,.62,smoothstep(.45,1.1,length((vW-uC)/uRes)*1.3)); c=tone(c,1.35);
  gl_FragColor=vec4(c,1.)*vM.z;
}`,
    glass: `${UNI}${FCOM}
void main(){
  if(vM.z<=.003) discard;
  float side=step(.5,vM.x),live=step(0.,uT); vec4 nn=texture2D(uN,wuv(vW)); vec2 t=nn.xy*2.-1.;
  vec2 q=(vW-uRes*.5)/uRes; vec3 n=normalize(vX*(t.x+q.x*.55)+vY*(t.y+q.y*.55)+vZ);
  vec2 par=uPar*(1.-uStill); vec2 su=vW+par*30.+n.xy*(live>.5?46.:10.); vec4 s=texture2D(uA,wuv(su)),s2=texture2D(uA,wuv(vW*.72+uRes*.13+par*64.+n.xy*20.));
  float tw=.72+.5*sin(uNow*2.6+vW.x*.11+vW.y*.07); vec3 c=s.rgb*(1.+s.a*tw)+s2.a*vec3(.5,.65,1.)*.45*tw;
  float rr=length(vW-uC); c+=uCol*uCol*exp(-rr/(60.+uK*uRes.x*.22))*(.08+uK*.55)*(1.-live)*(.35+s.b*2.6);
  /* 屈折: 色ごとに ずれて見える */
  vec2 rf=n.xy*(live>.5?95.:16.); vec2 sp=scr(); vec4 fr=foe(sp+rf*1.),fg=foe(sp+rf*1.14),fb=foe(sp+rf*1.3); vec3 fo=vec3(fr.r,fg.g,fb.b); float fa=fg.a;
  c=mix(c,fo*(live>.5?vec3(.82,.92,1.15):vec3(.35,.5,1.)),fa*(live>.5?.80:.10+.34*uK*uK));
  /* 窓の映りこみ */
  vec3 V=vec3(0.,0.,1.),L=normalize(vec3(uLight,380.)-vP),Hv=normalize(L+V); float nh=max(dot(n,Hv),0.);
  float bandp=vW.x*.8+vW.y*.6+n.x*420.+par.x*160.; float gl=smoothstep(.0,.05,sin(bandp/uRes.y*5.2-.8)-.86)+.5*smoothstep(0.,.04,sin(bandp/uRes.y*5.2-1.45)-.93); c+=vec3(.42,.58,.85)*gl*.17;
  c+=vec3(.8,.9,1.)*(pow(nh,160.)*.8*(live>.5?.2+s.b*2.:1.)+pow(nh,20.)*.07);
  /* 星座の線 */
  float al=clamp(vE.y/max(vE.z,1.),0.,1.),K=live>.5?1.2:uK*1.06; float r=(K-vE.w)/.11; float on=smoothstep(0.,.10,r-al)*(1.-side); float dh=length(vec2(vE.x,(r-al)*vE.z)); float head=smoothstep(.0,.3,r)*smoothstep(1.15,.95,r)*(1.-side)*(1.-live);
  float hs=fract(vE.w*57.3+vE.z*.37); float e=vE.x,g=clamp((K-vE.w)*1.9,0.,1.); float dec=live>.5?exp(-uT*2.2):1.; vec3 lc=mix(vec3(.66,.86,1.),uCol,.42);
  float gap=live>.5?1.:smoothstep(7.,13.,min(vE.y,vE.z-vE.y));
  c+=(vec3(.95,.98,1.)*smoothstep(1.+hs*1.5*g,.1,e)*gap*(.45+.75*hs)+lc*lc*exp(-e/(2.+g*4.))*(.14+.50*g)*(.25+.75*hs))*on*dec*mix(1.,.5,smoothstep(.25,.8,length((vW-uC)/uRes))); c+=(vec3(1.)*exp(-dh/3.)*1.8+lc*exp(-dh/7.)*.8)*head;
  float d0=length(vec2(e,vE.y)),d1=length(vec2(e,vE.z-vE.y)); float dv=length((vW-uC)/(uRes*.5))*.62; float s0=smoothstep(-.02,.10,K-dv-.06),s1=s0; vec3 sc=mix(vec3(1.,.97,.88),uCol,.18);
  float st0=(1.6/(1.+d0*d0*.16)+exp(-d0/10.)*.55),st1=(1.6/(1.+d1*d1*.16)+exp(-d1/10.)*.55); c+=(sc*(st0*(.34+s0*.9)+st1*(.34+s1*.9)))*(1.-side)*(1.-live*.6)*dec;
  /* 割れた板の ふち */
  if(live>.5){ float ed=smoothstep(3.2,.3,e)*(1.-side); vec3 pr=.55+.45*cos(6.283*(vec3(0.,.33,.67)+al*.9+n.x*1.5+vM.y)); c+=ed*pr*1.1+smoothstep(12.,0.,e)*(1.-side)*pr*.09; c+=side*(vec3(.35,.65,1.)*.45+pr*.35);
    float fre=pow(1.-clamp(abs(n.z),0.,1.),1.6); c+=vec3(.40,.62,1.)*fre*.55; c+=vec3(.8,.9,1.)*pow(nh,40.)*.28; c+=uCol*vM.w*.12; c+=vec3(.012,.03,.09); }
  c*=1.-.6*smoothstep(.35,1.05,length(q)*1.35)*(1.-live*.7); c=tone(c,1.45);
  gl_FragColor=vec4(c,1.)*vM.z;
}`,
};
/** 紙の動き。aN = 紙の中の位置 u,v / 種類(0 封の紙 2 影 3 嵐の紙) / 裂け目の左右 */
const PAPER_VS = `${UNI}${PROJ}
attribute vec3 aP,aA; attribute vec4 aN,aC,aV;
varying vec2 vW,vU; varying vec4 vS,vM; varying vec3 vN,vP;
void main(){
  float d=aC.z,seed=aC.w,type=aN.z,sd=aN.w,live=step(0.,uT),ins=step(d,uR); float ca=cos(aA.x),sa=sin(aA.x);
  vec2 l=aP.xy,uv=aN.xy; vec2 r=vec2(l.x*ca-l.y*sa,l.x*sa+l.y*ca); vec2 w0=aC.xy+r; vW=w0; vU=uv;
  float near=clamp(1.-d/(uK*1.5+.01),0.,1.)*(1.-uStill),cr=pow(abs(uv.x-.5)*2.,3.)*pow(abs(uv.y-.5)*2.,3.); float gone=1.,t2=0.; vec3 P; vec3 n=vec3(0.,0.,1.);
  if(type<2.5){
    if(type>1.5) cr=0.; float z=aP.z+near*cr*(26.+34.*aV.x)*(.75+.25*sin(uNow*7.+seed*30.))*(1.-live); n=normalize(vec3(-near*cr*sign(uv.x-.5)*1.1,-near*cr*sign(uv.y-.5)*1.1,1.));
    float ty=max(uT-clamp(w0.y/uRes.y,0.,1.)*.10,0.)*live*(1.-uStill),op=(1.-exp(-ty*10.)),dx=abs(w0.x-uC.x); float pw=.45+.55*uPow;
    P=vec3(w0,z); P.x+=sd*op*(58.+uRes.x*.10)*pw*exp(-dx/(uRes.x*.42)); P.z+=op*210.*pw*exp(-dx/95.); n=normalize(n+vec3(-sd*op*1.5*exp(-dx/95.),0.,0.));
    t2=max(uT-(ins>.5?.10+aV.y*.24+d*.10:.46+aV.y*.25),0.)*live;
    if(type>1.5) gone=1.-live;
  } else { t2=max(uT-.02-aV.w*aV.w*.40,0.)*live; P=vec3(aC.xy+r,-30.); gone=step(.0001,t2)*smoothstep(0.,.015,t2); }
  if(t2>0.){
    float q=(1.-exp(-1.5*t2))/1.5,str=type>2.5?.55+uPow*.65:mix(.35,.6+uPow*.6,ins); vec3 v=vec3(sd*((type>2.5?560.:260.)+1250.*aV.x)*str*clamp(uRes.x/470.,1.,2.6),(aV.y-.60)*1350.*str,(aV.z-(type>2.5?.12:.3))*(type>2.5?1250.:900.));
    vec3 off=v*q; off.y+=230.*t2*t2; off.x+=sin(t2*5.+seed*20.)*38.*t2; off.y+=sin(t2*7.+seed*33.)*26.*t2;
    float bend=min(1.,t2*6.); float bz=sin(uv.x*3.6+t2*13.+seed*20.)*aA.y*.13*bend+cos(uv.y*3.+t2*10.+seed*9.)*aA.z*.09*bend; vec3 ln=normalize(vec3(-cos(uv.x*3.6+t2*13.+seed*20.)*.47*bend,sin(uv.y*3.+t2*10.+seed*9.)*.27*bend,1.));
    vec3 ax=normalize(vec3(aV.x-.5,aV.w-.4,(aV.z-.5)*.7)+.01); float an=t2*(3.+8.*aV.y)*sign(aV.z-.5); vec3 c=vec3(aC.xy,P.z); vec3 loc=rot(vec3(P.xy-c.xy,bz),ax,an); P=c+loc+off; n=rot(normalize(ln+vec3(n.xy,0.)),ax,an);
  }
  if(uStill>.5){ P=vec3(w0,aP.z); if(type>1.5) gone*=1.-live; else gone=uT<0.?1.:1.-smoothstep(0.,.5,uT); }
  vP=P; vN=n; vS=vec4(type,seed,sd,t2); vM=vec4(aA.y,aA.z,gone*(1.-uEnd),d); gl_Position=gone<=0.?vec4(2.,2.,2.,1.):proj(P);
}`;
const PAPER_FS = `${UNI}
varying vec2 vW,vU; varying vec4 vS,vM; varying vec3 vN,vP; uniform sampler2D uA,uN,uInk;
float tear(float y){ return uC.x+sin(y*.021)*15.+sin(y*.067+1.)*7.+sin(y*.19)*3.; }
void main(){
  float type=vS.x,seed=vS.y,live=step(0.,uT); if(vM.z<=.003) discard;
  vec2 sz=vM.xy,e2=min(vU,1.-vU)*sz; float ed=min(e2.x,e2.y);
  if(type>1.5&&type<2.5){ float s=smoothstep(0.,22.,ed); s*=s; float hr=length((vW-uC)/vec2(1.,1.06))/(min(uRes.x,uRes.y*.62)*.5); float hb=texture2D(uA,(vW+uM)/(uRes+2.*uM)).b; if(uK>.03) s*=smoothstep(-.02,.16,hr-(uK*uK*.52-.03)-(hb-.5)*.42*(.4+uK)); if(s<.02) discard; gl_FragColor=vec4(.05,.035,.03,1.)*s*.62*vM.z; return; }
  vec2 tu=fract(vec2(seed*3.7,seed*8.3))*.5+vU*sz/(uRes+2.*uM)*.5; vec4 a=texture2D(uA,tu*vec2(1.)),nn=texture2D(uN,tu); vec4 g=texture2D(uA,(vW+uM)/(uRes+2.*uM));
  float td=(vW.x-tear(vW.y))*vS.z; if(type<.5&&live>.5&&td<-(g.a-.5)*3.) discard;
  float r=length((vW-uC)/vec2(1.,1.06))/(min(uRes.x,uRes.y*.62)*.5),K=uK; float n=g.b;
  /* まん中から 焼け抜ける。重なった紙は 上から順に抜ける */
  float hole=type<.5?r-(K*K*.52-.03)-(n-.5)*.42*(.4+K)+(1.-clamp(seed,0.,1.))*0.:9.; float edge=type<.5?ed-smoothstep(vM.w*.62-.04,vM.w*.62+.5,K)*(8.+30.*n)*step(.02,K)+(1.-K)*1.:60.;
  float h=min(hole*150.,edge*1.2); if(h<0.&&K>.03) discard; float burn=K>.03?1.:0.;
  vec3 N=normalize(vN+vec3((nn.xy*2.-1.)*.9,0.)); if(!gl_FrontFacing&&type>2.5) N=normalize(vec3(N.xy,abs(N.z)));
  vec3 L=normalize(vec3(uLight,300.)-vP); float dif=abs(dot(N,L))*.75+max(dot(N,L),0.)*.25; float dd=length(vec3(uLight,300.)-vP),att=1./(1.+dd*dd/(uRes.y*uRes.y*.75));
  vec3 pap=mix(vec3(.93,.915,.875),vec3(1.,.992,.965),a.r); pap*=.93+.10*fract(seed*5.1); vec3 c=pap*(vec3(.23,.26,.36)+vec3(1.25,1.10,.86)*dif*dif*att*1.1+(type>2.5?.34:0.));
  c*=1.-.10*smoothstep(12.,0.,ed); c+=smoothstep(1.6,.2,ed)*.10;
  /* うしろの熱で 紙が透ける */
  float warm=exp(-max(r-K*.35,0.)*2.6)*K*(1.-live); c=mix(c,c*vec3(1.,.72,.40)+uCol*.26,warm*.72);
  /* 封の円 */
  if(type<.5){ vec2 ce=(vU-vec2(.5,.80))*sz; float rr=length(ce),R=min(sz.x,sz.y)*.115; vec2 sq=abs(ce); float bx=max(sq.x*1.25,sq.y); float em=smoothstep(2.2,.6,abs(rr-R))+smoothstep(1.1,.2,abs(rr-R*.80))*.7+smoothstep(1.7,.4,abs(bx-R*.46)); c*=1.-min(em,1.)*vec3(.22,.42,.44)*(.55+.45*a.b)*(1.-smoothstep(vM.w*.5,vM.w*.5+.2,K)); }
  /* 言葉の墨が にじみ出る */
  vec2 iu=(vU-vec2(.07,.30))/vec2(.86,.86*sz.x*.27/sz.y); float ok=step(0.,iu.x)*step(iu.x,1.)*step(0.,iu.y)*step(iu.y,1.); vec4 ik=texture2D(uInk,clamp(iu,0.,1.)); float reach=smoothstep(vM.w*.50-.05,vM.w*.50+.30,K); float it=mix(1.15,.42,reach); float ink=smoothstep(it-.10,it+.10,ik.a+(n-.5)*.5*ik.a)*ok*step(.01,reach)*step(type,.5);
  float fly=smoothstep(.02,.28,vS.w); c=mix(c,vec3(.105,.06,.045),ink*.93*(1.-fly)); c+=vec3(1.,.70,.22)*ink*(fly*(1.-fly)*5.+live*.5*(1.-fly)); float halo=smoothstep(.02,.6,ik.a)*ok*reach*step(type,.5)*(1.-fly); c=mix(c,c*vec3(.93,.80,.62),halo*.75);
  if(burn>.5){ float ch=smoothstep(26.,3.,h),bl=smoothstep(8.,1.,h); c=mix(c,c*vec3(.62,.40,.22),ch*.85); c=mix(c,vec3(.045,.025,.02),bl*.96); float em=smoothstep(5.5,.4,h)*(.6+.4*sin(uNow*17.+n*40.+seed*9.)); float cool=live>.5?exp(-uT*1.6):1.; c+=(vec3(1.,.42,.08)*1.5+uCol*.35)*em*cool+vec3(1.,.9,.55)*smoothstep(2.4,0.,h)*.9*cool; }
  if(type<.5&&live>.5){ float tf=smoothstep(11.,0.,td+(g.a-.5)*8.); c=mix(c,vec3(1.15,1.1,1.),tf*.8); c+=mix(uCol,vec3(1.,.85,.5),.5)*exp(-td/70.)*exp(-uT*4.)*1.2; }
  if(type>2.5||vS.w>0.){ vec3 B=normalize(vec3(uC,-80.)-vP); c+=mix(uCol,vec3(1.,.82,.45),.6)*max(-dot(N,B)*.3+.25,0.)*exp(-uT*2.2)*.75; }
  c*=1.-.42*smoothstep(.45,1.1,length((vW-uC)/uRes)*1.3)*(1.-step(2.5,type)); { float m=max(max(c.r,c.g),max(c.b,.001)); c*=(1.-exp(-m*1.55))/m*1.06; } gl_FragColor=vec4(c,1.)*vM.z;
}`;
/** 壁の奥の光(uFront=0)と、手前の閃光・衝撃波(uFront=1)。足し算の光なので 後ろの魔物は隠れない */
const FX_VS = 'attribute vec2 aQ; varying vec2 vQ; void main(){ vQ=aQ; gl_Position=vec4(aQ,.9999,1.); }';
const FX_FS = `${UNI} uniform float uFront,uTear; varying vec2 vQ;
void main(){
  vec2 p=(vQ*vec2(.5,-.5)+.5)*uRes-uC-uShake; float r=length(p),a=atan(p.y,p.x),m=max(uRes.x,uRes.y); vec3 c=vec3(0.);
  float ray=.5+.5*sin(a*7.+uNow*.7)*sin(a*13.-uNow*1.1+1.)*sin(a*5.+2.); ray+=.35*sin(a*31.+uNow*.5)*sin(a*17.); ray=max(ray,0.);
  if(uFront<.5){
    if(uT<0.){ c=mix(uCol,vec3(1.,.96,.85),exp(-r/(26.+uK*90.)))*uK*(uTear>.5?.26:1.)*(exp(-r/(70.+uK*190.))*1.5+ray*exp(-r/(uK*m*.35+30.))*.55); }
    else { float q=exp(-uEl*3.4),q2=exp(-uEl*1.7); if(uTear>.5) { float x=abs(p.x); c+=mix(uCol,vec3(1.,.92,.7),.6)*exp(-x/(22.+uEl*330.))*exp(-uEl*5.)*1.5; }
      c+=mix(uCol,vec3(1.,.95,.8),exp(-r/90.))*(exp(-r/(m*.16))*q*.8*exp(-uEl*4.)+ray*ray*exp(-r/(m*.42))*q2*.55*smoothstep(20.,140.,r)*(.35+uPow*.65)); }
    c*=1.-uEnd*.6; gl_FragColor=vec4(c,clamp(max(c.r,max(c.g,c.b))*.25,0.,1.)); return;
  }
  float fl=exp(-uEl*24.)*(.30+.45*uPow)*(1.-uStill*.8); c+=mix(vec3(1.),uCol,.30)*fl*(.45+.75*exp(-r/(m*.30)));
  if(uStill<.5){ float R=uEl*m*1.75,w=10.+uEl*85.,b=(r-R)/w; c+=mix(uCol,vec3(1.),.45)*exp(-b*b)*exp(-uEl*5.)*.95*uPow; float R2=max(uEl-.30,0.)*m*1.2,b2=(r-R2)/26.; c+=uCol*exp(-b2*b2)*step(.30,uEl)*exp(-(uEl-.30)*6.)*.55*uPow; }
  gl_FragColor=vec4(c,0.);
}`;
/** 粒: 0 光 1 かけら 2 石 3 文字 4 火花 5 もや 6 しずく 7 星 */
const DOT_VS = `${UNI} attribute vec4 aS,aD; attribute vec3 aT; varying vec4 vD; varying vec3 vT; uniform float uMaxPt;
void main(){ vD=aD; vT=aT; vec2 q=(aS.xy-uRes*.5)*uZoom+uShake; gl_Position=vec4(q/(uRes*.5)*vec2(1.,-1.),0.,1.); gl_PointSize=min(aS.z*uDpr*uZoom,uMaxPt); }`;
const DOT_FS = `${UNI} varying vec4 vD; varying vec3 vT; uniform sampler2D uAtlas;
void main(){
  float ty=vD.x,al=vD.y; vec2 p=gl_PointCoord*2.-1.; float c=cos(vD.z),s=sin(vD.z); vec2 q=vec2(p.x*c+p.y*s,-p.x*s+p.y*c); float r=length(p); vec4 o=vec4(0.);
  if(ty<.5){ float g=exp(-r*r*5.)*smoothstep(1.,.7,r); o=vec4(mix(vT,vec3(1.),smoothstep(.45,0.,r)*.8)*g,g*.15); }
  else if(ty<1.5){ float k=max(abs(q.x)*.95+q.y*.35,max(abs(q.y)*1.05-q.x*.3,(abs(q.x)+abs(q.y))*.74)); float m=smoothstep(.80,.72,k); float sh=q.x*.4>q.y*.7+.06?1.25:q.y>.25?.45:.8; o=vec4(vT*sh,1.)*m; }
  else if(ty<2.5){ float hal=exp(-r*2.6)*.6*smoothstep(1.,.7,r); vec2 g=q*1.75; float k=abs(g.x)*1.2+abs(g.y); float m=smoothstep(1.02,.96,k); float top=step(abs(g.x)*.6+.30,-g.y+.0),f=g.x<-.28?.72:g.x>.28?.92:1.22; f=mix(f,1.55,top*step(k,.99)); f*=g.y>.25?.68+.3*step(0.,g.x):1.; vec3 gc=vec3(1.,.72,.20)*f+vec3(1.,.96,.8)*pow(max(1.-length(g-vec2(-.18,-.34))*2.6,0.),2.)*1.6; gc+=vec3(1.,.8,.3)*smoothstep(.12,0.,abs(k-.93))*.6;
    float sp=max(0.,1.-abs(p.x)*22.)*max(0.,1.-abs(p.y)*1.1)+max(0.,1.-abs(p.y)*22.)*max(0.,1.-abs(p.x)*1.1); sp*=.35+.65*pow(max(sin(uNow*4.+vD.w),0.),6.); o=vec4(gc*m+vec3(1.,.78,.3)*hal*(1.-m)+vec3(1.,.95,.8)*sp,max(m,hal*.15)); }
  else if(ty<3.5||(ty>4.5&&ty<5.5)){ float i=floor(vD.w+.5); vec2 u=(q*(ty<4.?.98:.7)*.5+.5); if(u.x<0.||u.x>1.||u.y<0.||u.y>1.) discard; float a=texture2D(uAtlas,(vec2(mod(i,8.),floor(i/8.))+clamp(u,.01,.99))/vec2(8.,4.)).a;
    if(ty<4.) { float g=smoothstep(.45,.62,a),ha=smoothstep(.0,.55,a); o=vec4(mix(vec3(1.,.66,.16),vec3(1.,.97,.78),smoothstep(.65,1.,1.-u.y*.6))*g*1.12+vec3(1.,.55,.10)*ha*(1.-g)*.75,max(g,ha*.25)); } else o=vec4(vT*a,a)*smoothstep(1.,.72,r); }
  else if(ty<4.5){ float g=max(0.,1.-abs(q.y)*11.)*max(0.,1.-abs(q.x)); o=vec4(mix(vT,vec3(1.),g*.7)*g*1.5,g*.2); }
  else if(ty<6.5){ vec2 g=vec2(p.x*2.4,p.y*1.15); float m=smoothstep(.95,.7,length(vec2(g.x*(1.4-.5*p.y),g.y))); float hi=smoothstep(.5,.1,length(p-vec2(-.08,.2))*2.2); o=vec4(vT*.55+hi*.9+.10,.75)*m; }
  else { float g=max(0.,1.-abs(q.x)*13.)*pow(max(0.,1.-abs(q.y)),2.)+max(0.,1.-abs(q.y)*13.)*pow(max(0.,1.-abs(q.x)),2.)+exp(-r*7.)*1.1; g*=smoothstep(1.,.8,r); o=vec4(mix(vT,vec3(1.),min(g,.85))*g,g*.12); }
  gl_FragColor=o*al;
}`;

/* ── 舞台 ─────────────────────────────── */

type Dot = { x: number; y: number; vx: number; vy: number; g: number; drag: number; s: number; grow: number; l: number; max: number; t: number; rot: number; vr: number; c: RGB; i: number; a: number };
type Gem = { x: number; y: number; d: number; a: number; dug: boolean; t: number; ph: number; got: boolean };
export type StageOpts = { kind: SmashKind; W: number; H: number; color: string; tone: string; gems: number; word: string; foe: string; foeSize: number; foeY: number; still: boolean; onWave: () => void; onGem: () => void };
export type Stage = {
    /** この強さで壊すと 手に入る石の数。壊し始める */
    fire: (k: number) => number;
    /** 1コマ描く。揺れ(px)と、壊れてからの時間(秒)を返す */
    draw: (dt: number, k: number) => { sx: number; sy: number; el: number };
    /** ひびが1段すすんだ */
    step: (n: number) => void;
    point: (x: number, y: number) => void;
    dispose: () => void;
    /** 壊れてから 終わるまでの秒数 */
    secs: number;
};

const ROCK_TONE: Record<string, [string, string, string]> = { default: ['#7A6248', '#33281F', '#C2A680'], cave: ['#4E5F7A', '#1D2433', '#9DB4D6'] };
const hex = (s: string): RGB => {
    let v = s; if (!/^#[0-9a-f]{6}$/i.test(v)) { const g = document.createElement('canvas').getContext('2d'); if (g) { g.fillStyle = '#F6C85F'; g.fillStyle = s; v = String(g.fillStyle); } }
    const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(v); return m ? [parseInt(m[1], 16) / 255, parseInt(m[2], 16) / 255, parseInt(m[3], 16) / 255] : [.96, .78, .37];
};
/** 粒の色と 時間の止まり方 */
const LOOK: Record<SmashKind, { chip: RGB[]; puff: RGB; secs: number; warp: (el: number, pow: number) => number }> = {
    rock: { chip: [[.62, .50, .36], [.42, .33, .25], [.80, .69, .52]], puff: [.56, .47, .37], secs: 1.5, warp: (e, p) => e < .06 ? 1 : e < .10 + p * .06 ? .05 : 1 },
    ice: { chip: [[.42, .78, 1], [.28, .62, .92], [.70, .93, 1]], puff: [.74, .90, .98], secs: 1.5, warp: (e, p) => e < .06 ? 1 : e < .10 + p * .05 ? .05 : e < .45 ? .75 : 1 },
    paper: { chip: [[1, .55, .15], [1, .78, .35], [.2, .12, .1]], puff: [.86, .80, .70], secs: 1.65, warp: (e, p) => e < .05 ? 1 : e < .08 + p * .035 ? .05 : 1 },
    glass: { chip: [[.30, .52, .95], [.42, .72, 1], [.50, .42, .95]], puff: [.30, .42, .70], secs: 1.75, warp: (e, p) => e < .06 ? 1 : e < .16 + p * .25 ? .035 : 1.12 },
};

function sheets(G: Geo): { v: number[]; n: number } {
    const v: number[] = [], M = 40, w = G.W + M * 2, h = G.H + M * 2;
    let layer = 0, n = 0;
    const quad = (cx: number, cy: number, sw: number, sh: number, ro: number, nu: number, nv: number, type: number, side: number, z: number, seed: number, d: number, r: number[]) => {
        const pt = (i: number, j: number) => { const u = i / nu, q = j / nv; v.push((u - .5) * sw, (q - .5) * sh, z, u, q, type, side, cx, cy, d, seed, r[0], r[1], r[2], r[3], ro, sw, sh); };
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { pt(i, j); pt(i + 1, j); pt(i + 1, j + 1); pt(i, j); pt(i + 1, j + 1); pt(i, j + 1); }
    };
    const sheet = (cx: number, cy: number, sw: number, sh: number, ro: number) => {
        const z = layer++ * 1.7 - 60, seed = rnd(), d = dist01(G, cx, cy), r = [rnd(), rnd(), rnd(), rnd()], ext = (Math.abs(Math.cos(ro)) * sw + Math.abs(Math.sin(ro)) * sh) / 2 + 26; n++;
        quad(cx + 5, cy + 9, sw + 26, sh + 26, ro, 1, 1, 2, 1, z - .8, seed, d, r);
        const sides = cx + ext < G.cx ? [-1] : cx - ext > G.cx ? [1] : [-1, 1];
        for (const s of sides) quad(cx, cy, sw, sh, ro, 6, 7, 0, s, z, seed, d, s > 0 ? r : [r[1], r[2], r[0], r[3]]);
    };
    const s = Math.sqrt(w * h / 26), nx = Math.max(2, Math.round(w / s / .82)), ny = Math.max(3, Math.round(h / s * .82)), cw = w / nx, ch = h / ny, spots: V2[] = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) spots.push([i, j]);
    spots.sort(() => rnd() - .5);
    for (const [i, j] of spots) sheet(-M + (i + .5) * cw, -M + (j + .5) * ch, cw * 1.5, ch * 1.45, (rnd() - .5) * .16);
    for (let i = 0; i < 17; i++) { const a = i / 17 * TAU + rnd() * .5, r = .35 + rnd() * .62, sw = Math.min(cw, 210) * (1.05 + rnd() * .3); sheet(G.cx + Math.cos(a) * G.W * .5 * r, G.cy + Math.sin(a) * G.H * .55 * r, sw, sw * 1.36, (rnd() - .5) * .75); }
    { const sw = Math.min(cw * 1.35, 270); sheet(G.cx + 6, G.cy + 8, sw, sw * 1.3, -.07); }
    const big = clamp(Math.sqrt(G.W * G.H) / 580, 1, 1.7);
    for (let i = 0; i < 235; i++) { const sw = (24 + rnd() * 46) * big; const sd = rnd() < .5 ? -1 : 1; quad(G.cx + sd * (G.W * .03 + rnd() * G.W * .10), G.H * (.05 + rnd() * .90), sw, sw * 1.38, (rnd() - .5) * 2, 3, 2, 3, sd, 0, rnd(), 0, [rnd(), rnd(), rnd(), rnd()]); }
    return { v, n };
}

/** かけらを 厚みのある形にして 並べる。順は aP3 aN4 aC4 aV4 aA3 aE4 = 22 */
function chunks(cells: Cell[], thick: number, taper: number): number[] {
    const v: number[] = [];
    for (const c of cells) {
        const seed = rnd(), r = [rnd(), rnd(), rnd()], ax = [rnd() - .5, rnd() - .5, (rnd() - .5) * .5], th = thick * (.65 + rnd() * .7);
        const put = (x: number, y: number, z: number, nx: number, ny: number, nz: number, side: number, e: number, al: number, len: number, thr: number) => { v.push(x, y, z, nx, ny, nz, side, c.cx, c.cy, c.d, seed, c.a, r[0], r[1], r[2], ax[0], ax[1], ax[2], e, al, len, thr); };
        c.edges.forEach(E => {
            const p = E.flip ? E.b : E.a, q = E.flip ? E.a : E.b, ex = q[0] - p[0], ey = q[1] - p[1], len = Math.hypot(ex, ey) || 1, ux = ex / len, uy = ey / len, ox = c.cx - p[0], oy = c.cy - p[1], al = ox * ux + oy * uy, h = Math.abs(ox * uy - oy * ux);
            const ax0 = p[0] - c.cx, ay0 = p[1] - c.cy, bx = q[0] - c.cx, by = q[1] - c.cy, k = taper;
            put(0, 0, 0, 0, 0, 1, 0, h, al, len, E.thr); put(ax0, ay0, 0, 0, 0, 1, 0, 0, 0, len, E.thr); put(bx, by, 0, 0, 0, 1, 0, 0, len, len, E.thr);
            let nx = uy, ny = -ux; if (nx * (ax0 + bx) + ny * (ay0 + by) < 0) { nx = -nx; ny = -ny; }
            const sl = (1 - k) * h / th, nl = Math.hypot(1, sl), sx = nx / nl, sy = ny / nl, sz = -sl / nl;
            const S = (x: number, y: number, z: number, a2: number) => put(x, y, z, sx, sy, sz, 1, z ? th : 0, a2, len, E.thr);
            S(ax0, ay0, 0, 0); S(bx, by, 0, len); S(bx * k, by * k, -th, len); S(ax0, ay0, 0, 0); S(bx * k, by * k, -th, len); S(ax0 * k, ay0 * k, -th, 0);
            put(0, 0, -th * 1.12, 0, 0, -1, 1, th, 0, len, E.thr); put(ax0 * k, ay0 * k, -th, 0, 0, -1, 1, th, 0, len, E.thr); put(bx * k, by * k, -th, 0, 0, -1, 1, th, len, len, E.thr);
        });
    }
    return v;
}

/** 文字とけむりの型紙。0〜2 もや、3〜 文字 */
function atlas(chars: string[]): HTMLCanvasElement {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d')!;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 26; j++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * 34, R = 12 + rnd() * 20, x = i * 128 + 64 + Math.cos(a) * r, y = 64 + Math.sin(a) * r, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, 'rgba(255,255,255,.20)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); }
    g.font = 'italic 900 84px "Arial Black", Impact, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    chars.forEach((ch, n) => { const i = n + 3, x = (i % 8) * 128 + 64, y = Math.floor(i / 8) * 128 + 66; g.save(); g.shadowColor = 'rgba(255,255,255,.8)'; g.shadowBlur = 16; g.fillStyle = 'rgba(255,255,255,1)'; g.fillText(ch, x, y); g.restore(); });
    return c;
}
function inkCanvas(word: string): HTMLCanvasElement {
    const c = document.createElement('canvas'); c.width = 512; c.height = 138; const g = c.getContext('2d')!; let s = 104; const f = () => { g.font = `italic 700 ${s}px Georgia, "Times New Roman", serif`; };
    f(); while (s > 22 && g.measureText(word).width > 476) { s -= 4; f(); }
    // 色(白)= くっきりした字、濃さ = にじんだ字
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 20; g.fillText(word, 256, 71); g.shadowBlur = 0; g.fillText(word, 256, 71); return c;
}

export function makeStage(cv: HTMLCanvasElement, o: StageOpts): Stage {
    const { kind, W, H, still } = o, G: Geo = { W, H, cx: W / 2, cy: H * .45 }, col = hex(o.color), look = LOOK[kind], tone = (ROCK_TONE[o.tone] || ROCK_TONE.default).map(hex) as [RGB, RGB, RGB];
    const cells = kind === 'paper' ? [] : kind === 'ice' ? iceCells(G) : kind === 'glass' ? glassCells(G) : rockCells(G);
    const dots: Dot[] = [], MAXD = 330, gems: Gem[] = [], chars = Array.from(new Set(Array.from(o.word.replace(/\s/g, '')))).slice(0, 26);
    // 石は、指とボタンと言葉に隠れない所へ埋める
    for (let i = 0; i < o.gems; i++) {
        let best: V2 = [W * .5, H * .6], far = -1;
        for (let n = 0; n < 40; n++) { const x = W * (.12 + rnd() * .76), y = H * (rnd() < .4 ? .10 + rnd() * .15 : .47 + rnd() * .27), d = dist01(G, x, y); if (d < .25 || d > 1.0) continue; const m = Math.min(300, ...gems.map(q => Math.hypot(q.x - x, q.y - y))); if (m > far) { far = m; best = [x, y]; } }
        gems.push({ x: best[0], y: best[1], d: dist01(G, best[0], best[1]), a: Math.atan2(best[1] - G.cy, best[0] - G.cx), dug: false, t: -.22 - i * .09, ph: rnd() * 6, got: false });
    }
    const add = (d: Partial<Dot>) => { if (dots.length >= MAXD) return; const l = d.l ?? .6; dots.push({ x: G.cx, y: G.cy, vx: 0, vy: 0, g: 0, drag: 0, s: 6, grow: 0, l, max: l, t: 0, rot: rnd() * TAU, vr: 0, c: col, i: 0, a: 1, ...d }); };
    let now = 0, k = 0, T = -1, el = -1, R = 0, pow = 0, shake = 0, wave = false, zoom = 1, lx = W * .28, ly = H * .16, px = 0, py = 0, tx = 0, ty = 0, touched = false, dead = false, spark = 0;
    const chips: RGB[] = kind === 'rock' ? [tone[0], tone[1], tone[2]].map(c => c.map(v => Math.min(1, v * 1.15)) as RGB) : look.chip, puff: RGB = kind === 'rock' ? tone[0].map(v => v * .7 + .22) as RGB : look.puff, chip = () => chips[Math.floor(rnd() * chips.length)];
    const step = (n: number) => {
        shake = Math.max(shake, (kind === 'rock' ? 3 : 1.2) + n * (kind === 'rock' ? 1.6 : kind === 'glass' ? .5 : .9)); if (still) return;
        for (let i = 0; i < 7 + n * 2; i++) {
            const a = rnd() * TAU, r = (.2 + rnd() * .8) * n / 6, x = G.cx + Math.cos(a) * r * W * .5, y = G.cy + Math.sin(a) * r * H * .42;
            if (kind === 'rock') add({ x, y, vx: (rnd() - .5) * 120, vy: -rnd() * 120, g: 900, s: 5 + rnd() * 11, l: .8, t: 1, vr: (rnd() - .5) * 14, c: chip() });
            else if (kind === 'ice') add(i % 3 ? { x, y, vy: 30, g: 700, s: 9 + rnd() * 9, l: .9, t: 6, rot: 0, c: [.7, .92, 1] } : { x, y, vx: (rnd() - .5) * 60, vy: -40 - rnd() * 40, s: 70 + rnd() * 60, grow: 60, l: .8, t: 5, c: [.8, .93, 1], i: Math.floor(rnd() * 3), a: .30 });
            else if (kind === 'paper') add({ x, y, vx: (rnd() - .5) * 70, vy: -60 - rnd() * 130, g: -60, s: 4 + rnd() * 7, l: .9, t: 0, c: rnd() < .4 ? col : [1, .5, .12] });
            else add({ x, y, vx: (rnd() - .5) * 30, vy: (rnd() - .5) * 30, s: 14 + rnd() * 26, l: .55, t: 7, rot: 0, c: rnd() < .5 ? col : [.8, .92, 1] });
        }
    };
    const fire = (kk: number) => {
        pow = kk; R = .35 + kk * 1.5; T = 0; el = 0; k = kk; shake = still ? 0 : 10 + kk * 24; zoom = still ? 1 : 1 + .05 * kk;
        let dug = 0; for (const q of gems) if (q.d < R) { q.dug = true; dug++; }
        if (still) return dug;
        const n = Math.round(40 + 90 * kk), f0 = Math.sqrt(W * H) / 570;
        for (let i = 0; i < n; i++) {
            const a = rnd() * TAU, f = (160 + rnd() * 820) * (.5 + kk * .6) * f0, vx = Math.cos(a) * f, vy = Math.sin(a) * f;
            if (kind === 'paper') add({ x: tearX(rnd() * H), y: rnd() * H, vx: vx * .8, vy: vy * .5 - 90, g: 120, drag: 1.4, s: 4 + rnd() * 9, l: .5 + rnd() * .8, t: rnd() < .75 ? 0 : 4, rot: a, c: rnd() < .35 ? col : [1, .62, .2] });
            else if (i % 4 === 0) add({ vx: vx * 1.25, vy: vy * 1.25, g: 200, drag: 1.2, s: 26 + rnd() * 50, l: .3 + rnd() * .35, t: 4, rot: a, c: rnd() < .5 ? col : [1, .97, .88] });
            else if (kind === 'glass') add({ x: G.cx + (rnd() - .5) * W * R * .8, y: G.cy + (rnd() - .5) * H * R * .7, vx: vx * .3, vy: vy * .3, g: 1100, s: 6 + rnd() * 20, l: .9 + rnd() * .8, t: rnd() < .5 ? 7 : 1, vr: (rnd() - .5) * 14, c: chip() });
            else add({ x: G.cx + Math.cos(a) * (30 + rnd() * W * .22), y: G.cy + Math.sin(a) * (30 + rnd() * W * .22), vx, vy: vy - 140, g: kind === 'ice' ? 700 : 1300, drag: .3, s: 5 + rnd() * (kind === 'rock' ? 20 : 13), l: .6 + rnd() * .8, t: 1, vr: (rnd() - .5) * 18, c: chip() });
        }
        for (let i = 0; i < 12; i++) { const a = rnd() * TAU, f = (60 + rnd() * 260) * f0; add({ x: G.cx + Math.cos(a) * W * .2, y: G.cy + Math.sin(a) * W * .2, vx: Math.cos(a) * f, vy: Math.sin(a) * f, drag: 2, s: 110 + rnd() * 90, grow: 190, l: .55 + rnd() * .5, t: 5, vr: (rnd() - .5), c: puff, i: Math.floor(rnd() * 3), a: kind === 'glass' ? .16 : kind === 'paper' ? .16 : .34 }); }
        if (kind === 'paper' && kk > .4) {
            // 封じられていた言葉が、金の字になって流れ出す
            const w = Array.from(o.word.replace(/\s/g, ''));
            for (let i = 0; i < 46; i++) { const ch = chars.indexOf(w[i % w.length]); if (ch < 0) continue; const s = rnd() < .5 ? -1 : 1, u = rnd(); add({ x: G.cx + (rnd() - .5) * 30, y: G.cy + (rnd() - .5) * H * .55, vx: s * (90 + 640 * u) * f0, vy: (-430 + rnd() * 470) * f0, g: -60, drag: 1.5, s: (26 + rnd() * 40) * Math.min(1.5, f0), grow: 14, l: .8 + rnd() * .75, t: 3, rot: (rnd() - .5) * .7, vr: (rnd() - .5) * 1.6, i: ch + 3 }); }
        }
        return dug;
    };
    const tearX = (y: number) => G.cx + Math.sin(y * .021) * 15 + Math.sin(y * .067 + 1) * 7;
    const second = () => {
        shake = Math.max(shake, 7 + pow * 13); o.onWave(); if (still) return;
        for (let i = 0; i < 40; i++) {
            const x = rnd() * W, up = rnd() * H * .5;
            if (kind === 'rock') add({ x, y: H - 10, vx: (rnd() - .5) * 340, vy: -160 - rnd() * 420, g: 1300, s: 5 + rnd() * 14, l: .8, t: 1, vr: (rnd() - .5) * 16, c: chip() });
            else if (kind === 'ice') add({ x, y: up, vx: (rnd() - .5) * 90, vy: 40 + rnd() * 120, g: 260, s: 5 + rnd() * 16, l: 1, t: rnd() < .5 ? 7 : 1, vr: 4, c: chip() });
            else if (kind === 'glass') add({ x, y: up, vx: (rnd() - .5) * 60, vy: rnd() * 160, g: 1500, s: 8 + rnd() * 22, l: 1, t: rnd() < .6 ? 7 : 1, vr: 5, c: chip() });
            else add({ x, y: H * rnd(), vx: (rnd() - .5) * 200, vy: -90 - rnd() * 190, s: 4 + rnd() * 8, l: 1, t: 0, c: rnd() < .4 ? col : [1, .7, .25] });
        }
        for (let i = 0; i < 7; i++) add({ x: W * (i + .5) / 7, y: kind === 'rock' ? H - 30 : H * .5 + rnd() * H * .4, vx: (rnd() - .5) * 120, vy: -40 - rnd() * 60, drag: 1.4, s: 130 + rnd() * 80, grow: 130, l: .75, t: 5, c: puff, i: i % 3, a: kind === 'rock' || kind === 'ice' ? .42 : .16 });
    };
    /** 時間・粒・揺れを すすめる(描き方に関係なく同じ) */
    const advance = (dt: number, kk: number) => {
        now += dt; shake *= Math.pow(.0018, dt); zoom += (1 - zoom) * Math.min(1, dt * 7); let sd = dt;
        if (T < 0) { k = kk; spark += dt * (kk > .02 ? 6 + kk * 34 : 0);
            while (spark > 1 && !still) { spark -= 1; const a = rnd() * TAU, r = kk * (.15 + rnd() * .5), x = G.cx + Math.cos(a) * r * W * .5, y = G.cy + Math.sin(a) * r * H * .4;
                if (kind === 'ice') { add(rnd() < .55 ? { x, y: y + 20, vy: 40, g: 620, s: 8 + rnd() * 9, l: .9, t: 6, rot: 0, c: [.72, .93, 1] } : { x, y, vx: (rnd() - .5) * 30, vy: -50 - rnd() * 50, s: 60 + rnd() * 50, grow: 60, l: .7, t: 5, c: [.86, .95, 1], i: Math.floor(rnd() * 3), a: .2 }); }
                else if (kind === 'paper') add({ x, y, vx: (rnd() - .5) * 60, vy: -70 - rnd() * 170, g: -50, s: 3 + rnd() * 7, l: .9, t: 0, c: rnd() < .35 ? col : [1, .52, .14] });
                else { const far = 1.5 + rnd(); add({ x: G.cx + Math.cos(a) * W * .3 * far, y: G.cy + Math.sin(a) * W * .3 * far, vx: -Math.cos(a) * W * .6 * far, vy: -Math.sin(a) * W * .6 * far, s: kind === 'glass' ? 16 : 24, l: .42, t: kind === 'glass' ? 7 : 4, rot: kind === 'glass' ? 0 : a, c: rnd() < .6 ? col : [1, .95, .8] }); } } }
        else { el += dt; sd = dt * look.warp(el, pow); T += sd; if (!wave && T > (kind === 'glass' ? .34 : .30)) { wave = true; second(); } }
        for (let i = dots.length - 1; i >= 0; i--) { const d = dots[i]; d.l -= sd; if (d.l <= 0) { dots[i] = dots[dots.length - 1]; dots.pop(); continue; } const q = Math.exp(-d.drag * sd); d.vx *= q; d.vy = d.vy * q + d.g * sd; d.x += d.vx * sd; d.y += d.vy * sd; d.rot += d.vr * sd; d.s += d.grow * sd; }
        const idle = touched ? 0 : 1; px += (tx + Math.sin(now * .9) * .35 * idle - px) * Math.min(1, dt * 5); py += (ty + Math.cos(now * .7) * .3 * idle - py) * Math.min(1, dt * 5);
        lx = W * (.30 + px * .34 + Math.sin(now * .8) * .08); ly = H * (.17 + py * .16);
        for (const q of gems) if (T >= 0 && q.dug) { q.t += sd * 1.55; if (q.t >= 1 && !q.got) { q.got = true; o.onGem(); if (!still) for (let i = 0; i < 9; i++) { const a = rnd() * TAU; add({ x: G.cx, y: H * .13, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, drag: 3, s: 10 + rnd() * 18, l: .45, t: 7, rot: 0, c: [1, .85, .4] }); } } }
    };
    const gemAt = (q: Gem) => {
        if (T < 0) { const n = still ? 0 : Math.max(0, 1 - q.d / (k * 1.35 + .01)); return { x: q.x + Math.sin(now * 47 + q.ph) * n * 1.5, y: q.y, s: 46 + n * 14, a: 1, r: 0 }; }
        if (!q.dug) return { x: q.x, y: q.y + 500 * Math.max(0, T - .5) ** 2, s: 46, a: Math.max(0, 1 - Math.max(0, T - .4) * 2), r: 0 };
        const t = clamp(q.t, 0, 1), e = t * t, h = clamp(q.t + .25, 0, 1.25) / 1.25; return { x: q.x + Math.cos(q.a) * 46 * Math.sin(h * 3.14) + (G.cx - q.x) * e, y: q.y - Math.sin(h * 3.14) * 80 + (H * .13 - q.y) * e, s: 64 - 20 * e, a: t >= 1 ? 0 : 1, r: Math.sin(now * 5 + q.ph) * .35 };
    };
    const jolt = () => { const s = still || T < 0 && k <= 0 ? 0 : shake; return { sx: Math.sin(now * 71) * s * .7 + (rnd() - .5) * s * .5, sy: Math.cos(now * 83) * s * .7 + (rnd() - .5) * s * .5, el }; };
    const point = (x: number, y: number) => { touched = true; tx = clamp(x / W * 2 - 1, -1, 1); ty = clamp(y / H * 2 - 1, -1, 1); };
    const base = { fire, step, point, secs: look.secs };

    const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    let gl: WebGLRenderingContext | null = null;
    try { gl = cv.getContext('webgl', { alpha: true, antialias: true, depth: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); } catch { gl = null; }
    if (gl) {
        const s = glStage(gl); if (s) return s;
        // 途中でだめだった canvas は ほかの描き方に使えないので、取りかえる
        const c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height; c2.style.cssText = cv.style.cssText; cv.replaceWith(c2); cv = c2;
    }
    return flatStage();

    function glStage(g: WebGLRenderingContext): Stage | null {
        const prog = (vs: string, fs: string) => {
            const p = g.createProgram()!; for (const [t, src] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]] as [number, string][]) { const s = g.createShader(t)!; g.shaderSource(s, src); g.compileShader(s); g.attachShader(p, s); if (process.env.NODE_ENV !== 'production' && !g.getShaderParameter(s, g.COMPILE_STATUS) && !g.isContextLost()) console.error('smash', kind, g.getShaderInfoLog(s)); }
            g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return null;
            const u: Record<string, WebGLUniformLocation> = {}, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) as number; for (let i = 0; i < n; i++) { const a = g.getActiveUniform(p, i); if (a) { const l = g.getUniformLocation(p, a.name); if (l) u[a.name] = l; } }
            return { p, u, at: (nm: string) => g.getAttribLocation(p, nm) };
        };
        const gen = prog(GEN_VS, genFS(kind)), main = kind === 'paper' ? prog(PAPER_VS, PAPER_FS) : prog(CHUNK_VS(kind), FRAG[kind]), fx = prog(FX_VS, FX_FS), dot = prog(DOT_VS, DOT_FS);
        if (!gen || !main || !fx || !dot) return null;
        const M = 46, tw = W + M * 2, th = H + M * 2, sc = Math.min(1.5, dpr, 1500 / Math.max(tw, th)), TW = Math.round(tw * sc), TH = Math.round(th * sc);
        const tex = (unit: number) => { const t = g.createTexture()!; g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, t); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); return t; };
        const qb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, qb); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
        const used: number[] = []; const on = (l: number, size: number, stride: number, off: number) => { if (l < 0) return; g.enableVertexAttribArray(l); g.vertexAttribPointer(l, size, g.FLOAT, false, stride * 4, off * 4); used.push(l); }; const offAll = () => { for (const l of used) g.disableVertexAttribArray(l); used.length = 0; };
        // 模様は ここで1度だけ描く
        const fb = g.createFramebuffer(); g.useProgram(gen.p); g.viewport(0, 0, TW, TH); g.disable(g.BLEND); on(gen.at('aQ'), 2, 2, 0); g.uniform2f(gen.u.uSize, tw, th); g.uniform2f(gen.u.uTex, TW, TH);
        if (kind === 'rock') { g.uniform3fv(gen.u.uTone0, tone[0]); g.uniform3fv(gen.u.uTone1, tone[1]); g.uniform3fv(gen.u.uTone2, tone[2]); }
        for (let i = 0; i < 2; i++) { const t = tex(i); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, TW, TH, 0, g.RGBA, g.UNSIGNED_BYTE, null); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); g.uniform1f(gen.u.uMode, i); g.drawArrays(g.TRIANGLES, 0, 3); }
        g.bindFramebuffer(g.FRAMEBUFFER, null); g.deleteFramebuffer(fb); offAll();
        const up = (unit: number, im: TexImageSource) => { tex(unit); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); };
        const blank = (unit: number) => { tex(unit); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); };
        blank(2); if (kind === 'paper') up(3, inkCanvas(o.word)); else blank(3); up(4, atlas(chars));
        // 後ろの魔物。氷とガラスは これを ゆがめて透かす
        let hasFoe = 0;
        if (kind === 'ice' || kind === 'glass') { const im = new Image(); im.onload = () => { if (dead || g.isContextLost()) return; try { const s = 384, c = document.createElement('canvas'); c.width = c.height = s; const q = c.getContext('2d')!, r = Math.min(s / im.width, s / im.height); q.drawImage(im, (s - im.width * r) / 2, (s - im.height * r) / 2, im.width * r, im.height * r); up(2, c); hasFoe = 1; } catch { hasFoe = 0; } }; im.src = o.foe; }
        const data = kind === 'paper' ? sheets(G).v : chunks(cells, kind === 'rock' ? 58 : kind === 'ice' ? 34 : 7, kind === 'rock' ? .62 : kind === 'ice' ? .45 : 1), ST = kind === 'paper' ? 18 : 22, count = data.length / ST;
        const mb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, mb); g.bufferData(g.ARRAY_BUFFER, new Float32Array(data), g.STATIC_DRAW);
        const MAXP = MAXD + 12, da = new Float32Array(MAXP * 11), db = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, db); g.bufferData(g.ARRAY_BUFFER, da.byteLength, g.DYNAMIC_DRAW);
        const maxPt = (g.getParameter(g.ALIASED_POINT_SIZE_RANGE) as Float32Array)[1] || 64;
        const uni = (p: { u: Record<string, WebGLUniformLocation> }, sh: { sx: number; sy: number }) => {
            const u = p.u, f = (n: string, v: number) => { if (u[n]) g.uniform1f(u[n], v); }, f2 = (n: string, a: number, b: number) => { if (u[n]) g.uniform2f(u[n], a, b); };
            f2('uRes', W, H); f2('uC', G.cx, G.cy); f2('uPar', px, py); f2('uShake', sh.sx, sh.sy); f2('uLight', lx, ly); f2('uFoeC', W * .5, H * o.foeY); f('uK', k); f('uT', T); f('uEl', Math.max(0, el)); f('uR', R); f('uPow', pow); f('uNow', now); f('uM', M); f('uFoeS', o.foeSize); f('uHasFoe', hasFoe); f('uDpr', dpr); f('uStill', still ? 1 : 0); f('uZoom', zoom); f('uEnd', T < 0 ? 0 : clamp((el - look.secs + .42) / .36, 0, 1)); if (u.uCol) g.uniform3fv(u.uCol, col); f('uTear', kind === 'paper' ? 1 : 0); f('uMaxPt', maxPt);
            if (u.uA) g.uniform1i(u.uA, 0); if (u.uN) g.uniform1i(u.uN, 1); if (u.uFoe) g.uniform1i(u.uFoe, 2); if (u.uInk) g.uniform1i(u.uInk, 3); if (u.uAtlas) g.uniform1i(u.uAtlas, 4);
        };
        g.clearColor(0, 0, 0, 0); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.depthFunc(g.LEQUAL);
        const full = (front: number, sh: { sx: number; sy: number }) => { g.useProgram(fx.p); uni(fx, sh); g.uniform1f(fx.u.uFront, front); g.bindBuffer(g.ARRAY_BUFFER, qb); on(fx.at('aQ'), 2, 2, 0); g.drawArrays(g.TRIANGLES, 0, 3); offAll(); };
        const draw = (dt: number, kk: number) => {
            advance(dt, kk); const sh = jolt(); if (g.isContextLost()) return sh;
            g.viewport(0, 0, cv.width, cv.height); g.enable(g.BLEND); g.enable(g.DEPTH_TEST); g.depthMask(true); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
            g.useProgram(main.p); uni(main, sh); g.bindBuffer(g.ARRAY_BUFFER, mb); on(main.at('aP'), 3, ST, 0); on(main.at('aN'), 4, ST, 3); on(main.at('aC'), 4, ST, 7); on(main.at('aV'), 4, ST, 11); on(main.at('aA'), 3, ST, 15); on(main.at('aE'), 4, ST, 18); g.drawArrays(g.TRIANGLES, 0, count); offAll();
            g.depthMask(false); if (k > .01 || T >= 0) full(0, sh);
            g.disable(g.DEPTH_TEST);
            let n = 0; const put = (x: number, y: number, s: number, ty: number, a: number, rot: number, ex: number, c: RGB) => { if (n >= MAXP) return; const i = n++ * 11; da[i] = x; da[i + 1] = y; da[i + 2] = s; da[i + 3] = 0; da[i + 4] = ty; da[i + 5] = a; da[i + 6] = rot; da[i + 7] = ex; da[i + 8] = c[0]; da[i + 9] = c[1]; da[i + 10] = c[2]; };
            for (const d of dots) { const f = d.l / d.max, a = d.a * (d.t === 5 ? Math.min(1, f * 1.4) * Math.min(1, (1 - f) * 9 + .15) : Math.min(1, f * 2.4)); put(d.x, d.y, d.s, d.t, a, d.rot, d.i, d.c); }
            for (const q of gems) { const p = gemAt(q); if (p.a > 0) put(p.x, p.y, p.s, 2, p.a, p.r, q.ph, col); }
            if (n) { g.useProgram(dot.p); uni(dot, sh); g.bindBuffer(g.ARRAY_BUFFER, db); g.bufferSubData(g.ARRAY_BUFFER, 0, da.subarray(0, n * 11)); on(dot.at('aS'), 4, 11, 0); on(dot.at('aD'), 4, 11, 4); on(dot.at('aT'), 3, 11, 8); g.drawArrays(g.POINTS, 0, n); offAll(); }
            if (T >= 0 && el < .9) full(1, sh);
            return sh;
        };
        return { ...base, draw, dispose: () => { dead = true; g.getExtension('WEBGL_lose_context')?.loseContext(); } };
    }

    /** WebGL が使えない端末: 同じ割れ方を 平らな色で描く */
    function flatStage(): Stage {
        const g = cv.getContext('2d'), list = cells.length ? cells : rockCells(G), hue: Record<SmashKind, [string, string]> = { rock: [(ROCK_TONE[o.tone] || ROCK_TONE.default)[0], (ROCK_TONE[o.tone] || ROCK_TONE.default)[1]], ice: ['#BFE6F7', '#3F86B0'], paper: ['#FFFDF6', '#D8D2C4'], glass: ['#1B2F63', '#0A1230'] };
        const draw = (dt: number, kk: number) => {
            advance(dt, kk); const sh = jolt(); if (!g) return sh;
            g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.translate(sh.sx, sh.sy); const f = g.createLinearGradient(0, 0, W, H); f.addColorStop(0, hue[kind][0]); f.addColorStop(1, hue[kind][1]);
            for (const c of list) { const ins = c.d < R, t = T < 0 ? 0 : Math.max(0, T - (ins ? c.d * .06 : .42)), v = still ? 0 : ins ? 300 + pow * 600 : 20; const a = T < 0 ? 1 : clamp(1 - (t - .5) * 2, 0, 1); if (a <= 0) continue; g.save(); g.globalAlpha = a; g.translate(Math.cos(c.a) * v * t, Math.sin(c.a) * v * t + (still ? 0 : 800 * t * t)); g.beginPath(); c.poly.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillStyle = f; g.fill(); const lit = c.edges.some(e => e.thr < k); g.strokeStyle = lit ? o.color : 'rgba(0,0,0,.2)'; g.lineWidth = lit ? 2 : .6; g.stroke(); g.restore(); }
            for (const d of dots) { if (d.t === 5) continue; g.globalAlpha = Math.min(1, d.l / d.max * 2); g.fillStyle = `rgb(${d.c.map(x => Math.round(x * 255)).join(',')})`; g.beginPath(); g.arc(d.x, d.y, Math.min(9, d.s * .3), 0, TAU); g.fill(); }
            for (const q of gems) { const p = gemAt(q); if (p.a <= 0) continue; g.globalAlpha = p.a; g.fillStyle = '#FFE08A'; g.beginPath(); g.moveTo(p.x, p.y - 13); g.lineTo(p.x + 10, p.y); g.lineTo(p.x, p.y + 13); g.lineTo(p.x - 10, p.y); g.closePath(); g.fill(); }
            g.globalAlpha = 1; return sh;
        };
        return { ...base, draw, dispose: () => { dead = true; } };
    }
}
