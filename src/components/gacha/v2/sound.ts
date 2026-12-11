/**
 * 名呼びの祭壇の音。全部、録音の素材から作ったファイル(public/gacha/sfx。作り方は scripts/gacha-sfx-build.mjs)。発振の音は鳴らさない。
 * 入・切は前の版と同じつまみ(../sound の setSound / soundOn)を読む。最初に押したときに wake2() で読みこむ。
 * 読みこめていない音は鳴らさない(代わりの発振音は出さない)。
 */
import { soundOn } from '../sound';

export type Sfx = 'tap' | 'stone' | 'descend' | 'glow' | 'rattle' | 'promote' | 'charge' | 'burst' | 'reveal-1' | 'reveal-2' | 'fanfare' | 'freeze' | 'flip' | 'ink' | 'star' | 'dex' | 'streak';
const NAMES: Sfx[] = ['tap', 'stone', 'descend', 'glow', 'rattle', 'promote', 'charge', 'burst', 'reveal-1', 'reveal-2', 'fanfare', 'freeze', 'flip', 'ink', 'star', 'dex', 'streak'];
const V = 1;
let ac: AudioContext | null = null, out: GainNode | null = null, asked = false;
const buf: Partial<Record<Sfx, AudioBuffer>> = {};
const live = new Set<AudioBufferSourceNode>();

export function wake2() {
    if (typeof window === 'undefined') return;
    try {
        if (!ac) {
            const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            if (!AC) return;
            ac = new AC(); out = ac.createGain(); out.gain.value = .9;
            const comp = ac.createDynamicsCompressor(); comp.threshold.value = -10; comp.ratio.value = 4;
            out.connect(comp); comp.connect(ac.destination);
        }
        if (ac.state === 'suspended') void ac.resume();
        if (!asked) {
            asked = true;
            const a = ac;
            for (const n of NAMES) fetch(`/gacha/sfx/${n}.mp3?v=${V}`).then(r => r.arrayBuffer()).then(d => a.decodeAudioData(d)).then(b => { buf[n] = b; }).catch(() => { /* 無ければ鳴らさない */ });
        }
    } catch { /* 音が出せない端末 */ }
}

/** 鳴らす。rate = 高さ(1 がそのまま)、vol = 大きさ、at = 何秒後か */
export function play(name: Sfx, o: { rate?: number; vol?: number; at?: number } = {}) {
    if (!ac || !out || !soundOn()) return;
    const b = buf[name]; if (!b) return;
    try {
        const s = ac.createBufferSource(), g = ac.createGain();
        s.buffer = b; s.playbackRate.value = o.rate ?? 1; g.gain.value = o.vol ?? 1;
        s.connect(g); g.connect(out); s.start(ac.currentTime + (o.at ?? 0));
        live.add(s); s.onended = () => live.delete(s);
    } catch { /* 同上 */ }
}
/** 鳴っている音を全部止める(とばしたとき) */
export function hush() { for (const s of live) { try { s.stop(); } catch { /* もう止まっている */ } } live.clear(); }

/** 段(白1〜虹6)ごとの高さ。上がるほど高い */
export const RATE_OF = [1, .84, .94, 1.06, 1.19, 1.33, 1.5];

/** 振動(Android) */
export function buzz2(p: number | number[]) {
    try { if (typeof navigator !== 'undefined' && 'vibrate' in navigator && (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive !== false) navigator.vibrate(p); } catch { /* 振動できない端末は何もしない */ }
}
