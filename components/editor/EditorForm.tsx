import { isSiteLink, siteDocumentLimits, type LayoutDocument, type SiteBlock } from '../../lib/site-document';
import { SiteBlocks } from '../profile/SiteBlocks';
import { Button } from '../ui/Button';
import { Card, CardContent } from '../ui/Card';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import styles from './EditorForm.module.css';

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
  function setBlocks(blocks: SiteBlock[]) {
    onChange({ ...document, blocks });
  }

  function updateBlock(index: number, block: SiteBlock) {
    setBlocks(document.blocks.map((entry, position) => position === index ? block : entry));
  }

  function moveBlock(index: number, offset: number) {
    const reordered = [...document.blocks];
    [reordered[index], reordered[index + offset]] = [reordered[index + offset], reordered[index]];
    setBlocks(reordered);
  }

  const preview = document.blocks.filter((block) => block.heading.trim().length > 0)
    .map((block) => block.kind === 'links'
      ? { ...block, links: block.links.filter((link) => isSiteLink(link)) }
      : block);

  return (
    <div className={styles.workspace}>
      <form onSubmit={(event) => { event.preventDefault(); if (canSave && !busy) onSave(); }}>
        <fieldset disabled={busy} className={styles.fields}>
          <Card><CardContent>
            <h2>サイト設定</h2>
            <label className={styles.field}>サイト名
              <Input value={document.siteTitle} maxLength={siteDocumentLimits.title} required
                onChange={(event) => onChange({ ...document, siteTitle: event.target.value })} />
            </label>
            <label className={styles.field}>サイトの説明
              <Textarea value={document.siteDescription} maxLength={siteDocumentLimits.description}
                onChange={(event) => onChange({ ...document, siteDescription: event.target.value })} />
            </label>
          </CardContent></Card>
          <Card><CardContent>
            <h2>ページ構成</h2>
            {document.blocks.map((block, index) => (
              <fieldset key={index} className={styles.block}>
                <legend>{index + 1}. {block.kind === 'text' ? 'テキスト' : 'リンク一覧'}</legend>
                <label className={styles.field}>セクションの見出し
                  <Input value={block.heading} required maxLength={siteDocumentLimits.title}
                    onChange={(event) => updateBlock(index, { ...block, heading: event.target.value })} />
                </label>
                {block.kind === 'text' ? (
                  <label className={styles.field}>本文
                    <Textarea value={block.body} maxLength={siteDocumentLimits.body}
                      onChange={(event) => updateBlock(index, { ...block, body: event.target.value })} />
                  </label>
                ) : (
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
                <div className={styles.actions}>
                  <Button variant="ghost" disabled={index === 0} onClick={() => moveBlock(index, -1)}>上へ移動</Button>
                  <Button variant="ghost" disabled={index === document.blocks.length - 1} onClick={() => moveBlock(index, 1)}>下へ移動</Button>
                  <Button variant="ghost" onClick={() => setBlocks(document.blocks.filter((_, position) => position !== index))}>セクションを削除</Button>
                </div>
              </fieldset>
            ))}
            <div className={styles.actions}>
              <Button variant="outline" disabled={document.blocks.length >= siteDocumentLimits.blocks}
                onClick={() => setBlocks([...document.blocks, { kind: 'text', heading: '', body: '' }])}>テキストを追加</Button>
              <Button variant="outline" disabled={document.blocks.length >= siteDocumentLimits.blocks}
                onClick={() => setBlocks([...document.blocks, { kind: 'links', heading: '', links: [] }])}>リンク一覧を追加</Button>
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
            <h3>{document.siteTitle}</h3>
            {document.siteDescription && <p>{document.siteDescription}</p>}
            <SiteBlocks blocks={preview} />
          </div>
        </CardContent></Card>
      </section>
    </div>
  );
}
