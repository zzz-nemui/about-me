# About Me

自分がどんな人かを、経験、学んだこと、作ったもの、いまの関心から伝える個人サイトのスターターです。

> A personal website starter for sharing who you are, what you’ve learned and built, and what you’re exploring.

## プロダクトコンセプト

初めて訪れた人が、プロフィールから関心のある話題や制作物に進み、本人の考え方や経験を具体例から知れるサイトを目指します。採用や共同研究での自己紹介にも、日々の学びを公開する場所にも使えます。数学の記事は、数式やコードを使った説明のサンプルです。

複製した人は、まずコンテンツだけを差し替えて公開できます。自分の説明に必要になったら、コンポーネントを追加し、記事の中で図や操作できるデモを使う方向に拡張できます。開発環境からテスト・公開までを再現する手順もテンプレートに含みます。

MVP の完了条件と進捗は [リリースロードマップ](https://github.com/zzz-nemui/about-me/issues/9) で管理します。 ブラウザ編集と公開データの保存方針は [ADR 0003](docs/adr/0003-browser-editor-and-content-storage.md) に記録しています。

## 自分のサイトを作る

1. GitHub の **Use this template → Create a new repository** で、自分のリポジトリを作成します。
2. `content/profile.ts` のプロフィールと各セクションの見出しを差し替えます。空の配列にした項目は表示されません。サンプルサイトのブランド名、ナビゲーション、記事とツールの見出しやリンク文言は `content/site.ts` で変更できます。
3. `content/articles/` に MDX 記事を置き、`content/articles.ts` に記事とカテゴリを登録します。サンプル記事は差し替えられます。Workers 向けの静的ビルドに必要なため、記事は1本以上登録してください。カテゴリと記事の slug は、小文字の英数字とハイフンで指定します。
4. `npm ci`、`npm run dev`、`npm test` で自分の内容を確認します。公開時は `cloudflare.config.ts` の Worker 名を自分用に決め、下記の公開ガイドに従って認証と公開先を設定します。

プロフィールや記事の差し替えは `content/` で行い、見せ方を変えたいときは `components/` を編集します。Storybook では、プロフィールの全項目を埋めた状態と自己紹介だけの状態を確認できます。

MDX 記事にはコンポーネントも埋め込めます。`content/articles/numerical-stability.mdx` には、指数を変えて桁落ちを確かめられる例があります。自分のデモを作るときは `components/` に実装を置き、記事から import します。

### ブラウザでホームを組み立てる

D1 と Cloudflare Access を設定した環境では、所有者が `/editor/` からテキストやリンク一覧を追加し、見出し・内容・順番を選べます。プレビューで確認して下書きを保存し、保存済みの版を公開します。公開した構成がある場合は、ホームにそのブロックを表示します。編集対象を切り替えて、ページと記事も作成できます。スラッグを指定すると、公開後に `/pages/:slug/` または `/articles/:slug/` で閲覧できます。既存の MDX 記事へは、リンク一覧からつなげられます。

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

### ローカル D1

`npm run dev` は起動前に `db/migrations/` の未適用 SQL をローカル D1 に適用します。ローカル環境の起動に Cloudflare アカウントや API トークンは不要です。状態はユーザーのホームディレクトリにある `.local/state/mathematical-engineers-survival-kit/` 以下にチェックアウトごとに保存され、開発サーバーを止めても保持されます。

保存先は環境変数 `CLOUDFLARE_LOCAL_STATE_DIR` で指定できます。相対パスはリポジトリのルートから解決します。既存のデータを使う場合は、Miniflare が必要とする権限を設定できるファイルシステム上に以前の `.cloudflare/state/` があれば、そのパスを指定できます。WSL の Windows ドライブ上など権限を設定できない場所にある場合は、開発サーバーを停止してから状態ディレクトリを Linux 側へコピーし、そのパスを指定します。

```sh
npm run db:status:local
npm run db:migrate:local
```

スキーマを変更するときは `db/migrations/` に次の番号の SQL ファイルを追加します。適用履歴が残るため、同じコマンドを再実行しても適用済みの SQL は再実行されません。CI でも空のローカル D1 にこの手順でマイグレーションを適用します。本番 D1 のバインドとマイグレーションは、公開ページを D1 につなぐ段階で設定します。

## テスト

初回は `npm run test:e2e:install` で Chromium を取得します。Linux で Chromium のシステム依存関係も必要な場合は `npm run test:e2e:install -- --with-deps` を使います。

```sh
npm test
```

`npm test` は D1 と API の統合テスト、開発サーバーでの MDX 表示確認、Workers 向けのビルドを順に実行します。その後、Playwright がプレビューを起動して、デスクトップとモバイルの両方で記事の閲覧を検証します。D1 と API の統合テストは `npm run test:integration`、開発サーバーでトップと MDX 記事を確認する場合は `npm run test:dev`、ビルド済みのブラウザテストは `npm run test:e2e` で再実行できます。必須 CI の `repository-checks` でも、`cf:build` の成果物に対して同じテストを実行します。

## コンポーネントの確認

`npm run storybook` で、アプリとは別にコンポーネントの状態を確認できます。記事カテゴリのナビゲーションには、複数カテゴリがある場合と、1カテゴリでナビゲーションが表示されない場合のストーリーがあります。`npm run build-storybook` で静的な確認用サイトをビルドでき、CI でもこのビルドを検証します。

テーマの配色は `app/globals.css` に定義し、公開サイトと Storybook で同じ CSS を読み込みます。

## フォルダ構成と開発環境

| フォルダ | 責務 |
| --- | --- |
| `app/` | URL、ページの組み立て、レイアウトなど App Router の入口 |
| `components/` | ページから独立して表示できる UI。対応するスタイルとストーリーを同じ場所に配置 |
| `components/ui/` | shadcn/ui をベースにした共通部品 |
| `content/` | 複製後に差し替えるプロフィールと記事一覧のメタデータ |
| `content/articles/` | 個人サイトに載せる MDX 記事 |
| `server/` | Worker、所有者認証、編集・公開 API、公開 HTML の処理 |
| `db/` | D1 に対する下書き・公開版の読み書き |
| `db/migrations/` | D1 のテーブルや制約の変更履歴 |
| `tests/integration/` | Miniflare のローカル D1 を使う統合テスト |
| `tests/e2e/` | Workers プレビューに対するページ横断のブラウザテスト |
| `.storybook/` | コンポーネントを単独で表示するための設定 |
| `docs/adr/` | 配信方式などの設計判断 |

`app/` と `components/` は表示を担当し、ブラウザは API を通して公開データや下書きにアクセスします。サーバーで認証・入力検証を行い、`db/` が SQL で保存と読み出しを行います。

MVP の開発環境は `.nvmrc`、`npm ci`、Linux 上の CI でそろえます。Chromium の OS 依存関係はブラウザテストのセットアップコマンドで追加できます。Docker が必要なサービスを導入するときや、OS 差によるセットアップの問題が繰り返されるときに Dev Container の採用を検討します。

## Cloudflare Workers への公開

[Cloudflare Workers の初回公開ガイド](docs/guides/workers-deployment.md) に沿って、Cloudflare のアカウントと認証情報を設定し、GitHub Actions の **Deploy Workers** から公開します。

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
