import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteEditor } from '../../components/editor/SiteEditor';
import { SiteHeader } from '../../components/profile/SiteHeader';
import { profile } from '../../content/profile';
import { siteContent } from '../../content/site';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'サイトを編集',
  robots: { index: false, follow: false },
};

export default function EditorPage() {
  return (
    <>
      <SiteHeader brand={<Link href="/">{siteContent.brand}</Link>} />
      <main className={styles.editor}>
        <header className={styles.heading}>
          <h1>サイトを編集</h1>
          <p>サイト名、説明、ツールリンクを整えて公開します。</p>
        </header>
        <SiteEditor initialDocument={{ siteTitle: profile.name, siteDescription: profile.introduction, version: 2, blocks: [] }} />
      </main>
    </>
  );
}
