import type { Metadata } from 'next';
import Shell from './Shell';

export const metadata: Metadata = { title: 'WORD DUEL 開発室', robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return <Shell>{children}</Shell>;
}
