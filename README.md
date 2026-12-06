# home

数理技術者のサバイバルキットの開発リポジトリです。

## Git フック

クローンごとにリポジトリのルートで次を実行します。

```sh
git config --local core.hooksPath .githooks
```

`pre-commit` はステージ済みの差分にある余分な空白とマージ競合マーカーを検査します。手動で確認する場合は `sh .githooks/pre-commit` を実行します。

フックを初めてコミットする際は、`core.filemode=false` の環境でも実行権限が記録されるよう、`git add --chmod=+x -- .githooks/pre-commit` でステージします。

## CI と無料枠

GitHub Actions は `main` 向けの PR と `main` への push で実行します。標準 Linux ランナー1台でフックの構文と差分を検査し、同じ PR またはブランチの古い実行はキャンセルします。ジョブの上限は5分です。アプリ導入時に `npm ci`、lint、型検査、テスト、ビルドを追加します。Cloudflareへのデプロイは別途設定します。

公開リポジトリでの標準ランナーの実行は無料です。非公開リポジトリで GitHub Free を使う場合、含まれる実行時間は月2,000分です。超過課金が有効なアカウントでは、GitHub Actions を有効運用する前に、Billing の予算で利用を停止する設定を確認してください。 [GitHub Actions の課金](https://docs.github.com/en/billing/concepts/product-billing/github-actions) · [予算と利用停止の設定](https://docs.github.com/en/billing/how-tos/set-up-budgets)
