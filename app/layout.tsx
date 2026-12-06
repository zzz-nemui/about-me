import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { profile } from '../content/profile';
import 'katex/dist/katex.min.css';
import './globals.css';

export const metadata: Metadata = {
  title: profile.name,
  description: profile.introduction,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
