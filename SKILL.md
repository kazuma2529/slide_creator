---
name: slide-creator
description: Generate branded Google Slides presentations as PPTX files with 48 layout templates, auto-upload to Google Drive. Use when the user asks to create slides, presentations, decks, pitch materials, or asks for スライド作成, プレゼン資料, 資料作成.
---

# Slide Creator

自社ブランドに沿った Google スライド互換の PPTX ファイルを自動生成するスキル。

## Quick Start

```bash
cd <project-root>   # slide-creator のルートへ移動
node examples/sample-deck.js   # サンプル PPTX を生成
```

## Workflow

以下のステップに従い、必ず 1 回以上の「修正 → 再チェック」サイクルを回すこと。

### Step 1: コンテンツ設計

ユーザーから資料テーマ・内容を受け取り、スライド構成表を JSON で作成する。

```
Task Progress:
- [ ] ユーザーの要件を確認
- [ ] スライド構成表を提案
- [ ] ユーザーの承認を得る
```

### Step 2: deckDef JSON を組み立てる

各スライドに type / layout / content を定義する。

**スライドタイプ:**

| type | 用途 |
|------|------|
| cover | 表紙（タイトル + ロゴ + グラデーション背景） |
| section | 章の区切り |
| content | 本編（48 種のレイアウトから選択） |
| case-study | 導入事例（content と同じエンジン） |
| ending | 最終ページ（お問い合わせ先） |

**レイアウト選定:** [layout-templates.md](references/layout-templates.md) を参照。

### Step 3: スライド生成

```javascript
const { renderDeck } = require("./lib/render-engine");
const deckDef = { /* Step 2 で作った JSON */ };
const pres = renderDeck(deckDef);
await pres.writeFile("output/my-deck.pptx");
```

### Step 4: 品質チェック

```javascript
const { validateDeck, printValidationResults } = require("./lib/validate-slide");
const results = validateDeck(deckDef);
printValidationResults(results);
```

警告があれば deckDef を修正し、Step 3-4 を繰り返す。**一発完成にはしない。**

### Step 5: Google Drive アップロード（任意）

```javascript
const { uploadToDrive } = require("./utils/upload-to-drive");
const result = await uploadToDrive("output/my-deck.pptx", {
  name: "プレゼン資料名",
});
console.log(result.url);
```

初回は `node utils/auth-drive.js` で認証が必要。

## deckDef JSON フォーマット

```json
{
  "author": "会社名",
  "slides": [
    {
      "type": "cover",
      "title": "タイトル",
      "subtitle": "サブタイトル",
      "catchphrase": "キャッチフレーズ",
      "version": "v1.0"
    },
    {
      "type": "section",
      "title": "セクション名",
      "subtitle": "補足テキスト"
    },
    {
      "type": "content",
      "title": "スライドタイトル",
      "sectionName": "ヘッダーに表示するセクション名",
      "layout": "kpi-three-col",
      "content": {
        "items": [
          { "value": "79万人", "label": "利用者数" },
          { "value": "3.2倍", "label": "成長率" },
          { "value": "42%", "label": "シェア" }
        ]
      },
      "source": "出典テキスト（右下に小さく表示）"
    },
    {
      "type": "ending",
      "title": "Thank You",
      "subtitle": "お問い合わせはこちら",
      "email": "info@example.com",
      "url": "https://example.com"
    }
  ]
}
```

## ブランドカスタマイズ

`lib/shared.js` の `COLORS` と `FONTS` を自社の値に書き換える。

```javascript
const COLORS = {
  brandSkyBlue: "自社メインカラー",
  brandBlue: "自社サブカラー",
  // ...
};
const FONTS = {
  heading: "Noto Sans JP",  // Google Fonts 対応フォントのみ
  body: "Noto Sans JP",
  // ...
};
```

## Assets

`assets/` フォルダに以下を配置:

| ファイル | 用途 | サイズ |
|---------|------|--------|
| logo-white.png | 暗い背景用ロゴ | 推奨 400x110px |
| logo-dark.png | 白い背景用ロゴ | 推奨 400x110px |
| bg-gradient-cover.png | 表紙背景 | 2540x1429px (16:9) |
| bg-gradient-section.png | セクション区切り背景 | 2540x1429px (16:9) |
| bg-gradient-ending.png | 最終ページ背景 | 2540x1429px (16:9) |

## Google Slides 互換ルール

- フォント: Google Fonts 対応のもののみ（Noto Sans JP 推奨）
- 背景グラデーション: コードではなく PNG 画像で配置
- 禁止: 3D 効果、テキスト透明度、パターン塗り
- 色: 6 桁 HEX（# なし）で指定

詳細は [google-slides-compatibility.md](references/google-slides-compatibility.md) を参照。

## File Structure

```
lib/shared.js         ← ブランドルール（★カスタマイズ対象）
lib/render-engine.js  ← 48 種テンプレートエンジン
lib/validate-slide.js ← 品質チェック
utils/auth-drive.js   ← Google OAuth2 認証
utils/upload-to-drive.js ← Drive アップロード（★フォルダ ID 変更）
assets/               ← ロゴ・背景画像（★差し替え対象）
examples/             ← サンプルデッキ
references/           ← レイアウトカタログ・互換ガイド
```
