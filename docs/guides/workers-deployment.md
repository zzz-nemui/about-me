# Cloudflare Workers の初回公開ガイド

この手順では、GitHub にあるサイトを Cloudflare Workers に公開し、公開 URL で動作を確認します。同じ構成で別のサイトを作るときも、公開先、認証、ビルド、公開後の検証を順に設定できます。

## 1. Cloudflare で公開先を選ぶ

1. [Cloudflare ダッシュボード](https://dash.cloudflare.com/) を開き、公開先のアカウントを選択します。
2. **Workers & Pages → Overview → Account Details** の **Account ID** をコピーします。ダッシュボードの検索で **Copy account ID** を選んでも取得できます。
3. 初回公開に `workers.dev` を使う場合は、同じアカウントの **Workers & Pages** で `workers.dev` サブドメインの登録状況を確認します。未登録なら、案内に従ってサブドメインを登録します。

元リポジトリの Worker 名は [cloudflare.config.ts](../../cloudflare.config.ts) の `mathematical-engineers-survival-kit` です。複製した場合は、公開前にこの名前を自分の Worker 名に変更します。公開先は Cloudflare アカウントと Worker 名の組み合わせで決まります。 [アカウント ID の確認方法](https://developers.cloudflare.com/fundamentals/account/find-account-and-zone-ids/) · [workers.dev の設定](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)

## 2. Cloudflare でデプロイ用トークンを発行する

1. 公開先アカウントを選択した状態で、ダッシュボードの **Manage Account → Account API Tokens → Create Token** を開きます。
2. **Edit Cloudflare Workers** テンプレートを選びます。画面によっては **Permission policies → Custom** の中に表示されます。
3. トークンの権限範囲を確認し、デプロイ対象の Cloudflare アカウントに限定します。このサイトは独自ドメインの設定を公開時に行わないため、ゾーン権限は対象から外します。
4. 発行されたトークンをコピーし、次の手順で GitHub の環境シークレットに直接貼り付けます。

アカウント ID は公開先を指定する値で、API トークンは公開操作を許可する認証情報です。トークンの値は Git、Issue、PR、チャット、実行ログに貼らず、漏えいした場合は Cloudflare で失効させて再発行します。 [Cloudflare の CI 用トークンの手順](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/)

## 3. GitHub の production 環境に登録する

1. [リポジトリの環境設定](https://github.com/zzz-nemui/about-me/settings/environments) を開き、**production** を選びます。別のリポジトリで構築するときは、**Settings → Environments → New environment** で同名の環境を作成します。
2. **Deployment branches and tags** を **Selected branches and tags** に設定し、**Branch** に `main` を追加します。元リポジトリでは設定済みです。複製先ではこの設定を追加します。
3. **Environment variables → Add variable** で、名前を `CLOUDFLARE_ACCOUNT_ID` にして、手順1の値を登録します。
4. **Environment secrets → Add secret** で、名前を `CLOUDFLARE_API_TOKEN` にして、手順2の値を登録します。

これで、`production` を参照するジョブに環境の制限がかかり、トークンはデプロイステップだけに渡ります。設定内容の確認は名前と権限範囲で行います。 [GitHub の環境設定手順](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)

## 4. GitHub Actions から公開する

複製した場合は、自分のリポジトリの **Actions** タブで以下と同じ名前のワークフローを開きます。

1. [CI の実行一覧](https://github.com/zzz-nemui/about-me/actions/workflows/ci.yml) で、公開する `main` のコミットに対して **repository-checks** が成功していることを確認します。
2. [Deploy Workers](https://github.com/zzz-nemui/about-me/actions/workflows/deploy.yml) を開き、**Run workflow → Branch: main → Run workflow** を選びます。
3. 実行結果の **Deploy prebuilt Worker** ステップで公開 URL を確認します。Cloudflare 側でも **Workers & Pages → 対象 Worker → Settings → Domains & Routes** から割り当て済みの URL を確認できます。

[デプロイ用ワークフロー](../../.github/workflows/deploy.yml) には、コミットの CI 成功を確認する段階、サイトをビルドする段階、ビルド済み成果物を Cloudflare に送る段階があります。別のポートフォリオを構築するときは、この3段階を軸に、公開先の名前、ビルドコマンド、必要な認証情報を置き換えられます。 [GitHub Actions の手動実行手順](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow) · [Cloudflare のビルドと公開](https://developers.cloudflare.com/cf/projects/#deploy)

## 5. 公開 URL で動作を確認する

- トップページから「数理の基礎」と「数値計算」の両方に移動できる。
- Bayes の定理と桁落ちの記事を開き、数式を読める。桁落ちの記事ではコード例も読める。
- 両記事の「記事一覧へ戻る」で元のカテゴリに戻れる。
- `/knowledge/numerical-computing/missing/` が HTTP 404 になる。

確認できたら、[リリースロードマップ](https://github.com/zzz-nemui/about-me/issues/9) に公開 URL と結果を記録します。

## うまくいかないとき

| 症状 | 確認する場所 |
| --- | --- |
| **Run workflow** が表示されない | ワークフローがデフォルトブランチにあるか、実行者にリポジトリへの書き込み権限があるかを確認する。 |
| **CI must succeed** と表示される | `main` への push で起動した CI が、デプロイ対象と同じコミットで成功したかを確認する。 |
| アカウント ID またはトークンの設定を求められる | GitHub の `production` 環境で変数とシークレットが正しい名前で登録されているかを確認する。 |
| Cloudflare が認証・権限エラーを返す | トークンの有効期限と権限、対象アカウントが手順1の ID と一致するかを Cloudflare で確認する。 |
| デプロイは成功したが URL が見つからない | 対象 Worker の **Domains & Routes** と、アカウントの `workers.dev` サブドメインを確認する。 |
