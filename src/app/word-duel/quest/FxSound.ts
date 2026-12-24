/**
 * 戦いの音。2026-12-11 本人「音もちょーすごくして」。
 * 12/11 2回め: 最初の素材は全部を計算で合成していて 本人「音が圧倒的にへん おかしい」→ 収録ずみの素材だけで作り直し、当たる瞬間は1本、同時に鳴るのは2本までにした。
 * 前はその場で ノイズと発振を鳴らすだけの合成で、本人(12/9)「花火の音みたいなのはよけい。しょぼい」→ 止めて、無音の所が残っていた。
 * いまは 作りこんだ音の素材(public/duel/fx/*.mp3、scripts/duel-fx-sound.mjs が作る)を鳴らす:
 *   当たり3段・会心・よく効いた・とどめ・属性ごとの「放つ / 当たる」20本・溜め・風切り・斬る・踏む・電撃・鐘・割れる・水・風 ほか。
 * 1発ごとに 高さを少し変え(同じ音が続いても機械的に聞こえない)、鳴る場所に合わせて左右に振る。
 * 旅の音を切っている間(duel:quest:mute:v1 = 1)は鳴らさない。呼ぶ側が sndMute で決めてもよい。
 */
let ac: AudioContext | null = null, out: GainNode | null = null;
let force = false;
let mutedFn: () => boolean = () => { try { return localStorage.getItem('duel:quest:mute:v1') === '1'; } catch { return false; } };
/** 演出を見るページ用: 旅の設定に関係なく鳴らす */
export const sndForce = (v: boolean) => { force = v; };
/** 鳴らすかどうかを呼ぶ側が決める(個人用のカードの戦いは、別の設定を見る) */
export const sndMute = (f: () => boolean) => { mutedFn = f; };
let base = '/duel/fx/';
export const sndBase = (p: string) => { base = p; };

export const SND_ALL = ['hit-1', 'hit-2', 'hit-3', 'crit', 'super', 'weak', 'kill', 'cutin', 'charge', 'whoosh', 'whoosh-l', 'slash', 'stomp', 'zap', 'pop', 'chime', 'rumble', 'splash', 'shatter', 'wind', 'tick',
    'fire-cast', 'fire-hit', 'water-cast', 'water-hit', 'grass-cast', 'grass-hit', 'thunder-cast', 'thunder-hit', 'ice-cast', 'ice-hit', 'earth-cast', 'earth-hit', 'sky-cast', 'sky-hit', 'poison-cast', 'poison-hit', 'dark-cast', 'dark-hit', 'spirit-cast', 'spirit-hit',
    'summon', 'vanish', 'buff', 'debuff', 'heal', 'level', 'evolve', 'intro', 'ok', 'click'] as const;

const bufs = new Map<string, AudioBuffer | null>(), pending = new Map<string, Promise<AudioBuffer | null>>();
function ctx(): AudioContext | null {
    if (typeof window === 'undefined' || (!force && mutedFn())) return null;
    try {
        if (!ac) {
            const A = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; ac = new A();
            out = ac.createGain(); out.gain.value = .8;
            const comp = ac.createDynamicsCompressor(); comp.threshold.value = -6; comp.ratio.value = 3; comp.attack.value = .002; comp.release.value = .16;
            out.connect(comp); comp.connect(ac.destination);
        }
        if (ac.state !== 'running') void ac.resume();   // iPhone は 電話や別のアプリのあと 'interrupted' になる。'suspended' だけ見ていると 効果音が戻らない
        return ac;
    } catch { return null; }
}
function load(name: string): Promise<AudioBuffer | null> {
    const had = pending.get(name); if (had) return had;
    const p = (async () => {
        try { const a = ac; if (!a) return null; const r = await fetch(`${base}${name}.mp3?v=3`); if (!r.ok) throw new Error(String(r.status)); const b = await a.decodeAudioData(await r.arrayBuffer()); bufs.set(name, b); return b; }
        catch { bufs.set(name, null); return null; }
    })();
    pending.set(name, p); return p;
}
/** 先に読んでおく(最初の1発が遅れないように)。戦いに入ったら呼ぶ */
export function sndWarm(names: readonly string[] = SND_ALL) { if (!ctx()) return; for (const n of names) void load(n); }

function fire(a: AudioContext, b: AudioBuffer, when: number, o: { vol?: number; rate?: number; x?: number }) {
    if (!out) return;
    const s = a.createBufferSource(); s.buffer = b; s.playbackRate.value = (o.rate ?? 1) * (1 + (Math.random() - .5) * .03);
    const g = a.createGain(); g.gain.value = Math.min(1, (o.vol ?? 1) * (1 + (Math.random() - .5) * .08));
    s.connect(g);
    if (typeof a.createStereoPanner === 'function') { const p = a.createStereoPanner(); p.pan.value = Math.max(-.7, Math.min(.7, ((o.x ?? .5) - .5) * 1.4)); g.connect(p); p.connect(out); } else g.connect(out);
    s.start(Math.max(a.currentTime, when));
}
/** 鳴らす予定の時刻。重なりすぎを止めるのに使う(同じ音は 0.09秒 あける、同じ瞬間に鳴るのは2本まで) */
let booked: { t: number; n: string }[] = [];
/** 音を1つ鳴らす。at = 今から何ミリ秒後、x = 画面の左右(0〜1) */
export function snd(name: string, at = 0, o: { vol?: number; rate?: number; x?: number } = {}) {
    const a = ctx(); if (!a) return;
    const when = a.currentTime + Math.max(0, at) / 1000, b = bufs.get(name);
    booked = booked.filter(x => x.t > a.currentTime - .5);
    if (booked.some(x => x.n === name && Math.abs(x.t - when) < .09) || booked.filter(x => Math.abs(x.t - when) < .06).length >= 2) return;
    booked.push({ t: when, n: name });
    if (b) { fire(a, b, when, o); return; }
    if (b === null) return;
    // まだ読めていない: 読めたら鳴らす。遅れすぎたら(0.25秒)鳴らさない
    void load(name).then(x => { if (x && ac && ac.currentTime - when < .25) fire(ac, x, when, o); });
}

const S = (ms: number) => Math.max(0, ms);
/** 溜め(技を出す前) */
export function sndCharge(at = 0) { snd('charge', S(at), { vol: .7 }); }
/** 風切り(飛んでいく・突っこむ) */
export function sndWhoosh(at = 0, dur = .28) { snd(dur > .34 ? 'whoosh-l' : 'whoosh', S(at), { vol: .7 }); }
/** 当たった瞬間。power 1〜3 */
export function sndBoom(at = 0, power = 1) { snd(`hit-${Math.max(1, Math.min(3, Math.round(power)))}`, S(at)); }
/** 属性ごとの当たり(当たった瞬間に重ねる) */
export function sndElement(el: string, at = 0) { if (el && el !== 'light') snd(`${el}-hit`, S(at), { vol: .9 }); }
/** 大技の帯が走る音 */
export function sndCutin(at = 0) { snd('cutin', S(at)); }
export function sndSummon(at = 0) { snd('summon', S(at), { vol: .8 }); }
export function sndVanish(at = 0) { snd('vanish', S(at), { vol: .8 }); }
export function sndAura(good: boolean, at = 0) { snd(good ? 'buff' : 'debuff', S(at), { vol: .8 }); }
/** とどめの一撃 */
export function sndKill(at = 0) { snd('kill', S(at), { vol: 1.1 }); }
export function sndEvolve() { snd('evolve', 0); }
