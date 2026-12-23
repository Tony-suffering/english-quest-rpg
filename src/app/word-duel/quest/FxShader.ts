/**
 * 技の絵を描く層(WebGL)。2026-12-11 本人「バトル演出がしょぼすぎる。すべて精密に、根元的に」。
 * それまでは 丸い光の玉(canvas)と div の図形だけで、炎も水も稲妻も「色のついた丸」だった。
 * ここは1つ1つの技の形を、画素ごとの計算(ノイズ・距離)で描く: ゆらぐ炎、枝を打つ稲妻、三日月の斬撃、爪あと、渦、結晶、霧、魔法陣、集中線、波、竜巻、極光。
 * 1つの形 = 画面上の四角1枚。出したものは時間が来たら自分で消える。何も無ければ描くのを止める。
 * 重ね方: 光は足し算、煙や闇は下の絵を暗くする(色に alpha を掛けた形で出す)。
 */
import { fxQuality } from './FxGL';

type RGB = [number, number, number];
export type SK = 'flame' | 'orb' | 'beam' | 'bolt' | 'shock' | 'slash' | 'claw' | 'vortex' | 'crystal' | 'mist' | 'rune' | 'rays' | 'wave' | 'twister' | 'aurora' | 'flare';
const KIND: Record<SK, number> = { flame: 0, orb: 1, beam: 2, bolt: 3, shock: 4, slash: 5, claw: 6, vortex: 7, crystal: 8, mist: 9, rune: 10, rays: 11, wave: 12, twister: 13, aurora: 14, flare: 15 };

export type Sh = {
    /** 中心(px)と半分の大きさ(px) */
    x: number; y: number; w: number; h: number;
    /** 回す角度(度)。0 = 右向き */
    rot?: number; ms: number; delay?: number;
    c1: RGB; c2: RGB; seed?: number;
    /** 形ごとの調整(4つまで) */
    p?: [number, number, number, number];
    /** 動く形: 終点・弧のふくらみ・加速(1 = 等速、2 = だんだん速く) */
    to?: { x: number; y: number }; bow?: number; ease?: number;
    /** 大きさの変化(終わりの倍率) */
    grow?: number;
    /** 進行方向に向きを合わせる */
    aim?: boolean;
};
type Inst = Sh & { kind: number; t0: number; seed: number };

const VS = `attribute vec2 a;uniform vec2 uRes;uniform vec4 uRect;uniform float uRot;varying vec2 v;
void main(){v=a;vec2 q=a*uRect.zw;float c=cos(uRot),s=sin(uRot);vec2 p=uRect.xy+vec2(q.x*c-q.y*s,q.x*s+q.y*c);gl_Position=vec4(p.x/uRes.x*2.-1.,1.-p.y/uRes.y*2.,0.,1.);}`;

