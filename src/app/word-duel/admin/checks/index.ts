// 王道の確認表(各部門10席、計1,000項目)。2026-12-09 本人「ゲームの王道のプロセスがあるでしょ。それをただやってほしい」
// どのゲームでも確かめる項目を、このゲームに当てはめたもの。状態は開発室の保存先 k:<席>:<番号> に ok / ng で持つ
// 同日、部門を「遊ぶ人の体験」の10本柱に組み直し、古い職種別の項目を内容に合う新しい席へ配り直した
import charm from './charm.json'; import collect from './collect.json'; import battle from './battle.json'; import grow from './grow.json'; import story from './story.json';
import quest from './quest.json'; import guide from './guide.json'; import flow from './flow.json'; import craft from './craft.json'; import gate from './gate.json';
export type Check = { t: string; how: string; p: 'A' | 'B' | 'C' };
const all = [charm, collect, battle, grow, story, quest, guide, flow, craft, gate] as unknown as { dept: string; seats: Record<string, Check[]> }[];
export const CHECKS: Record<string, Check[]> = Object.assign({}, ...all.map(d => d.seats));
