# レイアウトテンプレート一覧（48種）

`render-engine.js` に `registerLayout()` で登録されている全レイアウトのカタログ。
`deckDef.slides[].layout` に指定する名前と、`content` に必要なデータ構造を記載。

## KPI・数値系

### kpi-three-col
大きな数字 x 3 を横並び表示。
```json
{ "items": [{ "value": "79万人", "label": "利用者数" }] }
```
items は最大 3 つ。

### kpi-formula
KPI の計算式を視覚化。
```json
{ "formula": "売上 = 単価 × 数量", "items": [{ "label": "単価", "value": "¥5,000" }] }
```

### kpi-logic-tree
KPI のロジックツリーを描画。
```json
{ "root": { "label": "売上", "value": "10億" }, "children": [...] }
```

### text-data-emphasis
左にテキスト、右に大きな数値を強調表示。
```json
{ "left": { "text": "説明文" }, "right": { "value": "3.2倍", "label": "成長率" } }
```

## グラフ系

### doughnut-three-col
ドーナツグラフ x 3 を横並び表示。
```json
{ "items": [{ "chart": { "labels": ["A","B"], "values": [60,40] }, "label": "分類" }] }
```

### two-col-text-chart
左にテキスト、右にグラフ（棒グラフ/ドーナツ）。
```json
{
  "left": { "text": "説明文", "bullets": ["ポイント1"] },
  "right": { "chartType": "bar", "chart": { "labels": [...], "series": [...] } }
}
```

### pie-chart-highlight
円グラフにハイライト付きの強調表示。
```json
{ "chart": { "labels": [...], "values": [...] }, "highlight": { "label": "主要", "value": "42%" } }
```

### stacked-bar-chart
積み上げ棒グラフ。
```json
{ "labels": [...], "series": [{ "name": "系列A", "values": [...] }] }
```

### horizontal-bar-ranking
横棒グラフでランキング表示。
```json
{ "items": [{ "label": "項目A", "value": 85 }] }
```

## テーブル・比較系

### comparison-table
Before / After の比較表。
```json
{
  "beforeTitle": "Before", "afterTitle": "After",
  "rows": [{ "key": "項目", "before": "旧値", "after": "新値" }]
}
```

### pricing-table
料金プラン比較。
```json
{ "plans": [{ "name": "Basic", "price": "¥980/月", "features": ["機能A"], "highlighted": true }] }
```

### checklist-table
チェックリスト形式の表。
```json
{ "headers": ["項目","状態"], "rows": [{ "cells": ["タスクA","完了"], "checked": true }] }
```

### schedule-list
スケジュール一覧表。
```json
{ "phases": [{ "phase": "Phase1", "period": "4月", "owner": "田中", "details": "要件定義" }] }
```

## フロー・プロセス系

### step-flow
ステップ 1 → 2 → 3 の流れ図。
```json
{ "steps": [{ "title": "ステップ1", "description": "説明" }] }
```

### three-step-column
3 ステップのカラム表示。
```json
{ "steps": [{ "number": "01", "title": "企画", "description": "..." }] }
```

### timeline
時系列の横型タイムライン。
```json
{ "events": [{ "date": "2024/04", "title": "リリース", "description": "..." }] }
```

### vertical-timeline
縦型タイムライン。
```json
{ "events": [{ "date": "2024/04", "title": "マイルストーン", "description": "..." }] }
```

### funnel
ファネル図（漏斗型）。
```json
{ "stages": [{ "label": "認知", "value": "10,000人" }] }
```

### pyramid
ピラミッド図。
```json
{ "levels": [{ "label": "経営層", "description": "戦略策定" }] }
```

### cycle
サイクル図（循環フロー）。
```json
{ "items": [{ "label": "Plan" }, { "label": "Do" }, { "label": "Check" }, { "label": "Act" }] }
```

### step-up
階段状のステップアップ図。
```json
{ "steps": [{ "label": "Level 1", "description": "..." }] }
```

## 構造・関係図系

### matrix-quadrant
4 象限マトリクス。
```json
{
  "xLabel": "横軸", "yLabel": "縦軸",
  "quadrants": [
    { "label": "Q1", "items": ["項目A"] },
    { "label": "Q2", "items": ["項目B"] }
  ]
}
```