const FS = `precision highp float;varying vec2 v;uniform int uKind;uniform float uT,uTime,uSeed;uniform vec3 uC1,uC2;uniform vec4 uP;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return s;}
float ln(float x,float c,float w){return smoothstep(w,0.,abs(x-c));}
const float PI=3.14159265;

vec4 flame(vec2 p){
  float h=(1.-p.y)*.5,grow=smoothstep(0.,.22,uT),fade=1.-smoothstep(.6,1.,uT);
  float sx=mix(2.2,7.,uP.y),sy=mix(1.6,.7,uP.y),sp=mix(3.4,7.,uP.y);
  float n=fbm(vec2(p.x*sx+uSeed,p.y*sy+uTime*sp)),n2=fbm(vec2(p.x*4.+uSeed*2.,p.y*3.+uTime*5.5));
  float wd=mix(.78,.04,pow(h,.75))*(.75+.6*n);
  float x=abs(p.x+(n2-.5)*.55*h);
  float body=smoothstep(wd,wd*.2,x);
  float top=smoothstep(grow*1.08,grow*.45,h+(n-.5)*.4);
  float f=body*top*fade*smoothstep(1.,.92,p.y);
  vec3 col=mix(uC2,uC1,smoothstep(.08,.6,f));col=mix(col,vec3(1.),pow(f,2.6)*.9);
  float lick=smoothstep(.55,.9,n2)*f;
  return vec4(col*f*1.7+uC1*lick*.6,f*.3*uP.x);
}
vec4 orb(vec2 p){
  float r=length(p),a=atan(p.y,p.x);
  float n=fbm(vec2(a*2.2+uSeed,r*3.2-uTime*5.));
  float env=smoothstep(0.,.1,uT)*(1.-smoothstep(.85,1.,uT)),pulse=.88+.12*sin(uTime*34.);
  float cor=smoothstep(.98,.18,r+(n-.5)*.55*uP.x);
  float mid=smoothstep(.62,.08,r),core=smoothstep(.34,0.,r);
  vec3 col=uC2*cor*.85+uC1*mid*1.25+vec3(1.)*core*1.35;
  float dk=uP.y*smoothstep(.56,.12,r);
  col=mix(col,uC2*cor*1.3+uC1*ln(r,.5,.12)*1.4,uP.y);
  return vec4(col*env*pulse,dk*env);
}
vec4 beam(vec2 p){
  float head=smoothstep(0.,.22,uT)*2.3-1.15,out_=1.-smoothstep(.62,1.,uT);
  float n=fbm(vec2(p.x*3.-uTime*9.,uSeed)),s=fbm(vec2(p.x*9.-uTime*24.,p.y*18.+uSeed));
  float w=uP.x*(.65+.7*n)*out_,d=abs(p.y);
  float core=smoothstep(w*.34,0.,d),body=smoothstep(w,0.,d),glow=smoothstep(w*2.6,0.,d);
  float m=smoothstep(head,head-.1,p.x)*smoothstep(-1.,-.92,p.x)*smoothstep(1.,.96,p.x);
  vec3 col=(uC2*glow*.75+uC1*body*1.1+vec3(1.)*core*1.2)*(.75+.5*s);
  float tip=exp(-pow((p.x-head+.06)*9.,2.))*smoothstep(w*3.,0.,d)*step(uT,.5);
  return vec4((col*m+vec3(1.)*tip)*smoothstep(0.,.05,out_),uP.y*body*m*.5);
}
vec4 bolt(vec2 p){
  float tt=mix(floor(uTime*26.),0.,uP.y),acc=0.;
  float taper=1.-pow(abs(p.x),3.);
  for(int i=0;i<3;i++){float fi=float(i);
    float off=(fbm(vec2(p.x*(2.6+fi*1.7)+fi*7.3+uSeed,tt*1.7+fi))-.5)*1.5*taper*(1.-fi*.12);
    float d=abs(p.y-off),wd=(i==0?.034:.014)*uP.x;
    acc+=wd/(d+.006)*(i==0?1.:.55);}
  float head=smoothstep(0.,mix(.12,.5,uP.y),uT)*2.2-1.1;
  float m=smoothstep(head,head-.06,p.x)*smoothstep(1.,.75,abs(p.y));
  float fade=1.-smoothstep(mix(.45,.7,uP.y),1.,uT),fl=mix(.65+.35*step(.4,h1(tt+uSeed)),1.,uP.y);
  acc=min(acc,5.)*m*fade*fl;
  return vec4(uC1*acc*.55+uC2*min(acc,1.)*.4+vec3(1.)*smoothstep(1.4,3.6,acc),0.);
}
vec4 shock(vec2 p){
  float e=1.-pow(1.-uT,3.),R=mix(.04,.93,e),th=mix(.085,.04,uT)*uP.x,fade=pow(1.-uT,2.4);
  float r=length(p);vec3 rr=vec3(r-.014*uP.y,r,r+.014*uP.y);
  vec3 ring=exp(-pow((rr-R)/th,vec3(2.)));
  vec3 col=ring*mix(uC1,vec3(1.),.25)*1.25+uC2*smoothstep(R,0.,r)*.12*step(r,R);
  float edge=ln(r,R,th*.55);
  return vec4((col+vec3(1.)*edge*.12)*fade*smoothstep(1.,.96,r),0.);
}
vec4 slash(vec2 p){
  float a=atan(p.y,p.x),u=(a+1.25)/2.5,r=length(p);
  float inA=step(0.,u)*step(u,1.),uc=clamp(u,0.,1.);
  float th=.26*uP.x*pow(sin(PI*uc),.65),d=.9-r;
  float band=smoothstep(0.,.025,d)*smoothstep(th,th*.15,d);
  float lead=uT*2.5,rev=smoothstep(lead,lead-.22,u),tr=smoothstep(lead-1.45,lead-.55,u);
  float f=band*inA*rev*tr,hot=smoothstep(th*.45,0.,d)*f;
  float st=fbm(vec2(a*14.,r*3.+uSeed));
  return vec4(uC2*f*.6+uC1*f*(.8+.5*st)+vec3(1.)*hot*1.3,uP.y*f*.5);
}
vec4 claw(vec2 p){
  float f=0.,u=p.x*.5+.5,uc=clamp(u,0.,1.);
  for(int i=0;i<3;i++){float yy=p.y-(float(i)-1.)*.52-.2*p.x*p.x+.1+(h1(float(i)+uSeed)-.5)*.1;
    float w=.1*uP.x*pow(sin(PI*uc),.55)*(.8+.4*h1(float(i)*3.+uSeed));f+=smoothstep(w,w*.25,abs(yy));}
  float lead=uT*2.6;f=min(f,1.)*smoothstep(lead,lead-.18,u)*smoothstep(lead-1.6,lead-.8,u)*step(0.,u)*step(u,1.);
  return vec4(uC2*f*.5+uC1*f*1.1+vec3(1.)*pow(f,3.)*1.2,uP.y*f*.7);
}
vec4 vortex(vec2 p){
  float r=length(p),a=atan(p.y,p.x);
  float n=fbm(vec2(a*2.+uTime*2.,r*5.-uTime*3.+uSeed));
  float sp=sin(a*uP.x+log(r+.06)*6.5-uTime*9.*uP.z);
  float arms=smoothstep(.1,.95,sp*.5+.5+(n-.5)*.9);
  float disk=smoothstep(1.,.3,r)*smoothstep(0.,.12,r);
  float env=smoothstep(0.,.18,uT)*(1.-smoothstep(.72,1.,uT));
  float hole=uP.y*smoothstep(.5,.06,r)*env;
  vec3 col=mix(uC2,uC1,arms)*arms*disk*1.5*env+vec3(1.)*pow(arms*disk,4.)*env*.8;
  col=col*(1.-hole)+uC1*ln(r,.5,.05)*hole*1.2;
  return vec4(col,max(hole,uP.w*disk*(.35+.4*arms)*env));
}
vec4 crystal(vec2 p){
  float a=atan(p.y,p.x),r=length(p);
  float sec=a/6.2832*uP.x+uSeed,id=floor(sec),fx=fract(sec)-.5;
  float len=(.42+.58*h1(id))*smoothstep(0.,.26,uT)*.98;
  float wid=.5*(1.-r/max(len,.001));
  float shard=step(r,len)*smoothstep(0.,.07,wid-abs(fx));
  float up=mix(1.,smoothstep(.05,.35,-sin(a)),uP.y);
  float facet=.5+.5*step(0.,fx),edge=smoothstep(.12,0.,wid-abs(fx));
  float glint=pow(max(0.,sin(r*18.-uTime*14.+id)),8.);
  float env=1.-smoothstep(.72,1.,uT);
  vec3 col=mix(uC2,uC1,facet)*.9+vec3(1.)*(edge*.8+glint*.5);
  return vec4(col*shard*up*env,shard*up*env*.6);
}
vec4 mist(vec2 p){
  float n=fbm(p*1.8+vec2(uSeed,-uTime*.55)),n2=fbm(p*3.6+vec2(uTime*.45,uSeed));
  float d=smoothstep(1.,.15,length(p)+(n-.5)*.7);
  float env=smoothstep(0.,.22,uT)*(1.-smoothstep(.45,1.,uT));
  float dens=d*(.45+.8*n2)*env;
  vec3 base=mix(uC2,uC1,n2);float al=clamp(dens*uP.y,0.,.92);
  return vec4(base*al+base*dens*uP.x,al);
}
vec4 rune(vec2 p){
  float r=length(p),a=atan(p.y,p.x)+uTime*1.1;
  float f=ln(r,.93,.022)+ln(r,.8,.009)+ln(r,.46,.012);
  f+=step(.5,fract(a/6.2832*24.))*ln(r,.865,.03)*.7;
  float n=uP.x,seg=6.2832/n;
  float a1=atan(p.y,p.x)-uTime*.8,a2=a1+seg*.5;
  float k=.8*cos(PI/n);
  f+=ln(cos(floor(.5+a1/seg)*seg-a1)*r,k,.012)*step(r,.8);
  f+=ln(cos(floor(.5+a2/seg)*seg-a2)*r,k,.012)*step(r,.8);
  f+=ln(r,.2,.01)+step(.5,fract(a/6.2832*8.+.25))*ln(r,.33,.05)*.5;
  float sweep=smoothstep(0.,.22,uT),fade=1.-smoothstep(.7,1.,uT);
  float rev=step(fract((atan(p.y,p.x)+PI)/6.2832),sweep*1.05);
  f*=rev*fade*(.8+.2*sin(uTime*20.));
  return vec4(uC1*f*1.4+vec3(1.)*f*f*.4+uC2*smoothstep(1.,0.,r)*.3*sweep*fade,uP.y*smoothstep(1.,.2,r)*sweep*fade*.4);
}
vec4 rays(vec2 p){
  float a=atan(p.y,p.x),r=length(p);
  float id=floor(a/6.2832*uP.x),k=h1(id+uSeed*13.);
  float q=fract(r*1.1+k*5.-uTime*uP.z*uP.y);
  float st=step(.55,k)*smoothstep(0.,.45,q)*smoothstep(1.,.55,q);
  float ed=abs(fract(a/6.2832*uP.x)-.5);st*=smoothstep(.5,.15,ed);
  float m=smoothstep(uP.w,uP.w+.3,r)*smoothstep(1.,.82,r);
  float env=smoothstep(0.,.15,uT)*(1.-smoothstep(.7,1.,uT));
  return vec4(mix(uC1,vec3(1.),.55)*st*m*env*1.2,0.);
}
vec4 wave(vec2 p){
  float xc=mix(-1.25,1.3,uT),d=p.x-xc;
  float hgt=d<0.?exp(d*1.6):exp(-d*d*26.);
  float n=fbm(vec2(p.x*5.-uTime*3.,p.y*4.+uSeed)),n2=fbm(vec2(p.x*12.+uTime*2.,p.y*10.));
  float sy=1.-hgt*1.75*uP.x+(n-.5)*.22;
  float ins=smoothstep(0.,.06,p.y-sy);
  float foam=smoothstep(.3,0.,p.y-sy)*smoothstep(.35,.75,n2+hgt*.4);
  float curl=exp(-pow(d*5.-.6,2.))*smoothstep(.5,0.,abs(p.y-sy-.1));
  float env=smoothstep(0.,.08,uT)*(1.-smoothstep(.85,1.,uT))*smoothstep(1.,.9,p.y);
  vec3 col=mix(uC2,uC1,clamp(1.-(p.y-sy)*1.2+n*.3,0.,1.))+vec3(1.)*(foam+curl*.6);
  return vec4(col*ins*env*.95,ins*env*.72);
}
vec4 twister(vec2 p){
  float h=(1.-p.y)*.5,wd=mix(.1,.85,pow(h,1.25));
  float cx=sin(h*5.+uTime*4.5)*.13*h,x=(p.x-cx)/wd;
  float ins=smoothstep(1.,.62,abs(x));
  float ph=h*26.+acos(clamp(x,-1.,1.))*1.6-uTime*18.;
  float n=fbm(vec2(x*2.+uTime*3.,h*8.+uSeed));
  float s=smoothstep(.15,.95,sin(ph)*.5+.5+(n-.5)*.8);
  float grow=smoothstep(uT*4.2,uT*4.2-.25,h),fade=1.-smoothstep(.72,1.,uT);
  float f=ins*grow*fade*smoothstep(1.,.95,p.y);
  return vec4(mix(uC2,uC1,s)*f*(.35+s*1.1)+vec3(1.)*pow(s,5.)*f*.5,f*.22*uP.y);
}
vec4 aurora(vec2 p){
  float x=p.x*2.+uSeed,wv=sin(x*1.7+uTime*1.3)*.25+sin(x*3.1-uTime*.9)*.12,y=p.y+wv;
  float ray=fbm(vec2(p.x*13.+uTime*.7+wv*3.,uSeed));
  float vv=smoothstep(.25,.95,ray)*smoothstep(1.,-.7,y)*smoothstep(-1.,-.25,y);
  float env=smoothstep(0.,.25,uT)*(1.-smoothstep(.6,1.,uT))*smoothstep(1.,.7,abs(p.x));
  return vec4(mix(uC1,uC2,(y+1.)*.5)*vv*env*1.5+vec3(1.)*pow(vv,4.)*env*.4,0.);
}
vec4 flare(vec2 p){
  float env=pow(1.-uT,3.)*smoothstep(0.,.06,uT);
  float r=length(p);
  float cx=.022/(abs(p.y)+.012)*smoothstep(1.,.1,abs(p.x)),cy=.022/(abs(p.x)+.012)*smoothstep(uP.x,.05,abs(p.y));
  vec2 q=vec2(p.x+p.y,p.x-p.y)*.7071;
  float dg=(.012/(abs(q.y)+.012)*smoothstep(.6,.05,abs(q.x))+.012/(abs(q.x)+.012)*smoothstep(.6,.05,abs(q.y)))*uP.y;
  float core=smoothstep(.16,0.,r);
  vec3 col=uC1*(cx+cy+dg)*.6+mix(uC2,vec3(1.),.45)*(core*1.05+min(cx+cy,3.)*.22)+uC2*smoothstep(.8,0.,r)*.42;
  return vec4(col*env*.85*smoothstep(1.,.85,max(abs(p.x),abs(p.y))),0.);
}
void main(){vec4 o;
  if(uKind==0)o=flame(v);else if(uKind==1)o=orb(v);else if(uKind==2)o=beam(v);else if(uKind==3)o=bolt(v);
  else if(uKind==4)o=shock(v);else if(uKind==5)o=slash(v);else if(uKind==6)o=claw(v);else if(uKind==7)o=vortex(v);
  else if(uKind==8)o=crystal(v);else if(uKind==9)o=mist(v);else if(uKind==10)o=rune(v);else if(uKind==11)o=rays(v);
  else if(uKind==12)o=wave(v);else if(uKind==13)o=twister(v);else if(uKind==14)o=aurora(v);else o=flare(v);
  // 明るさを 色あいを保ったまま 1 までに丸める(前は 4 まで出して 白く飛んでいた。2026-12-23 本人「光がどぎつい。色がとんでる」)
  float wh=min(o.r,min(o.g,o.b));o.rgb-=wh*.6;
  float m=max(o.r,max(o.g,o.b));vec3 c=o.rgb*((1.-exp(-m*1.05))/max(m,1e-4));
  // いちばん明るい所だけ 少し白へ寄せる。全体は色のまま
  c=mix(c,vec3(1.),smoothstep(.8,1.,1.-exp(-(m+wh)*.4))*.35);
  gl_FragColor=vec4(c,max(o.a,(1.-exp(-m*.9))*.5));}`;

