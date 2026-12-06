# Codex の作業方針

- 依頼の範囲内にある調査、編集、テスト、ビルド、軽微な実装判断は、作業ごとの確認を挟まずに進める。判断に使った重要な前提は完了報告に添える。
- 作業範囲の大きな変更や、破壊的・不可逆な操作に判断が必要な場合は、確認事項をまとめて尋ねる。ツールや環境が要求する承認には従う。
- 作業開始時に Git の状態を確認し、ユーザーの変更を保持する。このリポジトリではコミット、push、GitHub の設定変更、本番デプロイはユーザーの指示がある場合に実行する。

## 開発と検証

- Node.js は `.nvmrc` に従い、依存関係のインストールには `npm ci` を使う。
- サイトは vinext でビルドし、Cloudflare Workers 向けに配信する。アプリやビルド設定を変更した場合は `npm run lint`、`npm run typecheck`、`npm run cf:build` で検証する。
- `main` への変更は PR を経由する。最新の `main` を取り込み、必須の `repository-checks` が成功したことを確認する。
- 開発手順は [README.md](README.md)、配信方式の設計判断は [ADR 0002](docs/adr/0002-vinext-on-workers.md) を参照する。

### テスト駆動開発

- 機能追加や振る舞いの変更では、期待する結果を自動テストに先に書く。不具合修正では、まず不具合を再現する回帰テストを書く。
- 実装を変える前に、新しいテストが意図した理由で失敗することを確認する。テストを通す最小限の実装を加え、必要に応じてリファクタリングし、関連テストを再実行する。
- テストは利用者や呼び出し元から観察できる振る舞いを検証する。既存のテスト基盤を優先し、テスト基盤がない場合は変更を検証できる最小限の自動チェックから始める。
- ページ遷移や画面表示の変更では、Playwright の E2E を追加または更新し、`npm test` で Workers 向けのビルドから検証する。ビルド済みの成果物には `npm run test:e2e` を使う。
- ページから独立して確認できる UI を追加・変更するときは、コンポーネントと同じ場所に Storybook のストーリーを追加・更新し、代表的な表示状態を確認する。フォルダごとの責務は README の構成に従う。
- 振る舞いに影響しない文書や文言のみの変更は、差分と必要な表示を確認する。環境の制約でテストを実行できない場合は、未確認の項目と理由を完了報告に記載する。

## Language in code

- Use English for identifiers, comments, developer logs, test names, and test and Storybook fixtures.
- Use the site's language for user-facing copy and assertions against that copy.

## Site content

- The site owner decides all published content text, including site titles, section headings, navigation labels, link text, descriptions, and profile details. Read published text from the owner's content data and pass it into UI components through props.
- Keep starter content in the content layer. Shared components render supplied content and own only the interface text for their controls and accessibility.
- Use generic placeholders such as "Profile name" and "Example project" in Storybook stories and test fixtures. Keep personal names, biographies, affiliations, and project details specific to an individual out of UI source, stories, and fixtures.
