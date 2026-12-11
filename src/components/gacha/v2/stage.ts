/**
 * 祭壇の光(WebGL の画面1枚)。光の筋・たなびく霧・衝撃の輪・星くずを、1つのシェーダーで毎コマ描く。
 * 2026-12-11 本人「エフェクトもだめ」: 前の版は CSS のグラデーションを画面いっぱいに塗っていただけだった(虹は conic-gradient のベタ塗り)。
 * 外部ライブラリなし。WebGL が使えない端末では何も描かない(札と絵はそのまま見える)。
 * 色は「光の色」1つ + 虹の度合い。値は目標へなめらかに寄せる(set)。burst で中心から輪が走る。
 */
const VERT = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';
const FRAG = `
precision mediump float;
uniform vec2 uRes; uniform float uT; uniform vec2 uF; uniform vec3 uC;
uniform float uRays, uFog, uRb, uBurst, uAmp, uDust, uCore, uPull;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + vec2(7.1, 3.3); a *= .5; } return s; }
vec3 hue(float h){ return clamp(abs(fract(h + vec3(0., .6667, .3333)) * 6. - 3.) - 1., 0., 1.); }
void main(){
  vec2 p = (gl_FragCoord.xy - uF * uRes) / uRes.y;
  float r = length(p), a = atan(p.y, p.x);
  // 光の筋: 角度の向きに雑音を引きのばす。2枚を逆向きに回して重ねる
  float w = a / 6.2832;
  vec2 dir = vec2(cos(a), sin(a));   // 角度を円の上の点にして雑音を引く(左右のつなぎ目が出ない)
  float n1 = noise(dir * 6.5 + vec2(uT * .2, 0.)) * noise(dir * 2.6 + vec2(4., -uT * .13));
  float n2 = noise(dir * 15. + vec2(9., uT * .45));
  float ray = pow(n1, 1.55) * 2.0 + pow(n2, 4.) * .6;
  ray *= (exp(-r * 1.7) * 1.25 + .12 * smoothstep(1.3, .1, r)) * (.8 + .2 * sin(uT * 1.7 + r * 5.));
  ray *= uRays;
  // 芯の光
  float core = uCore * (exp(-r * r * 26.) * 1.4 + exp(-r * 5.) * .35);
  // 霧: ゆがめた雑音。中心へ吸いこまれる(uPull)か、ゆっくり上がる
  vec2 q = p * (1.5 + uPull * 1.2) + vec2(0., -uT * .05);
  q += vec2(fbm(p * 2.1 + uT * .06), fbm(p * 2.1 - uT * .05)) * .9;
  float fog = smoothstep(.38, .92, fbm(q)) * uFog * smoothstep(1.5, .15, r);
  // 衝撃の輪(2本)と、その瞬間の白い光
  float rr = uBurst * 1.9, life = max(0., 1. - uBurst * .85);
  float ring = (exp(-pow((r - rr) * 11., 2.)) + .5 * exp(-pow((r - rr * .62) * 16., 2.))) * uAmp * life;
  float flash = uAmp * exp(-uBurst * 6.) * exp(-r * r * 1.6) * 1.6;
  // 星くず
  vec2 g = gl_FragCoord.xy / (uRes.y / 46.); vec2 gi = floor(g); float h = hash(gi);
  vec2 gc = fract(g) - .5 - (vec2(hash(gi + 3.), hash(gi + 7.)) - .5) * .6;
  float tw = step(.93, h) * (.5 + .5 * sin(uT * (1.5 + h * 3.) + h * 90.));
  float dust = tw * smoothstep(.16, 0., length(gc)) * uDust;
  vec3 col = uC;
  vec3 rb = hue(w + uT * .07 + r * .35) * .85 + .15;
  col = mix(col, rb, uRb);
  vec3 hot = mix(col, vec3(1.), .72);
  vec3 o = col * (ray + fog * .55) + hot * (core + flash + ring) + mix(vec3(1., .93, .78), col, .35) * dust;
  // 端を落とす
  o *= smoothstep(1.7, .55, r * .9);
  float al = clamp(max(o.r, max(o.g, o.b)), 0., 1.);
  gl_FragColor = vec4(min(o, vec3(al)), al);
}`;

export type StageSet = { color?: [number, number, number]; rays?: number; fog?: number; rainbow?: number; dust?: number; core?: number; pull?: number; focus?: [number, number] };
type Num = 'rays' | 'fog' | 'rainbow' | 'dust' | 'core' | 'pull';