let cv: HTMLCanvasElement | null = null, gl: WebGLRenderingContext | null = null, prog: WebGLProgram | null = null;
let U: Record<string, WebGLUniformLocation | null> = {};
let list: Inst[] = [], raf = 0, dead = false, dpr = 1;
const still = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function ensure(): boolean {
    if (typeof document === 'undefined' || dead) return false;
    if (!cv || !cv.isConnected || !gl) {
        cv = document.createElement('canvas'); cv.id = 'q-fx-sh';
        cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:901;pointer-events:none';
        document.body.appendChild(cv);
        gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }) as WebGLRenderingContext | null;
        if (!gl) { dead = true; cv.remove(); return false; }
        const mk = (type: number, src: string) => { const s = gl!.createShader(type)!; gl!.shaderSource(s, src); gl!.compileShader(s); if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS)) { console.warn('fx shader', gl!.getShaderInfoLog(s)); return null; } return s; };
        const vs = mk(gl.VERTEX_SHADER, VS), fs = mk(gl.FRAGMENT_SHADER, FS);
        if (!vs || !fs) { dead = true; cv.remove(); return false; }
        prog = gl.createProgram()!; gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('fx link', gl.getProgramInfoLog(prog)); dead = true; cv.remove(); return false; }
        gl.useProgram(prog);
        const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        U = {}; for (const n of ['uRes', 'uRect', 'uRot', 'uKind', 'uT', 'uTime', 'uSeed', 'uC1', 'uC2', 'uP']) U[n] = gl.getUniformLocation(prog, n);
        gl.enable(gl.BLEND); /* 光どうしは スクリーンで重ねる(足し算だと 重なった所が白くなる) */ gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_COLOR, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
        cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; list = []; });
    }
    const q = fxQuality();
    dpr = Math.min(q <= .5 ? .75 : q < 1 ? 1 : 1.5, window.devicePixelRatio || 1);
    const w = Math.round(window.innerWidth * dpr), h = Math.round(window.innerHeight * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    return true;
}
function frame(now: number) {
    if (!gl || !cv) { raf = 0; return; }
    gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.uRes, cv.width, cv.height);
    list = list.filter(i => now - i.t0 < i.ms);
    for (const i of list) {
        const el = now - i.t0; if (el < 0 || !i.c1 || !i.c2) continue;
        const t = el / i.ms;
        let x = i.x, y = i.y, rot = (i.rot || 0) * Math.PI / 180;
        if (i.to) {
            const e = Math.pow(t, i.ease || 1), dx = i.to.x - i.x, dy = i.to.y - i.y, len = Math.hypot(dx, dy) || 1, b = (i.bow || 0) * Math.sin(t * Math.PI);
            x = i.x + dx * e - dy / len * b; y = i.y + dy * e + dx / len * b;
            if (i.aim) { const e2 = Math.pow(Math.min(1, t + .02), i.ease || 1), b2 = (i.bow || 0) * Math.sin(Math.min(1, t + .02) * Math.PI); rot = Math.atan2(i.y + dy * e2 + dx / len * b2 - y, i.x + dx * e2 - dy / len * b2 - x); }
        }
        const g = 1 + ((i.grow || 1) - 1) * t;
        gl.uniform4f(U.uRect, x * dpr, y * dpr, i.w * g * dpr, i.h * g * dpr);
        gl.uniform1f(U.uRot, rot); gl.uniform1i(U.uKind, i.kind); gl.uniform1f(U.uT, t); gl.uniform1f(U.uTime, el / 1000 + i.seed); gl.uniform1f(U.uSeed, i.seed);
        gl.uniform3f(U.uC1, i.c1[0] / 255, i.c1[1] / 255, i.c1[2] / 255); gl.uniform3f(U.uC2, i.c2[0] / 255, i.c2[1] / 255, i.c2[2] / 255);
        const p = i.p || [1, 0, 1, 0]; gl.uniform4f(U.uP, p[0], p[1], p[2], p[3]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    if (list.length) raf = requestAnimationFrame(frame); else { raf = 0; gl.clear(gl.COLOR_BUFFER_BIT); }
}
/** 形を1つ出す */
export function sh(kind: SK, o: Sh) {
    if (still() || !ensure()) return;
    if (list.length > 70) list.shift();
    list.push({ ...o, kind: KIND[kind], t0: performance.now() + (o.delay || 0), seed: o.seed ?? Math.random() * 50 });
    if (!raf) raf = requestAnimationFrame(frame);
}
/** 描けるか(描けない端末では、呼ぶ側が粒だけで見せる) */
export const shOK = () => !dead && !still();