### venn-diagram
ベン図（2〜3 円）。
```json
{ "circles": [{ "label": "A" }, { "label": "B" }], "intersection": "A∩B" }
```

### radial-spread
中心から放射状に広がる図。
```json
{ "center": { "label": "コア" }, "items": [{ "label": "要素1" }] }
```

### convergence
複数要素が 1 つに収束する図。
```json
{ "items": [{ "label": "入力1" }], "result": { "label": "統合結果" } }
```

### three-way-relation
3 者間の関係図。
```json
{ "items": [{ "label": "A" }, { "label": "B" }, { "label": "C" }] }
```

### containment
入れ子構造の図。
```json
{ "outer": { "label": "全体" }, "inner": { "label": "コア" }, "items": [...] }
```

### business-concept
ビジネスコンセプトの図解。
```json
{ "concept": "ビジョン", "elements": [{ "label": "要素1", "description": "..." }] }
```

## コンテンツ・テキスト系

### three-column
3 カラムのテキストレイアウト。
```json
{ "columns": [{ "title": "カラム1", "text": "説明文" }] }
```

### numbered-feature-cards
番号付きの特徴カード（2〜4 枚）。
```json
{ "items": [{ "title": "特徴1", "description": "..." }] }
```

### case-two-col
導入事例（課題と成果の 2 カラム）。
```json
{
  "left": { "title": "課題", "items": ["課題1"] },
  "right": { "title": "成果", "items": ["成果1"] }
}
```

### qa-grid
Q&A グリッド。
```json
{ "items": [{ "question": "Q1", "answer": "A1" }] }
```

### quote
お客様の声（引用スタイル）。
```json
{ "quote": "引用テキスト", "author": "氏名", "role": "役職", "company": "会社名" }
```

### before-after-split
左右分割のBefore/After表示。
```json
{
  "before": { "title": "Before", "items": ["旧状態"] },
  "after": { "title": "After", "items": ["新状態"] }
}
```

### chat-dialogue
チャット形式の対話表示。
```json
{ "messages": [{ "speaker": "ユーザー", "text": "質問", "isRight": false }] }
```

### year-list
年度ごとの一覧表示。
```json
{ "items": [{ "year": "2020", "title": "事業開始", "description": "..." }] }
```

### ceo-message
CEO/代表メッセージ。
```json
{ "name": "氏名", "role": "代表取締役", "message": "メッセージ本文", "photo": "ceo.png" }
```

## 人物・チーム系

### member-grid
メンバーグリッド（4〜6 人）。
```json
{ "members": [{ "name": "氏名", "role": "役職", "photo": "member.png" }] }
```

### member-three-col
3 人のメンバー紹介。
```json
{ "members": [{ "name": "氏名", "role": "役職", "description": "紹介文" }] }
```

## ビジュアル系

### logo-wall
ロゴを格子状に並べる。
```json
{ "logos": [{ "path": "client-a.png", "name": "クライアントA" }] }
```

### fullscreen-photo
全面写真 + オーバーレイテキスト。
```json
{ "image": "photo.png", "title": "タイトル", "subtitle": "サブタイトル" }
```

### awards-parallel
受賞・認定の並列表示。
```json
{ "items": [{ "title": "受賞名", "description": "2024年" }] }
```

## マーケティング系

### parallel-items
並列アイテム（サービス/機能の並列比較）。
```json
{ "items": [{ "title": "サービスA", "description": "..." }] }
```

### channel-mapping
チャネルマッピング図。
```json
{ "channels": [{ "name": "Web", "items": ["LP","SEO"] }] }
```

### tam-concentric
TAM/SAM/SOM の同心円図。
```json
{ "tam": { "label": "TAM", "value": "100億" }, "sam": {...}, "som": {...} }
```

### tam-parallel
TAM/SAM/SOM の横並び表示。
```json
{ "items": [{ "label": "TAM", "value": "100億", "description": "..." }] }
```

## 地図・ロケーション系

### location-map
拠点マップ表示。
```json
{ "locations": [{ "name": "東京本社", "address": "..." }], "mapImage": "map.png" }
```

## 問題提起系

### user-pain-points
ユーザーの課題・ペインポイント。
```json
{ "items": [{ "pain": "課題内容", "impact": "影響度" }] }
```
