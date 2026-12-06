import { useState } from 'react';
import { isSiteLink, siteDocumentLimits, type LayoutDocument, type ManagedEntry, type SiteBlock } from '../../lib/site-document';
import { SiteBlocks } from '../profile/SiteBlocks';
import { Button } from '../ui/Button';
import { Card, CardContent } from '../ui/Card';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import styles from './EditorForm.module.css';

type Collection = 'pages' | 'articles';

const blockLabels: Record<SiteBlock['kind'], string> = {
  text: 'テキスト',
  links: 'リンク一覧',
  'built-in-tool': '組み込みツール',
  'external-tool': '外部ツール',
};

type EditorFormProps = {
  document: LayoutDocument;
  canSave: boolean;
  canPublish: boolean;
  busy?: boolean;
  onChange(document: LayoutDocument): void;
  onSave(): void;
  onPublish(): void;
};

export function EditorForm({ document, canSave, canPublish, busy, onChange, onSave, onPublish }: EditorFormProps) {
  const [entryId, setEntryId] = useState('');
  const managed = document.version === 3 ? document : null;
  const collection = managed?.pages.some(({ id }) => id === entryId) ? 'pages' : 'articles';
  const entry = managed?.[collection].find(({ id }) => id === entryId);
  const blocks = entry?.blocks ?? document.blocks;
  const title = entry?.title ?? document.siteTitle;
  const description = entry?.description ?? document.siteDescription;

  function addEntry(target: Collection) {
    const next = managed ?? { ...document, version: 3 as const, pages: [], articles: [] };
    const created: ManagedEntry = { id: crypto.randomUUID(), slug: '', title: '', description: '', blocks: [] };
    onChange({ ...next, [target]: [...next[target], created] });
    setEntryId(created.id);
  }

  function updateEntry(updated: ManagedEntry) {
    if (!managed) return;
    onChange({ ...managed, [collection]: managed[collection].map((item) => item.id === updated.id ? updated : item) });
  }

  function removeEntry() {
    if (!managed || !entry) return;
    onChange({ ...managed, [collection]: managed[collection].filter(({ id }) => id !== entry.id) });
    setEntryId('');
  }

  function setBlocks(next: SiteBlock[]) {
    if (entry) updateEntry({ ...entry, blocks: next });
    else onChange({ ...document, blocks: next });
  }

  function updateBlock(index: number, block: SiteBlock) {
    setBlocks(blocks.map((entry, position) => position === index ? block : entry));
  }

  function moveBlock(index: number, offset: number) {
    const reordered = [...blocks];
    [reordered[index], reordered[index + offset]] = [reordered[index + offset], reordered[index]];
    setBlocks(reordered);
  }

  const preview = blocks.filter((block) => block.heading.trim().length > 0
    && (block.kind !== 'external-tool' || isSiteLink(block.link, false)))
    .map((block) => block.kind === 'links'
      ? { ...block, links: block.links.filter((link) => isSiteLink(link)) }
      : block);

  return (
    <div className={styles.workspace}>
      <form onSubmit={(event) => { event.preventDefault(); if (canSave && !busy) onSave(); }}>
        <fieldset disabled={busy} className={styles.fields}>
          <Card><CardContent>
            <h2>編集対象</h2>
            <label className={styles.field}>編集対象
              <select className="w-full rounded-md border border-solid border-line bg-card px-3 py-2 text-card-foreground"
                value={entry?.id ?? ''} onChange={(event) => setEntryId(event.target.value)}>
                <option value="">ホーム</option>
                {!!managed?.pages.length && <optgroup label="ページ">
                  {managed.pages.map((item) => <option key={item.id} value={item.id}>{item.title || '無題のページ'}</option>)}
                </optgroup>}
                {!!managed?.articles.length && <optgroup label="記事">
                  {managed.articles.map((item) => <option key={item.id} value={item.id}>{item.title || '無題の記事'}</option>)}
                </optgroup>}
              </select>
            </label>
            <div className={styles.actions}>
              <Button variant="outline" disabled={(managed?.pages.length ?? 0) >= siteDocumentLimits.entriesPerCollection}
                onClick={() => addEntry('pages')}>ページを追加</Button>
              <Button variant="outline" disabled={(managed?.articles.length ?? 0) >= siteDocumentLimits.entriesPerCollection}
                onClick={() => addEntry('articles')}>記事を追加</Button>
              {entry && <Button variant="ghost" onClick={removeEntry}>この項目を削除</Button>}
            </div>
            <label className={styles.field}>{entry ? 'タイトル' : 'サイト名'}
              <Input value={title} maxLength={siteDocumentLimits.title} required
                onChange={(event) => entry
                  ? updateEntry({ ...entry, title: event.target.value })
                  : onChange({ ...document, siteTitle: event.target.value })} />
            </label>
            <label className={styles.field}>{entry ? '説明' : 'サイトの説明'}
              <Textarea value={description} maxLength={siteDocumentLimits.description}
                onChange={(event) => entry
                  ? updateEntry({ ...entry, description: event.target.value })
                  : onChange({ ...document, siteDescription: event.target.value })} />
            </label>
            {entry && (
              <label className={styles.field}>URL スラッグ
                <Input value={entry.slug} maxLength={siteDocumentLimits.entryKey} required pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                  placeholder="example-page" onChange={(event) => updateEntry({ ...entry, slug: event.target.value })} />
              </label>
            )}
          </CardContent></Card>
          <Card><CardContent>
            <h2>ページ構成</h2>
            {blocks.map((block, index) => (
              <fieldset key={index} className={styles.block}>
                <legend>{index + 1}. {blockLabels[block.kind]}</legend>
                <label className={styles.field}>セクションの見出し
                  <Input value={block.heading} required maxLength={siteDocumentLimits.title}
                    onChange={(event) => updateBlock(index, { ...block, heading: event.target.value })} />
                </label>
                {block.kind === 'text' && (
                  <label className={styles.field}>本文
                    <Textarea value={block.body} maxLength={siteDocumentLimits.body}
                      onChange={(event) => updateBlock(index, { ...block, body: event.target.value })} />
                  </label>
                )}
                {block.kind === 'links' && (
                  <>
                    {block.links.map((link, linkIndex) => (
                      <div key={linkIndex} className={styles.link}>
                        <label className={styles.field}>リンク名
                          <Input value={link.title} required maxLength={siteDocumentLimits.title}
                            onChange={(event) => updateBlock(index, { ...block, links: block.links.map((item, position) =>
                              position === linkIndex ? { ...item, title: event.target.value } : item) })} />
                        </label>
                        <label className={styles.field}>リンク先
                          <Input value={link.url} required maxLength={siteDocumentLimits.url} placeholder="https://example.org/"
                            onChange={(event) => updateBlock(index, { ...block, links: block.links.map((item, position) =>
                              position === linkIndex ? { ...item, url: event.target.value } : item) })} />
                        </label>
                        <Button variant="ghost" onClick={() => updateBlock(index, { ...block,
                          links: block.links.filter((_, position) => position !== linkIndex) })}>リンクを削除</Button>
                      </div>
                    ))}
                    <Button variant="outline" disabled={block.links.length >= siteDocumentLimits.links}
                      onClick={() => updateBlock(index, { ...block, links: [...block.links, { title: '', url: '' }] })}>リンクを追加</Button>
                  </>
                )}
                {(block.kind === 'built-in-tool' || block.kind === 'external-tool') && (
                  <label className={styles.field}>ツールの説明
                    <Textarea value={block.description} maxLength={siteDocumentLimits.description}
                      onChange={(event) => updateBlock(index, { ...block, description: event.target.value })} />
                  </label>
                )}
                {block.kind === 'built-in-tool' && <p>桁落ちを試す</p>}
                {block.kind === 'external-tool' && (
                  <>
                    <label className={styles.field}>リンク名
                      <Input value={block.link.title} required maxLength={siteDocumentLimits.title}
                        onChange={(event) => updateBlock(index, { ...block, link: { ...block.link, title: event.target.value } })} />
                    </label>
                    <label className={styles.field}>リンク先
                      <Input value={block.link.url} type="url" required maxLength={siteDocumentLimits.url} placeholder="https://example.org/"
                        onChange={(event) => updateBlock(index, { ...block, link: { ...block.link, url: event.target.value } })} />
                    </label>
                  </>
                )}
                <div className={styles.actions}>
                  <Button variant="ghost" disabled={index === 0} onClick={() => moveBlock(index, -1)}>上へ移動</Button>
                  <Button variant="ghost" disabled={index === blocks.length - 1} onClick={() => moveBlock(index, 1)}>下へ移動</Button>
                  <Button variant="ghost" onClick={() => setBlocks(blocks.filter((_, position) => position !== index))}>セクションを削除</Button>
                </div>
              </fieldset>
            ))}
            <div className={styles.actions}>
              <Button variant="outline" disabled={blocks.length >= siteDocumentLimits.blocks}
                onClick={() => setBlocks([...blocks, { kind: 'text', heading: '', body: '' }])}>テキストを追加</Button>
              <Button variant="outline" disabled={blocks.length >= siteDocumentLimits.blocks}
                onClick={() => setBlocks([...blocks, { kind: 'links', heading: '', links: [] }])}>リンク一覧を追加</Button>
              <Button variant="outline" disabled={blocks.length >= siteDocumentLimits.blocks}
                onClick={() => setBlocks([...blocks, { kind: 'built-in-tool', heading: '', description: '', tool: 'cancellation' }])}>組み込みツールを追加</Button>
              <Button variant="outline" disabled={blocks.length >= siteDocumentLimits.blocks}
                onClick={() => setBlocks([...blocks, { kind: 'external-tool', heading: '', description: '', link: { title: '', url: '' } }])}>外部ツールを追加</Button>
            </div>
          </CardContent></Card>
          <div className={styles.actions}>
            <Button type="submit" variant="outline" disabled={!canSave}>下書きを保存</Button>
            <Button disabled={!canPublish} onClick={onPublish}>公開する</Button>
          </div>
        </fieldset>
      </form>
      <section className={styles.preview} aria-label="プレビュー">
        <Card><CardContent>
          <h2>プレビュー</h2>
          <div className={styles.previewContent}>
            <h3>{title}</h3>
            {description && <p>{description}</p>}
            {entry?.slug && <p>公開 URL <code>/{collection}/{entry.slug}/</code></p>}
            <SiteBlocks blocks={preview} />
          </div>
        </CardContent></Card>
      </section>
    </div>
  );
}
