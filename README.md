# home

数理技術者のサバイバルキットの開発リポジトリです。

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

## Cloudflare Workers への公開

初回は `npm exec -- cf auth login` でログインし、公開先のアカウント ID を環境変数 `CLOUDFLARE_ACCOUNT_ID` に設定します。公開先の Worker 名は `cloudflare.config.ts` の `mathematical-engineers-survival-kit` です。

`main` にマージされた公開対象のコミットで、`.nvmrc` の Node.js を使って次を実行します。

```sh
npm ci
npm run cf:build
npm run cf:deploy
```

最後のコマンドで公開されます。出力された URL でトップページ、Bayes の定理の記事と数式、存在しない記事の 404 を確認します。 [vinext の公開手順](https://vinext.dev/docs/deploying/cloudflare)

## Git フック

クローンごとにリポジトリのルートで次を実行します。

```sh
git config --local core.hooksPath .githooks
```

`pre-commit` はステージ済みの差分にある余分な空白とマージ競合マーカーを検査します。手動で確認する場合は `sh .githooks/pre-commit` を実行します。

フックを初めてコミットする際は、`core.filemode=false` の環境でも実行権限が記録されるよう、`git add --chmod=+x -- .githooks/pre-commit` でステージします。

## CI と無料枠

`main` への変更はPRを作り、最新の `main` を取り込んだ状態で `repository-checks` に合格してからGitHub上でマージします。

GitHub Actions は PR と `main` への push で実行します。標準 Linux ランナー1台でフックの構文、差分、依存関係の再現性、ESLint、型、Cloudflare向けビルドを検査します。ESLintではJavaScript、Next.js、React Hooks、TypeScriptのルールを使用します。同じ PR またはブランチの古い実行はキャンセルします。ジョブの上限は5分です。Cloudflare への公開には上記の手動手順を使います。

依存関係をインストールする前に `npm audit --audit-level=low` で監査します。開発依存も対象に含め、既知の脆弱性を検出すると必須チェック `repository-checks` が失敗します。`npm ci --no-audit` はインストール時の重複監査を省きます。

公開リポジトリでの標準ランナーの実行は無料です。非公開リポジトリで GitHub Free を使う場合、含まれる実行時間は月2,000分です。超過課金が有効なアカウントでは、GitHub Actions を有効運用する前に、Billing の予算で利用を停止する設定を確認してください。 [GitHub Actions の課金](https://docs.github.com/en/billing/concepts/product-billing/github-actions) · [予算と利用停止の設定](https://docs.github.com/en/billing/how-tos/set-up-budgets)
