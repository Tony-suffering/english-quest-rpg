import type { Metadata } from 'next';
import MeetingGame from './Meeting';

/** 試作 meeting「会議は 言葉で勝て」。/word-monsters/lab/meeting。中身は engine.ts、画面は Meeting.tsx、見た目は meetingCss.ts */
export const metadata: Metadata = { title: '会議は 言葉で勝て | WORD MONSTERS 試作', robots: { index: false } };
export default function Page() { return <MeetingGame />; }
