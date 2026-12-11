/**
 * 演出の進行役。頭脳(lib/slot)が返した1ゲームの結果を、レバー → 予告 → 停止 → 告知 → 払い出し の順に見せる。
 *
 * 決まりごと
 *   - 音・光・振動は、同じ関数の中で続けて出す(cue)。React の描き直しを待たず、DOM を直接さわる
 *   - 通常の1ゲームは 1.5 秒ほど。熱いときだけ長い。BONUS・RUSH の中は 0.8 秒ほど
 *   - 演出の中身は頭脳の Plan どおり。ここで勝手に足さない(足すと信頼度の表がうそになる)
 */
import type { Ev, Game, Mode, Sym, Tier } from '../../lib/slot/types';
import { Particles } from './particles';
import type { ReelSet } from './reels';
import type { SlotSound } from './sound';
import { TIER_COLOR, WORDS, type SlotMovie, type SlotTheme } from './theme';

export type Hud = {
    mode: Mode; big: boolean; since: number; credit: number; win: number;
    czLeft: number; rushLeft: number; chain: number;
    result: null | { title: string; gain: number; chain: number; games: number };
    btn: '' | 'push' | 'hold' | 'mash';
    busy: boolean;
};
export type RushCard = { en: string; ja: string };
/**
 * 台の外(うしろで騒ぐモンスターなど)に知らせる合図。音・光と同じ瞬間に出る。
 *   lever  レバーを叩いた / stop  リールが1本止まった(n = 0,1,2)
 *   heat   予告の段の色が変わった(tier 0 無 1 白 2 青 3 緑 4 赤 5 金 6 虹)
 *   hold・stage・crack  先読み(tier か n に段)
 *   cutin・giji・reach・super・button・freeze・yaku  予告とリーチ
 *   miss・revive・win・small  結果(win の prem = 上の当たり、small の flag = 小役の名前)
 *   result 1ゲームの結果が画面に出た(game に全部入っている) / ev  頭脳の出来事(CZ・BONUS・RUSH の出入りなど)
 *   mode   台の状態が変わった
 */
export type SlotCue = { t: 'lever' | 'stop' | 'heat' | 'hold' | 'stage' | 'crack' | 'cutin' | 'giji' | 'reach' | 'super' | 'button' | 'freeze' | 'yaku' | 'miss' | 'revive' | 'win' | 'small' | 'result' | 'ev' | 'mode'; tier?: number; n?: number; mode?: Mode; prem?: boolean; flag?: string; game?: Game; ev?: Ev };
type Opts = { root: HTMLElement; reels: ReelSet; snd: SlotSound; theme: SlotTheme; mini: boolean; setHud: (p: Partial<Hud>) => void; meoshi: () => boolean; nextCard: () => RushCard | null; onCue?: (c: SlotCue) => void };
const BG = ['day', 'dusk', 'night'] as const;

export class Director {
    private dead = false;
    private hurry = false;
    private fx: Particles | null = null;
    private bg = 'day';
    private crack = 0;
    private rushLeft = 0;
    private tapWait: (() => void) | null = null;
    private prompt: null | { kind: 'push' | 'hold' | 'mash'; p: number; done: () => void; down: number; timer: number } = null;
    private landHigh = false;
    private quick = false;
    busy = false;

    constructor(private o: Opts) {
        const cv = this.q('fx') as HTMLCanvasElement | null;
        if (cv) this.fx = new Particles(cv);
        o.reels.onLand = i => this.land(i);
        this.loadFilms();
    }
    destroy() { this.dead = true; this.movieOff(); Object.values(this.films).forEach(u => URL.revokeObjectURL(u)); this.fx?.stop(); this.tapWait?.(); if (this.prompt) { window.clearInterval(this.prompt.timer); this.prompt.done(); } this.o.snd.spin(false); this.o.snd.bgm(null); }
    resize(w: number, h: number) { this.fx?.resize(w, h); }

