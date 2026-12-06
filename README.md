# home

数理技術者のサバイバルキットの開発リポジトリです。

MVP の完了条件と進捗は [リリースロードマップ](https://github.com/zzz-nemui/home/issues/9) で管理します。

## ローカル開発

`.nvmrc` の Node.js バージョンを使用します。

```sh
nvm use
npm ci
npm run dev
```

開発サーバーとビルドには、Next.js App Router互換のvinextを使用します。`cf:build` は Workers 向けの成果物をビルドしたあと、デプロイ設定をdry runで検証します。`cf:preview` はビルド済みの成果物をローカルで配信します。

```sh
npm run lint
npm run typecheck
npm run cf:build
npm run cf:preview
```

配信方式と無料枠の制約は [ADR 0002](docs/adr/0002-vinext-on-workers.md) を参照してください。

## ブラウザテスト

初回は `npm run test:e2e:install` で Chromium を取得します。Linux で Chromium のシステム依存関係も必要な場合は `npm run test:e2e:install -- --with-deps` を使います。

```sh
npm test
```

`npm test` は Workers 向けにビルドし、Playwright がプレビューを起動して、デスクトップとモバイルの両方で記事の閲覧を検証します。ビルド済みなら `npm run test:e2e` で再実行できます。必須 CI の `repository-checks` でも、`cf:build` の成果物に対して同じテストを実行します。

## コンポーネントの確認

`npm run storybook` で、アプリとは別にコンポーネントの状態を確認できます。記事カテゴリのナビゲーションには、複数カテゴリがある場合と、1カテゴリでナビゲーションが表示されない場合のストーリーがあります。`npm run build-storybook` で静的な確認用サイトをビルドでき、CI でもこのビルドを検証します。

## フォルダ構成と開発環境

| フォルダ | 責務 |
| --- | --- |
| `app/` | URL、ページの組み立て、レイアウトなど App Router の入口 |
| `components/` | ページから独立して表示できる UI。対応するスタイルとストーリーを同じ場所に配置 |
| `content/` | MDX 記事と記事一覧に必要なメタデータ |
| `tests/e2e/` | Workers プレビューに対するページ横断のブラウザテスト |
| `.storybook/` | コンポーネントを単独で表示するための設定 |
| `docs/adr/` | 配信方式などの設計判断 |

MVP の開発環境は `.nvmrc`、`npm ci`、Linux 上の CI でそろえます。Chromium の OS 依存関係はブラウザテストのセットアップコマンドで追加できます。Docker が必要なサービスを導入するときや、OS 差によるセットアップの問題が繰り返されるときに Dev Container の採用を検討します。

## Cloudflare Workers への公開

GitHub の **Settings → Environments** で `production` を作成し、デプロイを許可するブランチを `main` に限定します。その環境に次を登録します。

| 種別 | 名前 | 値 |
| --- | --- | --- |
| Environment variable | `CLOUDFLARE_ACCOUNT_ID` | 公開先の Cloudflare アカウント ID |
| Environment secret | `CLOUDFLARE_API_TOKEN` | 公開先アカウントに限定した、Workers のデプロイ用 API トークン |

Worker 名は `cloudflare.config.ts` の `mathematical-engineers-survival-kit` です。`main` の CI が成功したら、GitHub の **Actions → Deploy Workers → Run workflow** で `main` を選択して実行します。ワークフローは対象コミットの CI 成功を確認し、ビルド済みの成果物をデプロイします。トークンは公開ステップだけで使います。

公開 URL でトップ、両記事、数式とコード例、カテゴリへの戻りリンク、存在しない記事の 404 を確認します。 [Cloudflare CLI の公開手順](https://developers.cloudflare.com/cf/projects/#deploy)

## Git フック

クローンごとにリポジトリのルートで次を実行します。

```sh
git config --local core.hooksPath .githooks
```

`pre-commit` はステージ済みの差分にある余分な空白とマージ競合マーカーを検査します。手動で確認する場合は `sh .githooks/pre-commit` を実行します。

フックを初めてコミットする際は、`core.filemode=false` の環境でも実行権限が記録されるよう、`git add --chmod=+x -- .githooks/pre-commit` でステージします。

## CI と無料枠

`main` への変更はPRを作り、最新の `main` を取り込んだ状態で `repository-checks` に合格してからGitHub上でマージします。

GitHub Actions は PR と `main` への push で実行します。標準 Linux ランナー1台でフックの構文、差分、依存関係の再現性、ESLint、型、Cloudflare 向けビルド、ブラウザ E2E を検査します。ESLintではJavaScript、Next.js、React Hooks、TypeScriptのルールを使用します。同じ PR またはブランチの古い実行はキャンセルします。ジョブの上限は5分です。Cloudflare への公開は上記のデプロイ用ワークフローから手動で実行します。

依存関係をインストールする前に `npm audit --audit-level=low` で監査します。開発依存も対象に含め、既知の脆弱性を検出すると必須チェック `repository-checks` が失敗します。`npm ci --no-audit` はインストール時の重複監査を省きます。

公開リポジトリでの標準ランナーの実行は無料です。非公開リポジトリで GitHub Free を使う場合、含まれる実行時間は月2,000分です。超過課金が有効なアカウントでは、GitHub Actions を有効運用する前に、Billing の予算で利用を停止する設定を確認してください。 [GitHub Actions の課金](https://docs.github.com/en/billing/concepts/product-billing/github-actions) · [予算と利用停止の設定](https://docs.github.com/en/billing/how-tos/set-up-budgets)
