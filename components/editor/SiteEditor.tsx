'use client';

import { useEffect, useState } from 'react';
import { isSiteDocument, record, type LayoutDocument, type SiteDocument } from '../../lib/site-document';
import { Button } from '../ui/Button';
import { EditorForm } from './EditorForm';

type Draft = {
  revision: number;
  document: LayoutDocument;
  saved: LayoutDocument;
  needsSave: boolean;
};

function toLayout(document: SiteDocument): LayoutDocument {
  if ('blocks' in document) return document;
  return {
    version: 2,
    siteTitle: document.siteTitle,
    siteDescription: document.siteDescription,
    blocks: document.tools.length > 0 ? [{ kind: 'links', heading: 'ツール', links: document.tools }] : [],
  };
}

function errorText(status: number): string {
  if (status === 401 || status === 403) return '編集するには所有者としてログインしてください。';
  if (status === 409) return '別の画面で下書きが更新されています。この画面の編集内容は保持しています。';
  if (status === 503) return '編集機能を利用できません。Cloudflare Access と D1 の設定を確認してください。';
  if (status === 413) return '下書きが大きすぎます。本文やリンクの数を減らしてください。';
  return '処理できませんでした。入力内容を確認して、もう一度お試しください。';
}

export function SiteEditor({ initialDocument }: { initialDocument: LayoutDocument }) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const abort = new AbortController();

    async function loadDraft() {
      try {
        const response = await fetch('/api/editor/draft', { signal: abort.signal, redirect: 'error' });
        if (!response.ok) {
          if (!abort.signal.aborted) setError(errorText(response.status));
          return;
        }
        const snapshot: unknown = await response.json();
        if (abort.signal.aborted) return;
        if (snapshot === null) {
          setDraft({ revision: 0, document: initialDocument, saved: initialDocument, needsSave: true });
        } else if (record(snapshot) && typeof snapshot.revision === 'number'
          && Number.isSafeInteger(snapshot.revision) && snapshot.revision > 0 && isSiteDocument(snapshot.document)) {
          const document = toLayout(snapshot.document);
          setDraft({ revision: snapshot.revision, document, saved: document, needsSave: !('blocks' in snapshot.document) });
        } else {
          setError('下書きの形式を読み込めませんでした。');
        }
      } catch {
        if (!abort.signal.aborted) setError('下書きを取得できませんでした。ログイン状態と接続を確認してください。');
      }
    }

    void loadDraft();
    return () => abort.abort();
  }, [initialDocument, loadAttempt]);

  if (!draft) {
    if (!error) return <p role="status">下書きを読み込んでいます。</p>;
    return (
      <>
        <p role="alert">{error}</p>
        <Button variant="outline" onClick={() => { setError(''); setLoadAttempt((attempt) => attempt + 1); }}>再試行</Button>
      </>
    );
  }

  const current = draft;
  const dirty = current.needsSave || JSON.stringify(current.document) !== JSON.stringify(current.saved);
  const canSave = dirty && isSiteDocument(current.document);
  const canPublish = !dirty && current.revision > 0;

  async function submit(publish: boolean) {
    if (busy || (publish ? !canPublish : !canSave)) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const response = await fetch(publish ? '/api/editor/publish' : '/api/editor/draft', {
        method: publish ? 'POST' : 'PUT',
        redirect: 'error',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(publish
          ? { revision: current.revision }
          : { revision: current.revision, document: current.document }),
      });
      if (!response.ok) {
        setError(errorText(response.status));
        return;
      }
      const result: unknown = await response.json();
      const expectedRevision = publish ? current.revision : current.revision + 1;
      if (!record(result) || result.revision !== expectedRevision) {
        setError('サーバーからの応答を確認できませんでした。');
        return;
      }
      if (!publish) {
        setDraft({ ...current, revision: expectedRevision, saved: current.document, needsSave: false });
      }
      setMessage(publish ? '公開しました。' : '下書きを保存しました。');
    } catch {
      setError('接続できませんでした。ログイン状態を確認し、もう一度お試しください。');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      {dirty && !canSave && <p>必須項目を入力してください。URL スラッグには半角小文字、数字、ハイフンを使い、同じ種類の項目で重複しないようにしてください。</p>}
      <EditorForm
        document={current.document}
        busy={busy}
        canSave={canSave}
        canPublish={canPublish}
        onChange={(document) => { setMessage(''); setDraft({ ...current, document }); }}
        onSave={() => void submit(false)}
        onPublish={() => void submit(true)}
      />
    </>
  );
}
