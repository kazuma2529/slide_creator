## Slide Creator の使い方（やさしい説明）

このフォルダには、「会社のロゴや色を使ったスライド」を自動で作るための道具が入っています。  
むずかしいコードは、もう中に全部入っているので、基本の流れだけ覚えればOKです。

---

### 1. まず最初にやること（1回だけでOK）

1. **Node.js を入れておく**  
   - すでに `npm install` が通っていればOKです（もう入っている状態）。

2. **Google Drive の準備をする（やったら次から不要）**  
   - Google Cloud Console でプロジェクトを作成  
   - Google Drive API を有効にする  
   - OAuth クライアントを作って `credentials.json` をこのフォルダに入れる  
   - ターミナルでこのフォルダに移動して、次を1回だけ実行します。

     ```bash
     node utils/auth-drive.js
     ```

   - ブラウザが開くので、自分のGoogleアカウントで「許可」します  
   - これで、このパソコンからはいつでも Google Drive にアップできるようになります

3. **スライド保存用フォルダを Google Drive に作る**  
   - Drive 上でフォルダ（例：`Slide Creator Output`）を作成  
   - そのフォルダの URL の最後にある「長い文字列」がフォルダIDです  
   - `utils/upload-to-drive.js` の中の `DEFAULT_FOLDER_ID` に、そのIDを書きます

---

### 2. 自社のロゴと色をセットする

1. **ロゴ画像を入れる**  
   - `assets` フォルダを開きます  
   - ここに次の2ファイルを入れてください
     - `logo-white.png` … 暗い背景のときに使う白いロゴ
     - `logo-dark.png` … 明るい背景のときに使う濃い色のロゴ

2. **背景画像を入れる（なくても動くけど、おすすめ）**  
   - 同じく `assets` に次の3つの画像を置きます
     - `bg-gradient-cover.png` … 表紙の背景
     - `bg-gradient-section.png` … セクション区切りの背景
     - `bg-gradient-ending.png` … 最終ページの背景
   - どれもサイズは 16:9（2540x1429px くらい）、PNG形式がおすすめです

3. **会社の色を設定する**  
   - `lib/shared.js` を開きます  
   - ファイルの上の方に、`COLORS` というまとまりがあります
   - `brandSkyBlue` や `brandAccent` などの色コードを、自社のブランドカラーに変えます  
     （例：`\"1A73E8\"` など、# をつけない 6桁の16進数）

4. **フォントを設定する（必要なら）**  
   - 同じく `lib/shared.js` の `FONTS` を確認します  
   - 基本は `Noto Sans JP` のままでOKです（Googleスライドで崩れにくい）  
   - どうしても別フォントを使いたい場合は、「Google Fonts にある日本語フォント」だけにしてください

---

### 3. サンプルで動きを確かめる

1. ターミナル（または PowerShell）を開きます  
2. このフォルダへ移動します

   ```bash
   cd C:\development\slide_creator
   ```

3. サンプルデッキを作ります

   ```bash
   node examples/sample-deck.js
   ```

4. `output` フォルダの中に `sample-deck.pptx` ができます  
   - PowerPoint で開いてもOK  
   - もしくは、次の手順で Google スライドとして開きます

---

### 4. Google Drive にアップして Googleスライドで開く

1. さきほどと同じフォルダで、次を実行します

   ```bash
   node utils/upload-to-drive.js output/sample-deck.pptx
   ```

2. うまくいくと、ターミナルに **URL** が表示されます  
   例）`https://docs.google.com/presentation/d/...../edit`

3. その URL をブラウザで開くと、Googleスライドとして表示されます  
   - 中身をそのまま編集できます  
   - 同じ名前でまたアップすると、同じURLのまま上書きされます

---

### 5. 自分の資料（会社概要など）を作るときの流れ

1. まずは「どんなスライドにしたいか」をメモやドキュメントで整理します  
   例）表紙 → 会社概要 → 強み3つ → 導入実績 → 最後にお問い合わせ

2. Cursor / Claude Code に、こう頼みます  
   - 「この会社概要の文章から、slide-creator を使ってスライドを作って」  
   - 「kpi-three-col や comparison-table なども使って」とレイアウト名を指定してもOK

3. AI が `deckDef` という JSON を組み立て、`renderDeck` で PPTX を作ります  
   - できたら `validate-slide.js` でチェック  
   - 気になるところを直して、また生成する…というサイクルで品質を上げていきます

4. 最後に `upload-to-drive.js` で Google Drive にアップし、Googleスライドとして共有します

---

### 6. 困ったときは

- 色やフォントが崩れる → `references/google-slides-compatibility.md` を見る  
- どのレイアウトを使えばいいか迷う → `references/layout-templates.md` を見る  
- まずはサンプル（`examples/sample-deck.js`）を少しずつ真似していくと分かりやすいです

