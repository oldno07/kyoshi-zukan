# CLAUDE.md — 鋸歯生物図鑑 プロジェクトルール

## CSS変更の禁止（恒久ルール）

機能修正・データ構造修正のタスクでは、既存のCSS（配色・フォント・余白・コンポーネントの見た目）を変更しないこと。

コミット前に必ず `git diff` でCSS差分を確認し、意図しない変更が混ざっていたら元に戻すこと。

デザイン変更が必要な場合は、必ず独立したタスクとして明示的に依頼されない限り行わないこと。

## 記述を最新に保つ（恒久ルール）

本ファイルと `md/` 配下の要件書は、Claude Code が作業前に読む索引である。
古い記述が1つ残るだけで、済んだ仕事の再実行や、旧仕様に基づく実装が発生する。

- 作業により本ファイルの記述が事実と食い違ったら、**同じコミットで是正する**
- 要件書の記述が覆された場合、要件書本文は書き換えず、**冒頭に注記を挿入して
  旧仕様であることを明示する**（要件書は移行時点の設計記録であり、現行仕様の正ではない）
- 見出し・ファイル名を変更した場合、**それを名指しで参照している箇所を
  `grep` で洗い、同じコミットで追従させる**
- **状態を書いた記述には、確認した日付を添える。** 日付のない「未着手」「空」は、
  いつの観測か分からないまま残り続ける

## プロジェクト概要

- Astroプロジェクト: `astro-src/`
- ホスティング: Cloudflare Pages。正式ドメインは `pelicanworks.site`。旧 `kyoshi-zukan.pages.dev` は
  `astro-src/functions/_middleware.js` が 301 リダイレクトする
- コンテンツ: `astro-src/src/content/creatures/[slug]/index.md`
- **creatures の正は markdown**。新しい個体は `src/content/creatures/[slug]/index.md` を直接作成する
- リポジトリルートに残るのは `astro-src/`（本体）と `md/`（要件書）のみ
- スタイル:
  - `astro-src/src/styles/global.css` — Astro共通スタイル（BaseLayout・`/zukan/` トップ・ハブページが読み込む）
  - `astro-src/public/css/style.css` — 旧サイト共通スタイル（`/zukan/` の各Astroページが読み込む）
  - `astro-src/public/css/labo.css` — 研究所 `labo.html` 専用スタイル
  - `astro-src/public/js/labo.js` — 研究所 `labo.html` 専用スクリプト
  - ハブページ `astro-src/src/pages/index.astro` は `style.css` を読み込まず、
    ページ内の scoped style で自己完結している。`style.css` には素の `header {position:fixed}` や
    `footer {background}` があり、読み込むとハブのレイアウトを壊すため戻さないこと

### URL構造

```
/                      ← PelicanWorks ハブページ
/zukan/                ← 図鑑トップ
/zukan/[slug]/         ← 各生物ページ
/zukan/about/          ← 世界観ページ
/zukan/news/           ← NEWS
/dougubako/            ← 植物棚の道具箱（AGAVESTの棚アイテム紹介。アフィリエイト/PR表記あり）
/labo                  ← 研究所（実体は astro-src/public/labo.html。Cloudflareのclean URL挙動で
                          `.html` なしで配信。canonical 等も `/labo`。旧 /land.html は301）
```

## デプロイ

**`main` への push で Cloudflare Pages が本番へ自動デプロイする**（手動操作は不要）。
フィーチャーブランチで開発し、`main` へマージした後、Pages のダッシュボードでビルド結果を確認する。

### ローカルでの確認

```bash
cd astro-src && npm run dev        # 開発サーバ
cd astro-src && npm run build      # 本番と同じ生成物を dist/ に出力
```

### 手動デプロイ（フォールバック）

自動ビルドが失敗した場合など、必要なときのみ使用する。実行には Cloudflare の認証が必要。

```bash
cd astro-src && npm run build
npx wrangler pages deploy dist/ --project-name=kyoshi-zukan --branch=main --commit-dirty=true
```

## 要件書

`md/鋸歯生物図鑑_Astroリニューアル要件書_改訂版.md`（旧仕様の設計記録。Astroリニューアルの全4フェーズは完了）。
`jarvis-core` の `core/architecture.md` の Phase は別の体系。

## Claude Code向け指示書のルール

kyoshi-zukanリポジトリに対する実装・修正指示書には、末尾に以下の記録テンプレートを標準で含めること。

### 完了後の記録

以下に該当する場合のみ、`md/YYYY-MM-DD_[件名].md` を新規作成する。
該当しない場合（typo修正・リファクタ・軽微なバグ修正等）は記録不要。

【該当条件】

- 要件書・CLAUDE.mdの記述と食い違いが生まれた（仕様変更・確定・保留）
- 今後同種の判断が必要になった時に、経緯を知らないと再現できない意思決定をした

【記録フォーマット】

- 対象：
- 変更前の前提：
- 変更後の内容：
- 理由：
- 保留・未決事項（あれば）：

記録後、通常のコード変更と同じコミットに含めて自動pushしてよい（ボスのレビューは不要）。