export class Stage {
    private cv: HTMLCanvasElement; private gl: WebGLRenderingContext | null = null; private u: Record<string, WebGLUniformLocation | null> = {};
    private raf = 0; private t0 = 0; private last = 0; private dead = false; private ro: ResizeObserver | null = null;
    private cur = { color: [1, .95, .8] as [number, number, number], rays: 0, fog: 0, rainbow: 0, dust: 0, core: 0, pull: 0, focus: [.5, .5] as [number, number] };
    private to = { ...this.cur, color: [...this.cur.color] as [number, number, number], focus: [...this.cur.focus] as [number, number] };
    private burstAt = -99; private amp = 0; private speed = 6;

    /** host の中いっぱいに置く。host は position が static 以外であること */
    constructor(host: HTMLElement, opt: { z?: number; fixed?: boolean } = {}) {
        const cv = this.cv = document.createElement('canvas');
        cv.setAttribute('data-stage', '');
        cv.style.cssText = `position:${opt.fixed ? 'fixed' : 'absolute'};inset:0;width:100%;height:100%;pointer-events:none;z-index:${opt.z ?? 0}`;
        host.appendChild(cv);
        try {
            const gl = this.gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, powerPreference: 'low-power' });
            if (!gl) return;
            const mk = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader'); return s; };
            const pr = gl.createProgram()!; gl.attachShader(pr, mk(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
            if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link');
            gl.useProgram(pr);
            const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
            const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
            for (const n of ['uRes', 'uT', 'uF', 'uC', 'uRays', 'uFog', 'uRb', 'uBurst', 'uAmp', 'uDust', 'uCore', 'uPull']) this.u[n] = gl.getUniformLocation(pr, n);
        } catch { this.gl = null; return; }
        this.fit();
        if (typeof ResizeObserver !== 'undefined') { this.ro = new ResizeObserver(() => this.fit()); this.ro.observe(cv); }
        this.t0 = this.last = performance.now();
        this.raf = requestAnimationFrame(this.frame);
    }
    private fit() {
        const cv = this.cv, r = cv.getBoundingClientRect();
        // 光はぼやけていてよいので、半分の解像度で描く(端末を熱くしない)
        const k = Math.min(1, window.devicePixelRatio || 1) * (r.width > 900 ? .5 : .6);
        const w = Math.max(2, Math.round(r.width * k)), h = Math.max(2, Math.round(r.height * k));
        if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; this.gl?.viewport(0, 0, w, h); }
    }
    /** 目標の値。speed = 寄せる速さ(大きいほど速い) */
    set(s: StageSet, speed = 6) {
        if (s.color) this.to.color = s.color; if (s.focus) this.to.focus = s.focus;
        for (const k of ['rays', 'fog', 'rainbow', 'dust', 'core', 'pull'] as Num[]) if (s[k] !== undefined) this.to[k] = s[k] as number;
        this.speed = speed;
    }
    /** すぐその値にする */
    jump(s: StageSet) { this.set(s); this.cur = { ...this.to, color: [...this.to.color], focus: [...this.to.focus] }; }
    /** 中心から輪が走る */
    burst(amp = 1) { this.burstAt = performance.now(); this.amp = amp; }
    private frame = (now: number) => {
        if (this.dead) return;
        this.raf = requestAnimationFrame(this.frame);
        const gl = this.gl; if (!gl || document.hidden) return;
        const dt = Math.min(.05, (now - this.last) / 1000); this.last = now;
        const k = 1 - Math.exp(-dt * this.speed), c = this.cur, t = this.to;
        for (const n of ['rays', 'fog', 'rainbow', 'dust', 'core', 'pull'] as Num[]) c[n] += (t[n] - c[n]) * k;
        for (let i = 0; i < 3; i++) c.color[i] += (t.color[i] - c.color[i]) * k;
        for (let i = 0; i < 2; i++) c.focus[i] += (t.focus[i] - c.focus[i]) * k;
        const b = (now - this.burstAt) / 1000;
        const u = this.u;
        gl.uniform2f(u.uRes, this.cv.width, this.cv.height); gl.uniform1f(u.uT, (now - this.t0) / 1000);
        gl.uniform2f(u.uF, c.focus[0], 1 - c.focus[1]); gl.uniform3f(u.uC, c.color[0], c.color[1], c.color[2]);
        gl.uniform1f(u.uRays, c.rays); gl.uniform1f(u.uFog, c.fog); gl.uniform1f(u.uRb, c.rainbow); gl.uniform1f(u.uDust, c.dust); gl.uniform1f(u.uCore, c.core); gl.uniform1f(u.uPull, c.pull);
        gl.uniform1f(u.uBurst, b < 2 ? b : 9); gl.uniform1f(u.uAmp, b < 2 ? this.amp : 0);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    destroy() { this.dead = true; cancelAnimationFrame(this.raf); this.ro?.disconnect(); this.cv.remove(); try { this.gl?.getExtension('WEBGL_lose_context')?.loseContext(); } catch { /* 無くてもよい */ } }
}
