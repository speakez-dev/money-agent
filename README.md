# MoneyAgent - 副業・収益管理アプリ

副業・投資案件を一元管理し、収益シミュレーションで収入を最大化するWebアプリです。

## 機能

- **トップページ** - アプリの概要と特徴を表示
- **認証** - Google OAuthによるログイン/新規登録
- **ダッシュボード** - 案件一覧（検索・フィルタ・ページング付き）と収益サマリ
- **案件登録・編集** - カテゴリ/ステータス/予想収益を管理
- **収益分析** - カテゴリ別・ステータス別・月別推移グラフと収益プラン機能

## 技術スタック

| カテゴリ | 技術 |
|---------|------|
| フレームワーク | Next.js 15 (App Router) + TypeScript |
| スタイリング | Tailwind CSS |
| バックエンド/DB | Supabase (PostgreSQL + Auth) |
| 認証 | Google OAuth (Supabase Auth) |
| グラフ | Recharts |
| アイコン | Lucide React |

## データモデル

```
users
  id, name, email, avatar_url, created_at

opportunities
  id, user_id, title, description, category,
  projected_revenue, status, created_at

plans
  id, user_id, opportunity_id, target_amount,
  start_date, end_date, notes, created_at
```

## セットアップ

### 1. リポジトリのクローン

```bash
git clone https://github.com/<your-username>/money-agent.git
cd money-agent
npm install
```

### 2. Supabaseプロジェクトの作成

1. [Supabase](https://supabase.com) にアクセスし、新規プロジェクトを作成
2. `supabase/schema.sql` の内容を Supabase の SQL Editor で実行
3. Supabase Dashboard > Authentication > Providers > Google を有効化し、Google Cloud の OAuth 認証情報を設定

### 3. 環境変数の設定

`.env.example` をコピーして `.env.local` を作成し、必要な値を入力します。

```bash
cp .env.example .env.local
```

| 変数名 | 説明 |
|--------|------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase プロジェクト URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase 匿名キー |
| `NEXT_PUBLIC_APP_URL` | アプリの公開 URL（ローカルは `http://localhost:3000`） |

### 4. 開発サーバーの起動

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000) をブラウザで開いてください。

## Google OAuth の設定

1. [Google Cloud Console](https://console.cloud.google.com) でプロジェクトを作成
2. 「APIとサービス」>「認証情報」>「OAuth 2.0 クライアント ID」を作成
3. 承認済みリダイレクト URI に以下を追加:
   - `https://<your-supabase-project-ref>.supabase.co/auth/v1/callback`
4. 取得した Client ID・Secret を Supabase の Google Provider 設定に入力

## デプロイ (Vercel)

```bash
npm i -g vercel
vercel --prod
```

Vercel のダッシュボードで環境変数を設定し、`NEXT_PUBLIC_APP_URL` を本番 URL に変更してください。

## ライセンス

MIT
