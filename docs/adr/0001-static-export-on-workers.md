# ADR 0001 — Next.js の静的出力を Cloudflare Workers で配信する

確認日 2026年12月6日

この決定は [ADR 0002](0002-vinext-on-workers.md) に引き継ぎました。

## 決定

標準 Next.js App Router の `output: 'export'` で公開ページをビルドし、`out/` を Workers Static Assets で配信する。記事の URL はビルド時に `generateStaticParams` で列挙する。MDX と数式もビルド時に処理する。URL の末尾スラッシュと 404 ページの扱いは Wrangler 側で設定する。

## 理由と制約

初期サイトは静的な記事が中心で、記事へのアクセスごとに Worker コードを実行する必要がない。Cloudflare は静的アセットへのリクエストを無料かつ回数無制限としている。Workers Free の静的アセット上限は1バージョンあたり20,000ファイル、1ファイルあたり25 MiB。PDF を追加するときはファイルサイズも確認する。 [Cloudflareの課金と制限](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)

リクエスト時のSSR、Server Actions、動的な Route Handler、認証が必要になった時点で、標準 Next.js を実行する OpenNext を再評価する。Cloudflare は新規の Next.js 案件に vinext を推奨している。vinext を採用候補とする場合は互換性を別途検証する。 [Next.jsの静的エクスポート](https://nextjs.org/docs/app/guides/static-exports) · [CloudflareのNext.jsガイド](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/) · [OpenNextアダプター](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/)

## 検証結果

Node.js 26.14.0、Next.js 16.5.0、Wrangler 4.171.0 で、ロックファイルを使ったクリーンインストール、型検査、静的エクスポート、Wrangler の dry run が成功した。ローカルプレビューでトップ、記事の事前生成、インライン・ブロック数式、末尾スラッシュの補完、404、および検証用PDFの `application/pdf` 応答を確認した。PDF配布画面と本番での検証は後続作業とする。
