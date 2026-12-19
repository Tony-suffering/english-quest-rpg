/**
 * 会議は 言葉で勝て(試作 meeting)の中身。画面は Meeting.tsx。
 * 机を囲む3人が 議題・提案・締め切りを 次々に出してくる。手もとの英単語の札を出すと、その言葉の意味が そのまま会議で起きる。
 * 締め切りが来た議題は 自分の「仕事の山」に落ちる。山が積み上がりきる前に、決着を16件つけて 机を片づけ、adjourn で会議を終わらせる。
 * クイズは出さない。札に日本語は書かない(起きた事で分かる)。
 */
export type Kind = 'task' | 'proposal' | 'topic';
export const KIND_JA: Record<Kind, string> = { task: '仕事', proposal: '提案', topic: '議題' };
export type Item = { id: number; title: string; kind: Kind; work: number; due: number; dueMax: number; from: number; locked?: boolean };
export type Role = 'boss' | 'sales' | 'acct' | 'hr';
export type Foe = { role: Role; next: number; span: number; queue: string[]; anger: number; ally: boolean; stock: number; said: number };
export type Over = null | 'win' | 'time' | 'pile' | 'mood';
/** 画面に渡す出来事 */
export type Ev =
    | { k: 'say'; who: number; word: string; ok: boolean; text: string; quiet?: boolean }
    | { k: 'add'; item: Item; who: number }
    | { k: 'gone'; id: number; how: 'later' | 'cut' | 'pass' | 'seat' | 'merge' | 'half' | 'back'; to?: number }
    | { k: 'land'; id: number; n: number; why: 'due' | 'ok' | 'direct' | 'part' }
    | { k: 'change'; id: number; what: 'work' | 'due' | 'lock' }
    | { k: 'pile'; n: number }
    | { k: 'mood'; n: number }
    | { k: 'over'; how: Over };

export const RULE = { limit: 150, pileMax: 14, need: 16, moodStart: 60, moodNeed: 50, tableMax: 6, hand: 5, refill: 1.1, talk: .45 };