    // ── 小道具 ──
    private q(k: string) { return this.o.root.querySelector<HTMLElement>(`[data-k="${k}"]`); }
    private wait(ms: number) { return new Promise<void>(res => { if (this.dead) return res(); window.setTimeout(res, this.hurry ? ms * .25 : ms); }); }
    /** 目押しなら、タップを待つ(待ちすぎたら自動で止まる)。自動なら ms 待つ */
    private gap(ms: number) {
        if (!this.o.meoshi() || this.quick) return this.wait(ms);
        return new Promise<void>(res => { const t = window.setTimeout(() => { this.tapWait = null; res(); }, 4000); this.tapWait = () => { window.clearTimeout(t); this.tapWait = null; res(); }; });
    }
    private anim(k: string | HTMLElement | null, frames: Keyframe[], ms: number, o: KeyframeAnimationOptions = {}) {
        const el = typeof k === 'string' ? this.q(k) : k;
        if (!el || this.dead) return Promise.resolve();
        return el.animate(frames, { duration: ms, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards', ...o }).finished.then(() => undefined, () => undefined);
    }
    private cls(k: string, name: string, on: boolean) { this.q(k)?.classList.toggle(name, on); }
    private heat = -1;
    private mode = '';
    /** 外への合図。聞く側が転んでも、台は止めない */
    private cue(c: SlotCue) { try { this.o.onCue?.(c); } catch { /* 聞く側の失敗は台に持ちこまない */ } }
    private attr(name: string, v: string) { this.o.root.setAttribute(name, v); if (name === 'data-mode' && v !== this.mode) { this.mode = v; this.cue({ t: 'mode', mode: v as Mode }); } }
    private tier(t: number) { this.o.root.style.setProperty('--tc', TIER_COLOR[t] || '#ffcc33'); this.attr('data-heat', String(t)); if (t !== this.heat) { this.heat = t; this.cue({ t: 'heat', tier: t }); } }
    private flash(op = .85, ms = 260) { void this.anim('flash', [{ opacity: op }, { opacity: 0 }], ms, { easing: 'ease-out' }); }
    private rflash(op = .6, ms = 220) { void this.anim('rflash', [{ opacity: op }, { opacity: 0 }], ms, { easing: 'ease-out' }); }
    private shake(power = 1, ms = 320) {
        const p = power * 5, u = (n: number) => `calc(var(--u) * ${n})`;
        void this.anim('body', [{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(${u(p)},${u(-p * .6)},0)` }, { transform: `translate3d(${u(-p)},${u(p * .5)},0)` }, { transform: `translate3d(${u(p * .5)},${u(p * .3)},0)` }, { transform: `translate3d(${u(-p * .3)},${u(-p * .2)},0)` }, { transform: 'translate3d(0,0,0)' }], ms, { easing: 'linear', fill: 'none' });
    }
    /** 大きな文字を出す。ms のあいだ見せて消す */
    private async word(text: string, o: { cls?: string; ms?: number } = {}) {
        const el = this.q('word'); if (!el) return;
        el.textContent = text; el.className = `sx-word ${o.cls || ''}`;
        const card = this.q('card'); card?.style.setProperty('opacity', '.1'); // 大きな文字を、札の英語と重ねない
        const y = 'translateY(-50%)';
        await this.anim(el, [{ opacity: 0, transform: `${y} scale(2.6)` }, { opacity: 1, transform: `${y} scale(.92)`, offset: .55 }, { opacity: 1, transform: `${y} scale(1.06)`, offset: .8 }, { opacity: 1, transform: `${y} scale(1)` }], 260);
        await this.wait(o.ms ?? 900);
        await this.anim(el, [{ opacity: 1, transform: `${y} scale(1)` }, { opacity: 0, transform: `${y} scale(1.5)` }], 160, { easing: 'ease-in' });
        card?.style.removeProperty('opacity');
    }
    private setBg(name: string) { if (this.bg === name) return; this.bg = name; this.q('lcd')?.setAttribute('data-bg', name); }
    private lamp(on: boolean, rb = false) { const l = this.q('lamp'); if (!l) return; l.classList.toggle('on', on); l.classList.toggle('rb', on && rb); this.cls('lampglow', 'on', on); }
    /** リールが止まった瞬間。音・光・振動を同じところで出す */
    private land(i: number) {
        if (this.dead) return;
        this.o.snd.stop(i, i === 0 && this.landHigh); this.cue({ t: 'stop', n: i });
        this.shelf(i);
        // 止まった所に小さい火花(結果を先に言うものではない。どのゲームでも同じだけ出る)
        if (!this.quick) this.fx?.burst([.24, .5, .76][i], .56, 5, { hue: 46, power: .22 });
        if (i === 0 && this.landHigh) { this.tier(Math.max(3, Number(this.o.root.getAttribute('data-heat')) || 0)); this.rflash(.5, 300); this.landHigh = false; }
        if (this.o.reels.spinning() <= 1) this.o.snd.spin(false);
    }

    /** 上の画面で動画を流す。先に読みこんであるものだけ(無ければ何もしない = 絵だけの演出)。流れは止めない */
    private films: Partial<Record<SlotMovie, string>> = {};
    private filmT = 0;
    private loadFilms() {
        const v = this.o.theme.video; if (!v || this.o.mini) return;
        // 台の絵と取り合わないよう、台が出てしばらくしてから、1本ずつ読む
        const keys = Object.keys(v) as SlotMovie[];
        const one = (i: number) => { const k = keys[i]; if (!k || this.dead) return; void fetch(v[k]!).then(r => r.ok ? r.blob() : null).then(b => { if (b && !this.dead) this.films[k] = URL.createObjectURL(b); }).catch(() => { /* 読めなければ絵だけ */ }).then(() => one(i + 1)); };
        window.setTimeout(() => one(0), 3500);
    }
    private movie(name: SlotMovie, rate = 1) {
        const el = this.q('mov') as HTMLVideoElement | null, src = this.films[name]; if (!el || !src) return;
        window.clearTimeout(this.filmT);
        el.muted = true; el.src = src; el.playbackRate = rate; el.currentTime = 0;
        el.onended = () => this.movieOff();
        void el.play().then(() => { el.playbackRate = rate; el.classList.add('on'); this.cls('lcd', 'film', true); }).catch(() => { /* 再生できなければ絵だけ */ });
        this.filmT = window.setTimeout(() => this.movieOff(), 5200);
    }
    private movieOff() { window.clearTimeout(this.filmT); const el = this.q('mov') as HTMLVideoElement | null; if (!el) return; el.classList.remove('on'); this.cls('lcd', 'film', false); el.pause(); }
    /** 上の画面の棚。止まったリールの中段のカード・モンスターを、大きく出す。i を渡さなければ全部しまう */
    private shelf(i?: number) {
        const box = this.q('shelf'); if (!box) return;
        const cells = Array.from(box.children) as HTMLElement[];
        if (i == null) { box.classList.remove('hit'); cells.forEach(c => c.classList.remove('on')); return; }
        const a = this.o.reels.artAt(i), c = cells[i]; if (!c) return;
        if (!a) { c.classList.remove('on'); return; }
        c.classList.toggle('mon', a.kind === 'monster');
        c.style.backgroundImage = `url("${a.src}")`; c.style.setProperty('--rc', a.color);
        const [b, sp] = [c.querySelector('b'), c.querySelector('span')];
        if (b) b.textContent = a.label || ''; if (sp) sp.textContent = a.sub || '';
        c.classList.add('on');
    }
    /** 中段に同じ絵が3つそろったら、棚を光らせて、意味も出す */
    private shelfLine() {
        const a = [0, 1, 2].map(i => this.o.reels.artAt(i));
        if (a[0] && a[1] && a[2] && a[0].sym === a[1].sym && a[1].sym === a[2].sym) this.q('shelf')?.classList.add('hit');
    }
    /** 画面を、いまの状態に合わせる(読みこんだ直後・状態を戻したとき) */
    sync(s: Game['state']) {
        this.attr('data-mode', s.mode);
        this.rushLeft = s.rushLeft;
        this.o.setHud({ mode: s.mode, big: s.bonusBig, since: s.since, credit: s.credit, win: 0, czLeft: s.czLeft, rushLeft: s.rushLeft, chain: s.chain, result: null, btn: '', busy: false });
        this.setBg(s.mode === 'CZ' || s.mode === 'FEVER' ? 'zone' : s.mode === 'RUSH' ? 'night' : s.mode === 'AFTER' ? 'dusk' : s.mode === 'NORMAL' && s.zencho ? BG[s.zencho.stage] : 'day');
        this.cls('lcd', 'dim', false); this.cls('lcd', 'scene', false); this.cls('res', 'on', false); this.cls('card', 'has', false);
        this.crack = s.zencho ? s.zencho.crack : 0; this.q('lcd')?.setAttribute('data-crack', String(this.crack));
        this.tier(0); this.lamp(false);
        if (!this.o.snd.set.mute) this.o.snd.bgm(s.mode === 'RUSH' || s.mode === 'FEVER' ? 'rush' : s.mode === 'BONUS' ? 'bonus' : null, s.mode === 'FEVER' ? 1.12 : 1);
    }

    /** ボタンが押された(まわす・PUSH・目押しの停止・早送り)。true = この台が使った */
    press(down: boolean): boolean {
        const p = this.prompt;
        if (p) {
            if (p.kind === 'push') { if (down) this.fire(); }
            else if (p.kind === 'mash') { if (down) { p.p = Math.min(100, p.p + 13); this.o.snd.buttonTick(p.p / 13); this.gauge(); if (p.p >= 100) this.fire(); } }
            else p.down = down ? performance.now() : 0;
            return true;
        }
        if (!down) return this.busy;
        if (this.tapWait) { this.tapWait(); return true; }
        if (this.busy) { if (this.quick || !this.hot) this.hurry = true; return true; }
        return false;
    }
    private hot = false;
    private gauge() { const p = this.prompt; if (p) this.q('btnp')?.style.setProperty('--p', String(p.p)); }
    private fire() {
        const p = this.prompt; if (!p) return;
        window.clearInterval(p.timer); this.prompt = null;
        this.cls('btnp', 'on', false); this.cls('big', 'hot', false); this.o.setHud({ btn: '' });
        this.o.snd.buttonFire(); this.flash(.7, 200); this.shake(1.2);
        p.done();
    }
    /** ボタン演出。押されるか、待ちきれなくなったら進む */
    private button(kind: 'push' | 'hold' | 'mash') {
        return new Promise<void>(res => {
            if (this.dead) return res();
            const el = this.q('btnp');
            if (el) { el.style.setProperty('--p', '0'); const b = el.querySelector('b'), i = el.querySelector('i'); if (b) b.textContent = WORDS.push; if (i) i.textContent = kind === 'hold' ? WORDS.hold : kind === 'mash' ? WORDS.mash : ''; }
            this.cls('btnp', 'on', true); this.cls('big', 'hot', true); this.o.setHud({ btn: kind });
            this.o.snd.buttonUp(); this.cue({ t: 'button' });
            const t0 = performance.now(), limit = kind === 'push' ? 2600 : 3600;
            const timer = window.setInterval(() => {
                const p = this.prompt; if (!p) return;
                if (kind === 'hold' && p.down) { p.p = Math.min(100, ((performance.now() - p.down) / 900) * 100); this.gauge(); if (p.p >= 100) this.fire(); }
                if (performance.now() - t0 > limit) this.fire();
            }, 40);
            this.prompt = { kind, p: 0, done: res, down: 0, timer };
        });
    }

    /** 1ゲームを見せる */
    async play(g: Game) {
        const { reels, snd, setHud } = this.o, p = g.plan, T = WORDS;
        this.busy = true; this.hurry = false;
        this.quick = g.modeBefore === 'BONUS' || g.modeBefore === 'RUSH' || g.modeBefore === 'FEVER';
        this.hot = p.reach || p.freeze || p.cutin >= 3 || p.giji > 0 || g.hit || g.events.length > 0;
        setHud({ busy: true, win: 0, result: null });
        reels.flash(null); this.cls('res', 'on', false);

        // ── レバー ──
        snd.unlock();
        if (!p.pre) this.lamp(false);
        this.tier(0); this.cls('glow', 'on', false);
        snd.lever(p.lever); this.cue({ t: 'lever', mode: g.modeBefore, flag: p.lever });
        this.shelf(); this.movieOff();
        void this.anim('big', [{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(calc(var(--u) * 5)) scale(.96)' }, { transform: 'translateY(0) scale(1)' }], 140, { fill: 'none' });
        if (p.lever === 'heavy') this.shake(.8, 260);
        this.pre(g);
        if (p.pre) { this.lamp(true, g.prem); snd.lamp(); this.flash(.5, 200); }
        if (this.quick) { this.rushLeft = Math.max(0, this.rushLeft - (g.modeBefore === 'RUSH' ? 1 : 0)); setHud({ rushLeft: this.rushLeft }); this.card(); }
        if (g.modeBefore === 'CZ') setHud({ czLeft: Math.max(0, g.state.mode === 'CZ' ? g.state.czLeft : 0) });
        if (p.freeze) await this.freeze();

        // ── 回転 ──
        const slow = p.freeze ? 9 : undefined;
        const startAll = (v?: number) => { [0, 1, 2].forEach(i => window.setTimeout(() => { if (!this.dead) reels.start(i, v); }, i * 45)); snd.spin(true); };
        startAll(slow);
        if (p.freeze) { await this.wait(900); [0, 1, 2].forEach(i => reels.speed(i, 26)); }
        if (p.cutin && !this.quick) { await this.wait(160); await this.cutin(p.cutin); }
        const D = this.quick ? [230, 110, 110] : [430, 200, 200];
        const fin = g.steps[g.steps.length - 1], before = p.revive ? g.steps[g.steps.length - 2] : null;

        // ── 擬似連 ──
        for (let k = 0; k < p.giji; k++) {
            const s = g.steps[k];
            await this.gap(D[0]); await reels.stop(0, s[0]);
            await this.gap(D[1]); await reels.stop(1, s[1]);
            await this.gap(D[2]); await reels.stop(2, s[2]);
            await this.wait(140);
            [0, 1, 2].forEach(i => reels.jolt(i)); snd.giji(k + 1); this.cue({ t: 'giji', n: k + 1 }); this.tier(Math.min(5, 2 + k * 2)); this.rflash(.5); this.shake(.7);
            await this.word(`${T.giji} ×${k + 2}`, { cls: 's', ms: 420 });
            startAll();
        }

        // ── 停止 ──
        this.landHigh = p.stopHigh;
        await this.gap(D[0]); await reels.stop(0, fin[0]);
        await this.gap(D[1]); await reels.stop(1, fin[1]);
        if (p.reach) {
            // リーチ: 2つそろって、3つめがゆっくり
            snd.reach(); this.cue({ t: 'reach', tier: p.cutin }); this.tier(Math.max(p.sup ? 4 : 3, p.cutin)); this.cls('glow', 'on', true);
            void this.word(T.reach, { cls: 's', ms: 380 });
            if (p.sup) await this.superReach(g);
            else for (let k = 0; k < 3; k++) { await this.wait(400); snd.pulse(k); this.rflash(.25, 300); }
            if (p.button) await this.button(p.button);
            await this.gap(120);
            const end = reels.stop(2, (before || fin)[2], { crawl: true });
            let k = 0; const beat = window.setInterval(() => { snd.pulse(3 + k++); }, 330);
            await end; window.clearInterval(beat);
            if (before) {
                // 復活: 外れで止まったあと、もう一度だけ動いてそろう
                snd.miss(); this.cue({ t: 'miss' }); this.cls('lcd', 'dim', true); this.cls('glow', 'on', false);
                await this.wait(760);
                snd.revive(); this.cue({ t: 'revive' }); this.cls('lcd', 'dim', false); this.flash(.6, 220); this.tier(5);
                void this.word(T.revive, { ms: 500 });
                await reels.step(2, fin[2], 420);
            }
            if (p.sup) await this.superEnd(g);
            this.cls('glow', 'on', false);
        } else { await this.gap(D[2]); await reels.stop(2, fin[2]); }
        snd.spin(false);
        if (p.yaku) void this.anim('yaku', [{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(0,-130%,0)' }], 300, { easing: 'ease-in' }).then(() => this.cls('yaku', 'lit', false));

        // ── 結果 ──
        await this.result(g);
        this.shelfLine();
        this.cue({ t: 'result', game: g });
        for (const e of g.events) await this.event(e, g);
        const s = g.state;
        this.rushLeft = s.rushLeft;
        this.attr('data-mode', s.mode);
        setHud({ mode: s.mode, big: s.bonusBig, since: s.since, credit: s.credit, czLeft: s.czLeft, rushLeft: s.rushLeft, chain: s.chain, busy: false });
        if (!g.hit && !p.pre) this.tier(0);
        if (s.mode === 'NORMAL' && !s.zencho) { this.setBg('day'); if (this.crack) { this.crack = 0; this.q('lcd')?.setAttribute('data-crack', '0'); } }
        this.busy = false; this.hurry = false;
    }

    /** 先読み: 保留の色・ステージ・ひび。レバーの瞬間に出す */
    private pre(g: Game) {
        const p = g.plan, snd = this.o.snd;
        const orb = this.q('orb');
        if (orb) {
            const was = orb.getAttribute('data-t') || '1';
            orb.setAttribute('data-t', String(p.hold));
            if (String(p.hold) !== was && p.hold > 1) { snd.hold(p.hold); this.cue({ t: 'hold', tier: p.hold }); void this.anim(orb, [{ transform: 'scale(2.4)' }, { transform: 'scale(1)' }], 320, { fill: 'none' }); if (p.hold >= 4) { this.tier(p.hold); this.rflash(.35, 260); } }
        }
        if (g.modeBefore !== 'NORMAL') return;
        const want = BG[p.stage];
        if (want !== this.bg && (this.bg === 'day' || this.bg === 'dusk' || this.bg === 'night')) { this.setBg(want); snd.stage(p.stage); this.cue({ t: 'stage', n: p.stage }); void this.anim('lcd', [{ filter: 'brightness(2.2)' }, { filter: 'brightness(1)' }], 500, { fill: 'none' }); }
        if (p.crack !== this.crack) {
            if (p.crack > this.crack) { snd.crack(p.crack); this.cue({ t: 'crack', n: p.crack }); this.shake(p.crack >= 3 ? 1.4 : .5, 260); if (p.crack >= 3) { this.flash(.9, 400); this.tier(5); this.fx?.burst(.5, .24, 40, { hue: 200, power: .9 }); } }
            this.crack = p.crack; this.q('lcd')?.setAttribute('data-crack', String(p.crack));
        }
    }

    /** フリーズ: 回らない。暗くなって、鼓動のあと、ゆっくり回り出す */
    private async freeze() {
        const snd = this.o.snd;
        snd.spin(false); snd.bgm(null);
        void this.anim('black', [{ opacity: 0 }, { opacity: .93 }], 120);
        snd.freeze(); this.cue({ t: 'freeze' });
        await this.wait(1300);
        for (let k = 0; k < 3; k++) { snd.beat(); void this.anim('black', [{ opacity: .93 }, { opacity: .55 }, { opacity: .93 }], 420, { easing: 'ease-out' }); this.shake(.5, 200); await this.wait(720 - k * 90); }
        this.tier(6); this.flash(1, 600); this.shake(1.6, 500); snd.cutin(6);
        this.fx?.burst(.5, .45, 90, { rainbow: true, power: 1.2 });
        void this.anim('black', [{ opacity: .93 }, { opacity: 0 }], 500);
    }

    /** カットイン: 人物が横から。色は段どおり */
    private async cutin(t: Tier) {
        const el = this.q('cut'), img = el?.querySelector('img') as HTMLImageElement | null; if (!el) return;
        const th = this.o.theme;
        if (img) img.src = t >= 5 ? th.partner : th.cutin[t <= 2 ? 0 : t === 3 ? 1 : 2];
        el.classList.toggle('rb', t === 6);
        this.tier(t); this.o.snd.cutin(t); this.cue({ t: 'cutin', tier: t });
        if (t >= 4) { this.rflash(.5); this.shake(t >= 5 ? 1.2 : .7); }
        if (t >= 5) { this.flash(.6, 260); this.fx?.burst(.5, .24, t === 6 ? 70 : 36, { rainbow: t === 6, hue: 46, power: 1 }); }
        const sk = 'skewX(-12deg)', hold = t >= 4 ? 820 : 430;
        await this.anim(el, [{ transform: `translate3d(-115%,0,0) ${sk}` }, { transform: `translate3d(0,0,0) ${sk}` }], 170);
        void this.anim(img, [{ transform: 'translate3d(22%,0,0) skewX(12deg)' }, { transform: 'translate3d(0,0,0) skewX(12deg)' }], hold + 170, { easing: 'ease-out' });
        await this.anim(el, [{ transform: `translate3d(0,0,0) ${sk}` }, { transform: `translate3d(4%,0,0) ${sk}` }], hold, { easing: 'linear' });
        await this.anim(el, [{ transform: `translate3d(4%,0,0) ${sk}` }, { transform: `translate3d(115%,0,0) ${sk}` }], 140, { easing: 'ease-in' });
    }

    /** スーパーリーチ: 画面が変わって、相棒が戦う */
    private superBg = 'day';
    private async superReach(g: Game) {
        const snd = this.o.snd, p = g.plan;
        this.superBg = this.bg;
        snd.superIn(); this.cue({ t: 'super' });
        void this.anim('lcd', [{ filter: 'brightness(1)' }, { filter: 'brightness(3)' }, { filter: 'brightness(1)' }], 500, { fill: 'none', easing: 'ease-out' });
        this.cls('lcd', 'scene', true);
        await this.wait(200);
        this.setBg('battle'); this.tier(4);
        this.movie('battle', 1.15);
        const u = (n: number) => `calc(var(--u) * ${n})`;
        void this.anim('riv', [{ opacity: 0, transform: 'translate3d(60%,0,0)' }, { opacity: 1, transform: 'translate3d(0,0,0)' }], 520);
        void this.anim('pal', [{ transform: 'translate3d(0,0,0) scale(1)' }, { transform: `translate3d(${u(26)},0,0) scale(1.18)` }], 520);
        await this.wait(900);
        this.flash(.5, 200); this.shake(1);
        // 打ち合い 3回
        for (let k = 0; k < 3; k++) {
            await this.wait(430);
            void this.anim('pal', [{ transform: `translate3d(${u(26)},0,0) scale(1.18)` }, { transform: `translate3d(${u(96)},${u(-10)},0) scale(1.24)` }, { transform: `translate3d(${u(26)},0,0) scale(1.18)` }], 300, { easing: 'ease-in-out' });
            void this.anim('riv', [{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(${u(-64)},0,0)` }, { transform: 'translate3d(0,0,0)' }], 300, { easing: 'ease-in-out' });
            await this.wait(140);
            snd.clash(k); this.shake(.6 + k * .25, 220); this.rflash(.3, 200);
            void this.anim('hit', [{ opacity: 1, transform: 'scale(.3)' }, { opacity: 0, transform: 'scale(1.5)' }], 260, { easing: 'ease-out', fill: 'none' });
            this.fx?.burst(.5, .26, 14, { hue: 30, power: .7 });
            if (k === 1 && p.yaku) { await this.wait(260); this.yaku(); await this.wait(500); }
        }
        await this.wait(380);
    }
    /** 役物が落ちる */
    private yaku() {
        this.cls('yaku', 'lit', true);
        this.o.snd.yaku(); this.cue({ t: 'yaku' }); this.flash(.8, 300); this.shake(1.8, 460); this.tier(5);
        this.fx?.burst(.5, .14, 60, { hue: 46, power: 1.1 });
        const m = this.o.mini ? ' scale(.7)' : '';
        void this.anim('yaku', [{ transform: `translate3d(0,-130%,0)${m}` }, { transform: `translate3d(0,6%,0)${m}`, offset: .55 }, { transform: `translate3d(0,-5%,0)${m}`, offset: .78 }, { transform: `translate3d(0,0,0)${m}` }], 300, { easing: 'ease-in' });
    }
    private async superEnd(g: Game) {
        this.movieOff();
        const u = (n: number) => `calc(var(--u) * ${n})`;
        if (g.hit) {
            // 相棒の一撃で、相手が吹き飛ぶ
            void this.anim('pal', [{ transform: `translate3d(${u(26)},0,0) scale(1.18)` }, { transform: `translate3d(${u(150)},${u(-16)},0) scale(1.4)` }, { transform: `translate3d(${u(40)},0,0) scale(1.2)` }], 420, { easing: 'ease-in-out' });
            await this.wait(170);
            this.o.snd.clash(4); this.flash(.9, 300); this.shake(1.6, 400);
            void this.anim('riv', [{ opacity: 1, transform: 'translate3d(0,0,0) rotate(0)' }, { opacity: 0, transform: 'translate3d(90%,-60%,0) rotate(50deg)' }], 420, { easing: 'ease-out' });
            await this.wait(300);
        } else {
            void this.anim('riv', [{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(${u(-90)},0,0)` }, { transform: 'translate3d(0,0,0)' }], 360, { easing: 'ease-in-out' });
            await this.wait(150);
            this.o.snd.clash(0); this.shake(.8);
            void this.anim('pal', [{ transform: `translate3d(${u(26)},0,0) scale(1.18) rotate(0)` }, { transform: `translate3d(${u(-30)},${u(10)},0) scale(1.05) rotate(-14deg)` }], 320, { easing: 'ease-out' });
            this.cls('lcd', 'dim', true); this.o.snd.miss(); this.cue({ t: 'miss' });
            await this.wait(620);
            void this.anim('riv', [{ opacity: 1 }, { opacity: 0 }], 260);
        }
        this.cls('lcd', 'dim', false); this.cls('lcd', 'scene', false);
        this.setBg(this.superBg);
        void this.anim('pal', [{ transform: 'translate3d(0,0,0) scale(1) rotate(0)' }], 260);
        void this.anim('riv', [{ opacity: 0, transform: 'translate3d(60%,0,0)' }], 10);
    }

    /** 止まったあとの見せ方 */
    private async result(g: Game) {
        const { reels, snd, setHud } = this.o, p = g.plan, f = g.flag, T = WORDS;
        const coins = (n: number) => { for (let k = 0; k < Math.min(8, n); k++) snd.coin(k * .05); };
        if (g.hit) {
            // 当たり: 一瞬止めてから、光・音・振動を同時に
            reels.flash(g.lineSym);
            await this.wait(110);
            this.tier(g.prem ? 6 : 5);
            this.flash(.95, 420); this.shake(g.prem ? 2 : 1.4, 520); snd.win(g.prem); this.cue({ t: 'win', prem: g.prem }); this.movie('bonus');
            this.lamp(true, g.prem); this.cls('edge', 'on', true); this.cls('edge', 'pulse', true);
            this.fx?.burst(.5, .58, g.prem ? 150 : 90, { coin: true, power: 1.3 });
            this.fx?.burst(.5, .58, 60, { rainbow: g.prem, hue: 46, power: 1.5 });
            void this.anim('pal', [{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(0,-22%,0)' }, { transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(0,-12%,0)' }, { transform: 'translate3d(0,0,0)' }], 700, { fill: 'none', easing: 'ease-out' });
            if (f === 'bonus' || f === 'big') await this.word(f === 'big' ? T.big : T.bonus, { cls: f === 'big' ? 'rb s' : 's', ms: f === 'big' ? 1500 : 1100 });
            else await this.wait(500);
            this.cls('edge', 'on', false); this.cls('edge', 'pulse', false);
            return;
        }
        if (p.lamp) this.lamp(true);
        if (this.quick) {
            reels.flash(g.lineSym);
            if (f === 'bell') { coins(3); setHud({ win: g.payout, credit: g.state.credit }); }
            await this.wait(f === 'bell' ? 170 : 60);
            return;
        }
        if (f === 'bell' || f === 'replay') {
            reels.flash(g.lineSym); snd.small(f); this.cue({ t: 'small', flag: f }); if (g.payout) coins(g.payout); this.tier(1); this.rflash(f === 'bell' ? .45 : .3); setHud({ win: g.payout, credit: g.state.credit });
            // 小役でも、そろった列からコインと火花が出て、相棒が跳ねる(2026-12-11 本人「演出をもっと楽しく」)
            if (f === 'bell') { this.fx?.burst(.5, .56, Math.min(36, 10 + g.payout * 3), { coin: true, power: .75 }); this.fx?.burst(.5, .56, 22, { hue: 46, power: .9 }); this.shake(.45, 220); }
            else this.fx?.burst(.5, .56, 26, { hue: 205, power: .8 });
            this.hop(); void this.anim('winseg', [{ transform: 'scale(1.35)' }, { transform: 'scale(1)' }], 320, { fill: 'none' });
            await this.wait(380);
        }
        else if (f === 'cherry') { reels.flash('CHERRY', [1, -1, -1]); snd.small('cherry'); this.cue({ t: 'small', flag: 'cherry' }); setHud({ win: g.payout, credit: g.state.credit }); this.fx?.burst(.24, .56, 24, { hue: 350, power: .8 }); this.rflash(.3); this.hop(); void this.anim('winseg', [{ transform: 'scale(1.35)' }, { transform: 'scale(1)' }], 320, { fill: 'none' }); await this.wait(340); }
        else if (f === 'chance') { reels.flash('FACE', [-1, 1, -1]); snd.chance(); this.cue({ t: 'small', flag: 'chance' }); this.tier(1); this.rflash(.5, 400); this.cls('edge', 'on', true); await this.wait(520); this.cls('edge', 'on', false); }
        else if (f === 'cz') { reels.flash('BAR'); }
        else if (p.reach && !p.sup && !p.revive) { snd.miss(); this.cue({ t: 'miss' }); void this.anim('pal', [{ transform: 'rotate(0)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(0)' }], 420, { fill: 'none' }); await this.wait(360); }
        else await this.wait(120);
    }

    /** 相棒がひと跳ね */
    private hop() { void this.anim('pal', [{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(0,-16%,0) scale(1.05)' }, { transform: 'translate3d(0,0,0)' }], 300, { fill: 'none', easing: 'ease-out' }); }
    /**
     * 台の下に一言が出た時の景気づけ(呼ぶ側の一言 = 札が上がった・小役。結果が出たあとにだけ呼ばれるので、当たりの予告にはならない)。
     * n = 続いている回数。続くほど火花が増えて音が上がる。5回ごとに大きく
     */
    cheer(n: number, hot = false) {
        if (this.dead) return;
        const k = Math.min(12, Math.max(1, n)), big = n >= 5 && n % 5 === 0;
        this.o.snd.combo(n);
        this.fx?.burst(.5, .36, 8 + k * 4, { hue: hot ? 20 : 46, power: .55 + k * .04, rainbow: big });
        this.hop();
        if (big || hot) { this.flash(.3, 220); this.shake(.55, 240); this.fx?.burst(.5, .36, 40, { coin: true, power: .9 }); void this.anim('lamp', [{ transform: 'scale(1.5)' }, { transform: 'scale(1)' }], 360, { fill: 'none' }); }
    }
    /** RUSH で流れる札を1枚出す */
    private card() {
        const c = this.o.nextCard(), el = this.q('card'); if (!el) return;
        el.classList.toggle('has', !!c); if (!c) return;
        const b = el.querySelector('b'), s = el.querySelector('span');
        if (b) b.textContent = c.en; if (s) s.textContent = c.ja;
        // 長い文は字を小さくして枠に収める(長い英文と解説が枠からはみ出して、残りゲーム数に重なっていた。2026-12-11)
        const n = c.en.length, fs = n <= 28 ? 22 : n <= 50 ? 18 : n <= 80 ? 15 : n <= 120 ? 12.5 : 10.5;
        if (b) (b as HTMLElement).style.fontSize = `calc(var(--u) * ${fs})`;
        if (s) (s as HTMLElement).style.display = c.ja && n <= 80 ? '' : 'none';
        void this.anim(el, [{ opacity: 0, transform: 'translate3d(40%,0,0) rotate(4deg)' }, { opacity: 1, transform: 'translate3d(0,0,0) rotate(0)' }], 220, { fill: 'none' });
    }
    /** 上乗せ: 数字が積み上がる */
    private async add(amt: number, fever: boolean) {
        const box = this.q('adds'); const { snd, setHud } = this.o;
        const steps = amt >= 100 ? [10, 30, 100] : amt >= 30 ? [10, 30] : [amt];
        for (let k = 0; k < steps.length; k++) {
            this.q('card')?.style.setProperty('opacity', '.12'); // 上乗せの数字を、札の文字と重ねない
            const n = steps[k], last = k === steps.length - 1, t = n >= 100 ? 6 : n >= 30 ? 4 : n >= 10 ? 3 : 2;
            this.tier(fever ? Math.max(t, 5) : t);
            if (box) {
                const el = document.createElement('div'); el.className = 'sx-add'; el.textContent = `+${n}`; box.appendChild(el);
                const sc = 1 + k * .45;
                void el.animate([{ opacity: 0, transform: `translateY(40%) scale(${sc * 2.2})` }, { opacity: 1, transform: `translateY(0) scale(${sc})`, offset: .3 }, { opacity: 1, transform: `translateY(-10%) scale(${sc})`, offset: .75 }, { opacity: 0, transform: `translateY(-90%) scale(${sc * .9})` }], { duration: last ? 900 : 380, easing: 'ease-out', fill: 'forwards' }).finished.then(() => el.remove(), () => el.remove());
            }
            if (last) { snd.add(amt); this.rflash(.5); this.shake(n >= 100 ? 1.6 : n >= 30 ? 1 : .4, 300); if (n >= 30) this.flash(n >= 100 ? .9 : .45, 300); this.fx?.burst(.5, .25, n >= 100 ? 120 : n >= 30 ? 50 : 16, { rainbow: n >= 100, hue: 46, power: 1 }); }
            else { snd.buttonTick(k * 4); this.rflash(.3, 160); }
            await this.wait(last ? (n >= 100 ? 1000 : n >= 30 ? 520 : 260) : 230);
        }
        this.q('card')?.style.removeProperty('opacity');
        this.rushLeft += amt; setHud({ rushLeft: this.rushLeft });
        void this.anim('rushn', [{ transform: 'scale(1.7)' }, { transform: 'scale(1)' }], 300, { fill: 'none' });
    }
    /** 継続するか、終わるか。数字が 0 になって、太鼓、の間 */
    private async suspense() {
        this.o.snd.bgm(null); this.cls('lcd', 'dim', true); this.o.snd.roll(.9);
        const t = window.setInterval(() => this.rflash(.2, 90), 110);
        await this.wait(950); window.clearInterval(t);
        this.cls('lcd', 'dim', false);
    }

    private async event(e: Game['events'][number], g: Game) {
        const { snd, setHud } = this.o, T = WORDS;
        this.cue({ t: 'ev', ev: e });
        switch (e.t) {
            case 'cz_in':
                this.attr('data-mode', 'CZ'); setHud({ mode: 'CZ', czLeft: g.state.czLeft });
                snd.czIn(); this.setBg('zone'); this.movie('zone'); this.tier(2); this.flash(.5, 260); this.fx?.burst(.5, .25, 30, { hue: 205, power: .9 });
                await this.word(T.czIn, { cls: 'blue s', ms: 800 });
                break;
            case 'cz_end': snd.czEnd(); this.setBg('day'); await this.wait(350); break;
            case 'bonus_in': this.attr('data-mode', 'BONUS'); setHud({ mode: 'BONUS', big: e.big }); snd.bgm('bonus'); break;
            case 'bonus_end':
                await this.suspense();
                if (!e.rush) { snd.rushEnd(); this.attr('data-mode', 'NORMAL'); setHud({ mode: 'NORMAL', result: { title: T.bonusEnd, gain: e.gain, chain: 0, games: 0 } }); this.cls('res', 'on', true); await this.wait(1100); }
                break;
            case 'rush_in':
                snd.rushIn();
                this.cls('lcd', 'dim', true);
                await this.wait(800);
                this.cls('lcd', 'dim', false);
                this.rushLeft = g.state.rushLeft; this.attr('data-mode', 'RUSH'); setHud({ mode: 'RUSH', rushLeft: g.state.rushLeft, chain: g.state.chain });
                this.tier(6); this.flash(1, 500); this.shake(2, 600); snd.bgm('rush'); this.setBg('night'); this.lamp(true, true); this.movie('rush');
                this.fx?.burst(.5, .4, 160, { rainbow: true, power: 1.5 }); this.fx?.burst(.5, .6, 80, { coin: true, power: 1.2 });
                await this.word(T.rushIn, { cls: 'rb', ms: 1300 });
                break;
            case 'rush_add': await this.add(e.amt, e.fever); break;
            case 'fever_in':
                this.attr('data-mode', 'FEVER'); setHud({ mode: 'FEVER' }); snd.feverIn(); snd.bgm('rush', 1.12); this.setBg('zone'); this.tier(6); this.flash(.8, 400); this.shake(1.4);
                this.fx?.burst(.5, .3, 90, { hue: 310, power: 1.2 });
                await this.word(T.feverIn, { cls: 'rb s', ms: 900 });
                break;
            case 'fever_end': this.attr('data-mode', 'RUSH'); setHud({ mode: 'RUSH' }); snd.bgm('rush', 1); this.setBg('night'); await this.wait(200); break;
            case 'rush_continue':
                setHud({ rushLeft: 0 });
                await this.suspense();
                snd.cont(); snd.bgm('rush'); this.flash(.9, 360); this.shake(1.5, 420); this.tier(6);
                this.fx?.burst(.5, .3, 80, { rainbow: true, power: 1.2 });
                this.rushLeft = g.state.rushLeft; setHud({ rushLeft: g.state.rushLeft, chain: e.chain });
                void this.anim('rushn', [{ transform: 'scale(2.2)' }, { transform: 'scale(1)' }], 380, { fill: 'none' });
                await this.word(T.cont, { ms: 700 });
                break;
            case 'rush_end':
                setHud({ rushLeft: 0 });
                await this.suspense();
                await this.wait(380);
                snd.rushEnd(); this.lamp(false); this.tier(0); this.setBg('dusk');
                this.attr('data-mode', 'AFTER'); setHud({ mode: 'AFTER', result: { title: T.rushEnd, gain: e.gain, chain: e.chain, games: e.games } });
                this.cls('res', 'on', true);
                await this.wait(1500);
                break;
            case 'after_end': this.setBg('day'); break;
            default: break;
        }
    }
}
