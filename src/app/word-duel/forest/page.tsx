import type { Metadata } from 'next';
import Forest from './Forest';

export const metadata: Metadata = { title: 'はじまりの森 | WORD DUEL', robots: { index: false } };

export default function Page() {
    return <Forest />;
}