/** 相手の役と手口。moves の言葉は 自分の番に 例文を発言として言う */
export const ROLES: Record<Role, { ja: string; trait: string; moves: string[]; every: number }> = {
    boss: { ja: '部長', trait: '締め切りを短くする', moves: ['urgent', 'expedite', 'responsible'], every: 9.5 },
    sales: { ja: '営業', trait: '何でも承認させたがる', moves: ['implement', 'undertake', 'tangible'], every: 9 },
    acct: { ja: '経理', trait: '黙って議題を足す', moves: ['accumulate', 'redundant', 'audit'], every: 8.5 },
    hr: { ja: '人事', trait: '全員参加にしたがる', moves: ['attend', 'mandatory', 'precedent'], every: 9.5 },
};
/** 相手の言葉が起こす事(clarify で見える) */
export const MOVE_JA: Record<string, string> = {
    urgent: '急ぎの仕事を出す', expedite: '締め切りを早める', responsible: 'あなたの責任にする',
    implement: '提案を出す', undertake: '大きな提案を出す', tangible: '仕事を1つ増やす',
    accumulate: '黙って議題を足す', redundant: '議題を2つにする', audit: '監査の議題を出す',
    attend: '会議の議題を出す', mandatory: '議題を必須にする', precedent: '閉会を止める',
};
/** 手もとの札。意味と効き方(結果の画面と 報告に出す。遊んでいる間は見せない) */
export const CARDS: { w: string; ja: string; does: string }[] = [
    { w: 'postpone', ja: '延期する', does: '選んだ議題が次の回へ回る。20秒後に 仕事が1つ増えて戻る' },
    { w: 'cancel', ja: '取り消す', does: '選んだ議題を消す。空気が大きく下がり、出した人が怒る' },
    { w: 'approve', ja: '承認する', does: '提案を通す。仕事は山に乗るが、空気が上がり 出した人が味方になる' },
    { w: 'reject', ja: '却下する', does: '提案を落とす。空気が下がり、出した人が怒る' },
    { w: 'delegate', ja: '任せる', does: '選んだ議題を ほかの席へ回す(味方なら文句なし)' },
    { w: 'assign', ja: '割り当てる', does: '自分の山から2つを 相手に割り当てる' },
    { w: 'negotiate', ja: '交渉する', does: '量を半分にして締め切りを延ばす。かわりに1つ いま引き受ける' },
    { w: 'compromise', ja: '妥協', does: '半分だけ引き受けて その議題を終わらせる。空気が少し上がる' },
    { w: 'clarify', ja: '明確にする', does: '相手3人の 次の2手が見える(25秒)' },
    { w: 'extend', ja: '延長する', does: '選んだ議題の締め切りを12秒延ばす' },
    { w: 'apologize', ja: '謝る', does: '空気が上がり 怒りが下がる。使うたびに効きが半分になる' },
    { w: 'commend', ja: 'ほめる', does: '出した人の怒りが消える。怒っていなければ味方になる' },
    { w: 'demur', ja: '異議を唱える', does: '次に話す人の発言を止める(その手は流れる)。空気が少し下がる' },
    { w: 'compile', ja: 'まとめる', does: '机の上の議題を1つにまとめる(まとめた数だけ仕事が減る)' },
    { w: 'streamline', ja: '簡素化する', does: '机の上の議題ぜんぶの仕事を1つずつ減らす' },
    { w: 'reduce', ja: '減らす', does: '選んだ議題の仕事を2つ減らす' },
    { w: 'suspend', ja: '一時停止する', does: '締め切りが ぜんぶ8秒止まる' },
    { w: 'outsource', ja: '外部に委託する', does: '自分の山から3つを外へ出す。予算の話になって空気が下がる' },
    { w: 'revise', ja: '修正する', does: '提案を出した人に差し戻す。12秒後に 仕事が1つ減って戻る' },
];
export const ADJOURN = { w: 'adjourn', ja: '休会する', does: '会議を終わらせる。決着16件・机の上1件以下・空気50以上なら勝ち' };
/** 議題に決着をつける札 */
const CLOSER = new Set(['cancel', 'approve', 'reject', 'delegate', 'compromise', 'compile']);
/** 選んだ議題が要る札 */
const NEED_ITEM = new Set(['postpone', 'cancel', 'approve', 'reject', 'delegate', 'negotiate', 'compromise', 'extend', 'reduce', 'revise']);

const TITLES: Record<Kind, string[]> = {
    task: ['金曜の報告書(月曜しめ)', '議事録の議事録', '全員ぶんの印刷 9ページ', '棚ではないプリンターの掃除', '来客用の椅子の手配', '会議室の予約の予約', '表紙だけ新しい予算書', '未読メール 400通の返信', '「至急」の下線の引き直し', '観葉植物からの返金の回収'],
    proposal: ['新システム 月曜導入の件', '会議を減らすための毎日の会議', 'ボーナスのかわりに握手', '報告書を点ひとつにする案', '4階に止まるエレベーター案', '段ボールの代理出席の導入', 'ため息の料金表の改定', '楽しい懇親会(出席は必須)', 'きれいなグラフをもう1枚', '大きい紙での失敗一覧'],
    topic: ['ホチキス1台の共用ルール', '休憩室のケーキの件', '椅子3脚の行方', '重複した書類の2回記入', '苦情用紙の苦情欄', '猫の今月の優秀社員', 'コーヒーの出費について', '駐車場での勤務の扱い', '帽子の禁止(木曜のみ)', '領収書のないオウム'],
};

