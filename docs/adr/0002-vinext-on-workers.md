# ADR 0002 — vinextでCloudflare Workers向けにビルドする

確認日 2026年12月6日

## 決定

Cloudflareが推奨するvinext 1.4.7とCloudflare Viteプラグインを採用する。vinextはNext.jsのAPIをVite上に再実装している。App Routerのディレクトリ構成と公開URLを維持し、MDXとKaTeXの処理をViteに移す。 [CloudflareのNext.jsガイド](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/) · [vinextのWorkers向けガイド](https://vinext.dev/docs/deploying/cloudflare)

## 静的配信と互換性

初期サイトは `output: 'export'` を使い、ビルド時に出力するページをWorkers Static Assetsから配信する。追加のキャッシュ、ストレージ、画像最適化は構成しない。Cloudflare Viteプラグインと `cf` は、vinext公式の初期化で選択されたRCを固定する。 [Cloudflareの静的アセット課金と制限](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)

記事URLは `generateStaticParams` で列挙し、記事が見つからない場合は `notFound()` を返す。vinext 1.4.7では、このルートに `dynamicParams = false` も指定すると静的生成中に404が返ったため、記事の存在確認で404を処理する。

ロックファイルからのインストール、型検査、Cloudflare向けビルドとデプロイ設定のdry runを確認した。Workersのローカルプレビューで、トップ、記事の数式とCSS、末尾スラッシュ、404、検証用PDFの応答を確認した。

開発サーバーでは、MDX プラグインを `enforce: 'pre'` にし、RSC の解析より前に MDX を JavaScript へ変換する。開発用 Worker のトップと記事が応答することを `npm run test:dev` で検証する。
