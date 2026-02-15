# 在庫注文管理システム 設計書

作成日：2026-02-15

## 1. システム概要

商品の在庫管理・売上管理を一元化し、バーコードスキャンによる効率的な在庫管理と、売上データの可視化による経営判断を支援するシステム。

## 2. 技術スタック

| 分類 | 採用技術 |
|-----|---------|
| フレームワーク | Next.js 15 (App Router) |
| UI | shadcn/ui + Tailwind CSS |
| データベース | Supabase (PostgreSQL) |
| 認証 | Supabase Auth + Google OAuth |
| バーコード | html5-qrcode（代替: @zxing/library） |
| グラフ | Recharts |
| デプロイ | Vercel |
| PWA | next-pwa |

## 3. アーキテクチャ

```
[ブラウザ/PWA]
    ↓
[Next.js on Vercel]
 ├── App Router (ページ)
 ├── Server Actions (データ操作)
 └── API Routes
    ↓
[Supabase]
 ├── PostgreSQL (商品・在庫・注文・売上)
 ├── Auth (Google OAuth)
 └── Realtime (在庫変動の即時反映)
```

## 4. ページ構成

```
/login          → Googleログイン
/               → ダッシュボード（KPI・グラフ・最近の活動）
/inventory      → 在庫管理（商品一覧・バーコードスキャン）
/orders         → 受注管理（注文一覧・ステータス管理）
/analytics      → 売上分析（グラフ・商品別分析）
/settings       → 設定（ユーザー管理・権限）
```

## 5. データベース設計（Supabase）

```sql
-- ユーザー（Supabase Auth と連携）
profiles
  id          uuid (auth.users.id)
  name        text
  role        enum('admin', 'user')
  created_at  timestamp

-- 商品マスタ
products
  id          uuid
  name        text          -- 商品名
  code        text          -- 商品コード
  jan_code    text          -- JANコード（バーコード）
  size        text          -- サイズ
  image_url   text          -- 画像URL
  price_ex    integer       -- 税抜価格
  price_in    integer       -- 税込価格
  created_at  timestamp
  updated_at  timestamp

-- 在庫
inventory
  id          uuid
  product_id  uuid → products
  quantity    integer       -- 現在の在庫数
  min_stock   integer       -- 最低在庫数（アラート閾値）
  updated_at  timestamp

-- 注文
orders
  id          uuid
  order_no    text          -- 注文番号
  status      enum('pending','confirmed','shipped','completed','cancelled')
  total       integer       -- 合計金額
  created_by  uuid → profiles
  created_at  timestamp

-- 注文明細
order_items
  id          uuid
  order_id    uuid → orders
  product_id  uuid → products
  quantity    integer
  price       integer       -- 注文時の価格

-- 売上
sales
  id          uuid
  order_id    uuid → orders
  amount      integer
  sold_at     timestamp
```

## 6. 画面設計

### ダッシュボード（/）
- KPI4枚：総売上・総在庫数・本日の注文数・低在庫アラート数
- 売上推移グラフ（月次・Recharts）
- 週次注文グラフ
- 最近の注文活動リスト

### 在庫管理（/inventory）
- 商品一覧テーブル（検索・フィルター付き）
- バーコードスキャンボタン → カメラ起動 → 商品自動検索
- 在庫数の編集・更新
- 低在庫商品のハイライト表示

### 受注管理（/orders）
- 注文一覧テーブル（ステータスフィルター）
- バーコードスキャンで商品追加 → 注文作成
- ステータス変更（pending→confirmed→shipped→completed）
- 注文詳細モーダル

### 売上分析（/analytics）
- 期間指定の売上推移グラフ
- 商品別売上ランキング
- 売上サマリー（日次・月次・年次）

### 設定（/settings）
- ユーザー一覧・権限管理（admin限定）
- プロフィール編集

## 7. UIデザイン方針

- Figma「User dashboard」デザインをベースにカスタマイズ
- ライトテーマ・ミニマルデザイン
- shadcn/ui コンポーネント使用
- レスポンシブ対応（モバイル・タブレット・デスクトップ）
- フォント：Inter

## 8. 認証フロー

1. `/login` でGoogleログインボタンをクリック
2. Supabase Auth → Google OAuth リダイレクト
3. 認証成功 → `/` ダッシュボードへ
4. 未認証ユーザーはすべてのページから `/login` にリダイレクト
5. 権限（admin/user）によるページアクセス制御

## 9. バーコードスキャンフロー

1. スキャンボタンをクリック → カメラ起動
2. html5-qrcode でJANコードを読み取り
3. Supabaseの `products` テーブルから商品を検索
4. 商品情報を自動入力（在庫更新 or 注文追加）
5. スキャン失敗時は手動入力にフォールバック