export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export class Meeting {
    t = 0; mood = RULE.moodStart; pile = 0; decided = 0; over: Over = null;
    table: Item[] = []; later: { item: Item; at: number; grow: number }[] = [];
    foes: Foe[]; hand: (string | null)[] = []; refill: number[] = [];
    sel: number | null = null; reveal = 0; freeze = 0; noAdjourn = 0; talk = 0; apol = 0;
    used = new Map<string, number>(); heard = new Set<string>(); ev: Ev[] = [];
    private r: () => number; private nid = 1; private titles: Record<Kind, string[]>; private deck: string[] = [];
    constructor(seed: number, roles?: Role[]) {
        this.r = rng(seed);
        const all: Role[] = ['boss', 'sales', 'acct', 'hr'];
        const pick = roles || this.shuffle(all).slice(0, 3);
        this.foes = pick.map((role, i) => ({ role, next: 2.5 + i * 3, span: 2.5 + i * 3, queue: [], anger: 0, ally: false, stock: 7, said: 0 }));
        for (const f of this.foes) this.fill(f);
        this.titles = { task: this.shuffle(TITLES.task), proposal: this.shuffle(TITLES.proposal), topic: this.shuffle(TITLES.topic) };
        for (let i = 0; i < RULE.hand; i++) { this.hand.push(this.draw()); this.refill.push(0); }
    }
    private shuffle<T>(a: T[]): T[] { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
    private fill(f: Foe) { while (f.queue.length < 3) { const m = this.shuffle(ROLES[f.role].moves).filter(x => x !== f.queue[f.queue.length - 1]); f.queue.push(...m); } }
    private draw(): string {
        if (!this.deck.length) this.deck = this.shuffle(CARDS.map(c => c.w));
        // 手もとには 議題に決着をつける札が いつも2枚はあるようにする(出せる札が無くて待つ、を無くす)
        if (this.hand.filter(w => w && CLOSER.has(w)).length < 2) { if (!this.deck.some(w => CLOSER.has(w) && !this.hand.includes(w))) this.deck.push(...this.shuffle([...CLOSER])); const k = this.deck.findIndex(w => CLOSER.has(w) && !this.hand.includes(w)); if (k >= 0) return this.deck.splice(k, 1)[0]; }
        for (let i = 0; i < this.deck.length; i++) if (!this.hand.includes(this.deck[i])) return this.deck.splice(i, 1)[0];
        return this.deck.shift()!;
    }
    private title(k: Kind) { const a = this.titles[k]; const s = a.shift()!; a.push(s); return s; }
    private moodBy(n: number) { if (!n) return; this.mood = Math.max(0, Math.min(100, this.mood + n)); this.ev.push({ k: 'mood', n }); }
    private pileBy(n: number) { if (!n) return; this.pile = Math.max(0, this.pile + n); this.ev.push({ k: 'pile', n }); }
    private angry(i: number, n: number) { const f = this.foes[i]; if (!f) return; f.anger = Math.max(0, Math.min(3, f.anger + n)); if (n > 0) f.ally = false; }
    item(id: number | null) { return this.table.find(x => x.id === id) || null; }
    /** いちばん締め切りが近い議題 */
    urgent() { return [...this.table].sort((a, b) => a.due - b.due)[0] || null; }
    private put(k: Kind, work: number, due: number, who: number, title?: string): Item | null {
        const it: Item = { id: this.nid++, title: title || this.title(k), kind: k, work, due, dueMax: due, from: who };
        if (this.table.length >= RULE.tableMax) {   // 机に乗りきらない: そのまま山へ
            this.ev.push({ k: 'add', item: it, who }); this.ev.push({ k: 'land', id: it.id, n: work, why: 'direct' }); this.pileBy(work); this.decided++; return null;
        }
        this.table.push(it); this.ev.push({ k: 'add', item: it, who });
        if (this.sel == null) this.sel = it.id;
        return it;
    }
    private drop(it: Item, how: 'later' | 'cut' | 'pass' | 'seat' | 'merge' | 'half' | 'back', to?: number) {
        this.table = this.table.filter(x => x.id !== it.id); this.ev.push({ k: 'gone', id: it.id, how, to });
        if (this.sel === it.id) this.sel = this.urgent()?.id ?? null;
    }
    canAdjourn() { return this.decided >= RULE.need && this.table.length <= 1 && this.mood >= RULE.moodNeed && this.t >= this.noAdjourn; }

    /** 時間を進める */
    step(dt: number) {
        if (this.over) return;
        this.t += dt; if (this.talk > 0) this.talk -= dt;
        for (let i = 0; i < this.hand.length; i++) if (this.hand[i] == null) { this.refill[i] -= dt; if (this.refill[i] <= 0) this.hand[i] = this.draw(); }
        // 戻ってくる議題
        for (const L of [...this.later]) if (this.t >= L.at) {
            this.later = this.later.filter(x => x !== L); const it = L.item;
            it.work = Math.max(1, it.work + L.grow); it.due = it.dueMax;
            if (this.table.length >= RULE.tableMax) { this.ev.push({ k: 'add', item: it, who: it.from }); this.ev.push({ k: 'land', id: it.id, n: it.work, why: 'direct' }); this.pileBy(it.work); this.decided++; }
            else { this.table.push(it); this.ev.push({ k: 'add', item: it, who: it.from }); if (this.sel == null) this.sel = it.id; }
        }
        // 締め切り
        if (this.t >= this.freeze) for (const it of [...this.table]) {
            it.due -= dt;
            if (it.due <= 0) { this.table = this.table.filter(x => x.id !== it.id); this.ev.push({ k: 'land', id: it.id, n: it.work, why: 'due' }); this.pileBy(it.work); this.decided++; if (this.sel === it.id) this.sel = this.urgent()?.id ?? null; }
        }
        // 相手の番
        this.foes.forEach((f, i) => { f.next -= dt; if (f.next <= 0) this.foeMove(i); });
        // 空気: 怒りきった人が居る・机が散らかっている と下がる
        const drain = this.foes.filter(f => f.anger >= 3).length * .6 + (this.table.length >= 5 ? .5 : 0);
        if (drain) this.mood = Math.max(0, this.mood - drain * dt);
        if (this.pile >= RULE.pileMax) return this.end('pile');
        if (this.mood <= 0) return this.end('mood');
        if (this.t >= RULE.limit) {
            // 定刻: 机に残った物は ぜんぶ自分の山へ
            for (const it of this.table) { this.ev.push({ k: 'land', id: it.id, n: it.work, why: 'due' }); this.pileBy(it.work); }
            this.table = []; this.end(this.pile >= RULE.pileMax ? 'pile' : 'time');
        }
    }
    private end(how: Over) { if (this.over) return; this.over = how; this.ev.push({ k: 'over', how }); }
    private foeMove(i: number) {
        const f = this.foes[i], R = ROLES[f.role];
        f.next = R.every * (f.ally ? 1.45 : 1) * (1 - .12 * f.anger) * (.85 + this.r() * .3); f.span = f.next;
        let m = f.queue.shift()!; this.fill(f);
        const adds = ['urgent', 'implement', 'undertake', 'accumulate', 'audit', 'attend'];
        const big = () => [...this.table].sort((a, b) => b.work - a.work)[0];
        // 持ってきた議題を出しきったら、足す手は 手を入れる手に変わる
        if (adds.includes(m) && f.stock <= 0) m = R.moves.find(x => !adds.includes(x))!;
        // 手を入れる相手が机に無ければ、足す手に変わる(出しきっていたら 何も言わない)
        if (!adds.includes(m) && m !== 'responsible' && m !== 'precedent' && !this.table.length) { if (f.stock <= 0) return; m = R.moves.find(x => adds.includes(x))!; }
        if (m === 'mandatory' && !this.table.some(x => !x.locked)) { if (f.stock <= 0) return; m = 'attend'; }
        f.said++; this.heard.add(m);
        const say = (text: string, quiet = false) => this.ev.push({ k: 'say', who: i, word: m, ok: true, text, quiet });
        switch (m) {
            case 'urgent': f.stock--; say('急ぎの仕事が出た'); this.put('task', 2, 12, i); break;
            case 'expedite': { const it = [...this.table].sort((a, b) => b.due - a.due)[0]; it.due = Math.max(2.5, it.due - 6); say('締め切りが早まった'); this.ev.push({ k: 'change', id: it.id, what: 'due' }); break; }
            case 'responsible': say('誰の責任か分かるまで あなたの責任になった'); this.ev.push({ k: 'land', id: -1, n: 1, why: 'direct' }); this.pileBy(1); break;
            case 'implement': f.stock--; say('提案が出た'); this.put('proposal', 2, 16, i); break;
            case 'undertake': f.stock--; say('大きな提案が出た'); this.put('proposal', 4, 22, i); break;
            case 'tangible': { const it = big(); it.work++; say('成果を求められて 仕事が1つ増えた'); this.ev.push({ k: 'change', id: it.id, what: 'work' }); break; }
            case 'accumulate': f.stock--; say('いつの間にか 議題が増えている', true); this.put('topic', 1, 18, i); break;
            case 'redundant': { const it = this.item(this.sel) || big(); say('重複しているので 議題が2つになった'); this.put(it.kind, it.work, Math.max(8, it.due), i, it.title + '(写し)'); break; }
            case 'audit': f.stock--; say('監査の議題が出た'); this.put('topic', 3, 15, i, '監査: 椅子が3脚足りず 幽霊が1人多い'); break;
            case 'attend': f.stock--; say('会議についての会議が 議題になった'); this.put('topic', 2, 15, i, '会議が多すぎる理由を話し合う会議'); break;
            case 'mandatory': { const it = this.table.filter(x => !x.locked).sort((a, b) => b.work - a.work)[0]; it.locked = true; say('その議題は必須になった(消せない・回せない)'); this.ev.push({ k: 'change', id: it.id, what: 'lock' }); break; }
            case 'precedent': this.noAdjourn = this.t + 12; say('前例になるので 12秒は閉会できない'); break;
        }
    }

    /** 札を出す。slot = 手もとの場所(-1 = adjourn)。返す値 = 効いたか */
    play(slot: number): boolean {
        if (this.over || this.talk > 0) return false;
        const w = slot < 0 ? 'adjourn' : this.hand[slot]; if (!w) return false;
        this.talk = RULE.talk;
        if (slot >= 0) { this.hand[slot] = null; this.refill[slot] = RULE.refill; }
        const it = this.item(this.sel), owner = it ? it.from : -1;
        const done = (text: string) => { this.used.set(w, (this.used.get(w) || 0) + 1); this.ev.push({ k: 'say', who: -1, word: w, ok: true, text }); return true; };
        const miss = (text: string) => { this.ev.push({ k: 'say', who: -1, word: w, ok: false, text }); this.moodBy(-2); return false; };
        if (NEED_ITEM.has(w) && !it) return miss('机の上に 議題が無い');
        const X = it as Item;
        switch (w) {
            case 'postpone':
                if (X.locked) return miss('必須の議題は 回せない');
                this.drop(X, 'later'); this.later.push({ item: X, at: this.t + 20, grow: 1 }); return done('次の回へ回った(あとで戻ってくる)');
            case 'cancel':
                if (X.locked) return miss('必須の議題は 消せない');
                this.drop(X, 'cut'); this.decided++; this.moodBy(-10); this.angry(owner, 1); return done('議題そのものが消えた。出した人は根に持つ');
            case 'approve':
                if (X.kind !== 'proposal') return miss('提案ではない物は 通せない');
                this.drop(X, 'pass'); this.decided++; this.ev.push({ k: 'land', id: X.id, n: X.work, why: 'ok' }); this.pileBy(X.work); this.moodBy(8);
                if (this.foes[owner]) { this.foes[owner].anger = 0; this.foes[owner].ally = true; }
                return done('通った。仕事は増えたが 味方も増えた');
            case 'reject':
                if (X.kind !== 'proposal') return miss('提案ではない物は 落とせない');
                if (X.locked) return miss('必須の議題は 落とせない');
                this.drop(X, 'cut'); this.decided++; this.moodBy(-6); this.angry(owner, 1); return done('提案は落ちた。出した人は むっとしている');
            case 'delegate': {
                const c = this.foes.map((f, i) => ({ f, i })).filter(x => x.i !== owner && (x.f.ally || x.f.anger < 3)).sort((a, b) => (+b.f.ally - +a.f.ally) || (a.f.anger - b.f.anger))[0];
                if (!c) return miss('誰も受け取ってくれない');
                this.drop(X, 'seat', c.i); this.decided++; if (!c.f.ally) this.angry(c.i, 1);
                return done(c.f.ally ? `${ROLES[c.f.role].ja}が こころよく引き受けた` : `${ROLES[c.f.role].ja}の席へ回した。少しいやな顔をされた`);
            }
            case 'assign': {
                if (this.pile <= 0) return miss('割り当てる仕事が 山に無い');
                const c = this.foes.map((f, i) => ({ f, i })).filter(x => x.f.ally || x.f.anger < 3).sort((a, b) => (+b.f.ally - +a.f.ally) || (a.f.anger - b.f.anger))[0];
                if (!c) return miss('誰も受け取ってくれない');
                this.pileBy(-Math.min(2, this.pile)); if (!c.f.ally) this.angry(c.i, 1); this.moodBy(-3);
                return done(`山から2つを ${ROLES[c.f.role].ja}に割り当てた`);
            }
            case 'negotiate':
                if (X.work < 2) return miss('これ以上 半分にできない');
                X.work = Math.ceil(X.work / 2); X.due += 8; this.ev.push({ k: 'change', id: X.id, what: 'work' }); this.ev.push({ k: 'land', id: -1, n: 1, why: 'part' }); this.pileBy(1);
                return done('量は半分に。かわりに1つ いま引き受けた');
            case 'compromise': {
                const n = Math.floor(X.work / 2); this.drop(X, 'half'); this.decided++; if (n) { this.ev.push({ k: 'land', id: X.id, n, why: 'part' }); this.pileBy(n); } this.moodBy(4);
                return done(n ? `半分(${n})だけ引き受けて 終わらせた` : '何も引き受けずに 終わらせた');
            }
            case 'clarify': this.reveal = this.t + 25; return done('相手の 次の2手が見えた');
            case 'extend': X.due += 12; this.ev.push({ k: 'change', id: X.id, what: 'due' }); return done('締め切りが延びた');
            case 'apologize': {
                const n = [14, 8, 4, 2, 1][Math.min(4, this.apol)]; this.apol++; this.moodBy(n); if (this.apol <= 2) this.foes.forEach((_, i) => this.angry(i, -1));
                return done(this.apol === 1 ? '空気がやわらいだ' : this.apol <= 2 ? '空気が少しやわらいだ(効きが落ちている)' : 'もう ほとんど効かない');
            }
            case 'commend': {
                const i = owner >= 0 ? owner : this.foes.map((f, k) => ({ f, k })).sort((a, b) => b.f.anger - a.f.anger)[0].k, f = this.foes[i];
                const was = f.anger; f.anger = Math.max(0, f.anger - 2); if (was === 0) f.ally = true; this.moodBy(6);
                return done(was === 0 ? `${ROLES[f.role].ja}が 味方になった` : `${ROLES[f.role].ja}の機嫌が直った`);
            }
            case 'demur': {
                const c = this.foes.map((f, i) => ({ f, i })).sort((a, b) => a.f.next - b.f.next)[0];
                c.f.queue.shift(); this.fill(c.f); c.f.next = ROLES[c.f.role].every * (.9 + this.r() * .2); c.f.span = c.f.next; this.angry(c.i, 1); this.moodBy(-4);
                return done(`${ROLES[c.f.role].ja}の発言を止めた。その手は流れた`);
            }
            case 'compile': {
                const a = this.table.filter(x => !x.locked); if (a.length < 2) return miss('まとめる議題が 2つ無い');
                const top = [...a].sort((p, q) => q.work - p.work)[0], sum = a.reduce((s, x) => s + x.work, 0) - (a.length - 1);
                for (const x of a) if (x !== top) this.drop(x, 'merge');
                top.work = Math.max(1, sum); top.due = Math.max(...a.map(x => x.due)); top.dueMax = Math.max(top.dueMax, top.due); top.kind = 'topic'; top.title = `まとめ: ${top.title.slice(0, 9)} ほか${a.length - 1}件`;
                this.decided += a.length - 1; this.sel = top.id; this.ev.push({ k: 'change', id: top.id, what: 'work' });
                return done(`${a.length}件が 1件にまとまった`);
            }
            case 'streamline': {
                const a = this.table.filter(x => x.work > 1); if (!a.length) return miss('これ以上 削る所が無い');
                for (const x of a) { x.work--; this.ev.push({ k: 'change', id: x.id, what: 'work' }); } return done('机の上の仕事が 1つずつ減った');
            }
            case 'reduce':
                if (X.work < 2) return miss('これ以上 減らせない');
                X.work = Math.max(1, X.work - 2); this.ev.push({ k: 'change', id: X.id, what: 'work' }); return done('仕事が減った');
            case 'suspend': this.freeze = this.t + 8; return done('締め切りが ぜんぶ8秒止まった');
            case 'outsource':
                if (this.pile <= 0) return miss('外へ出す仕事が 山に無い');
                this.pileBy(-Math.min(3, this.pile)); this.moodBy(-6); return done('山から3つ 外へ出した。予算の話になった');
            case 'revise':
                if (X.kind !== 'proposal') return miss('提案ではない物は 差し戻せない');
                this.drop(X, 'back', owner); this.later.push({ item: X, at: this.t + 12, grow: -1 }); return done('出した人に差し戻した(直して また出てくる)');
            case 'adjourn':
                if (this.canAdjourn()) { for (const x of this.table) { this.ev.push({ k: 'land', id: x.id, n: x.work, why: 'due' }); this.pileBy(x.work); } this.table = []; done('会議が終わった'); this.end(this.pile >= RULE.pileMax ? 'pile' : 'win'); return true; }
                this.ev.push({ k: 'say', who: -1, word: w, ok: false, text: this.t < this.noAdjourn ? '前例になるので まだ閉会できない' : this.decided < RULE.need ? `決着がまだ ${this.decided}件(${RULE.need}件で閉会できる)` : this.table.length > 1 ? '机の上に 議題が2件以上残っている' : '空気が悪すぎて 誰も席を立たない' });
                this.moodBy(-3); return false;
        }
        return false;
    }
    /** 手もとを配り直す(沈黙ぶん 空気が少し下がる) */
    redraw() { if (this.over || this.talk > 0) return; this.talk = RULE.talk; for (let i = 0; i < this.hand.length; i++) { this.hand[i] = null; this.refill[i] = .5 + i * .08; } this.moodBy(-2); }
    score() { return this.over === 'win' || this.over === 'time' ? Math.round((this.over === 'win' ? 1000 + (RULE.limit - this.t) * 10 : 400) + (RULE.pileMax - this.pile) * 100 + this.mood * 3) : Math.round(this.decided * 20); }
    take(): Ev[] { const e = this.ev; this.ev = []; return e; }
}

/** 検査と つり合いの確認に使う「うまい人」の手。画面の機械も同じ考え方で札を選ぶ。返す値 = { sel, slot } か null */
export function smart(m: Meeting): { sel: number | null; slot: number } | null {
    if (m.canAdjourn()) return { sel: m.sel, slot: -1 };
    const has = (w: string) => m.hand.indexOf(w);
    const u = m.urgent(), room = RULE.pileMax - m.pile;
    const tryW = (w: string, it: Item | null, ok: boolean) => (ok && has(w) >= 0 ? { sel: it ? it.id : m.sel, slot: has(w) } : null);
    if (m.mood < 45) { const a = tryW('apologize', null, m.apol < 3) || tryW('commend', u, true); if (a) return a; }
    if (m.pile >= 6) { const a = tryW('outsource', null, m.mood > 30) || tryW('assign', null, m.mood > 30); if (a) return a; }
    const free = m.table.filter(x => !x.locked);
    if (free.length >= 3) { const a = tryW('compile', null, true); if (a) return a; }
    if (!u) return null;
    const big = [...m.table].sort((a, b) => b.work - a.work)[0];
    const prop = m.table.filter(x => x.kind === 'proposal').sort((a, b) => a.work - b.work)[0];
    return tryW('delegate', big, true)
        || tryW('approve', prop, !!prop && prop.work <= 2 && room > 5)
        || tryW('reject', m.table.find(x => x.kind === 'proposal' && !x.locked && x.work >= 3) || null, m.mood > 60 && m.table.some(x => x.kind === 'proposal' && !x.locked && x.work >= 3))
        || tryW('compromise', big, big.work <= 3 || room > 6)
        || tryW('cancel', free.sort((a, b) => b.work - a.work)[0] || null, m.mood > 65 && free.length > 0)
        || tryW('reduce', big, big.work >= 3)
        || tryW('streamline', null, m.table.filter(x => x.work > 1).length >= 2)
        || tryW('negotiate', big, big.work >= 4)
        || tryW('revise', prop || null, !!prop)
        || tryW('postpone', u, u.due < 4 && !u.locked && m.t < RULE.limit - 30)
        || tryW('extend', u, u.due < 4)
        || tryW('suspend', null, u.due < 3)
        || tryW('commend', u, m.mood < 70)
        || (u.due < 7 ? { sel: m.sel, slot: -2 } : null);
}
