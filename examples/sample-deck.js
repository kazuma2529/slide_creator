/**
 * sample-deck.js — 代表的なレイアウトを含むサンプルデッキ
 *
 * 実行: node examples/sample-deck.js
 * 出力: output/sample-deck.pptx
 */

const path = require("path");
const fs = require("fs");
const { renderDeck } = require("../lib/render-engine");
const {
  validateDeck,
  printValidationResults,
} = require("../lib/validate-slide");

const deckDef = {
  author: "My Company",
  slides: [
    // ── 表紙 ──
    {
      type: "cover",
      title: "事業計画書 2026",
      subtitle: "株式会社サンプル — 第3期事業計画",
      catchphrase: "テクノロジーで未来を創る",
      version: "v1.0 — 2026年3月",
    },

    // ── セクション区切り ──
    {
      type: "section",
      title: "エグゼクティブサマリー",
      subtitle: "事業の現状と今後の方向性",
    },

    // ── KPI 3カラム ──
    {
      type: "content",
      title: "主要KPI",
      sectionName: "エグゼクティブサマリー",
      layout: "kpi-three-col",
      content: {
        items: [
          { value: "79万人", label: "MAU（月間アクティブユーザー）" },
          { value: "3.2倍", label: "前年比成長率" },
          { value: "42%", label: "市場シェア" },
        ],
      },
    },

    // ── ステップフロー ──
    {
      type: "content",
      title: "導入までの流れ",
      sectionName: "サービス概要",
      layout: "step-flow",
      content: {
        steps: [
          { title: "お問い合わせ", description: "Webフォームまたはお電話にてご連絡ください" },
          { title: "ヒアリング", description: "課題と要件を詳しくお伺いします" },
          { title: "ご提案", description: "最適なプランをご提案いたします" },
          { title: "導入・運用", description: "専任チームがサポートいたします" },
        ],
      },
    },

    // ── 比較テーブル ──
    {
      type: "content",
      title: "導入前後の比較",
      sectionName: "導入効果",
      layout: "comparison-table",
      content: {
        beforeTitle: "導入前",
        afterTitle: "導入後",
        rows: [
          { key: "処理時間", before: "平均3時間", after: "平均15分" },
          { key: "エラー率", before: "12%", after: "0.5%" },
          { key: "顧客満足度", before: "65点", after: "92点" },
          { key: "月間コスト", before: "¥800,000", after: "¥200,000" },
        ],
      },
    },

    // ── 引用（お客様の声）──
    {
      type: "content",
      title: "お客様の声",
      sectionName: "導入事例",
      layout: "quote",
      content: {
        quote: "導入後わずか3ヶ月で業務効率が劇的に改善しました。特にレポート作成の自動化は、チーム全体の生産性向上に大きく貢献しています。",
        author: "山田 太郎",
        role: "取締役 CTO",
        company: "株式会社テクノソリューション",
      },
    },

    // ── タイムライン ──
    {
      type: "content",
      title: "ロードマップ",
      sectionName: "今後の展望",
      layout: "timeline",
      content: {
        events: [
          { date: "2026 Q1", title: "β版リリース", description: "限定パートナーへの提供開始" },
          { date: "2026 Q2", title: "正式リリース", description: "一般提供開始" },
          { date: "2026 Q3", title: "機能拡張", description: "AI分析機能の追加" },
          { date: "2026 Q4", title: "海外展開", description: "東南アジア市場への参入" },
        ],
      },
    },

    // ── ファネル ──
    {
      type: "content",
      title: "マーケティングファネル",
      sectionName: "マーケティング戦略",
      layout: "funnel",
      content: {
        stages: [
          { label: "認知", value: "100,000人" },
          { label: "興味", value: "30,000人" },
          { label: "検討", value: "8,000人" },
          { label: "購入", value: "2,000人" },
        ],
      },
    },

    // ── 3カラム ──
    {
      type: "content",
      title: "サービスの3つの強み",
      sectionName: "サービス概要",
      layout: "three-column",
      content: {
        columns: [
          { title: "スピード", text: "導入から運用開始まで最短2週間。クラウドベースだから環境構築も不要。" },
          { title: "カスタマイズ", text: "業界・業種に合わせた柔軟なカスタマイズ。APIで既存システムとも連携可能。" },
          { title: "サポート", text: "専任カスタマーサクセスが伴走。24時間のテクニカルサポートも完備。" },
        ],
      },
    },

    // ── 最終ページ ──
    {
      type: "ending",
      title: "Thank You",
      subtitle: "ご質問・お問い合わせはお気軽にどうぞ",
      email: "info@example.com",
      url: "https://example.com",
    },
  ],
};

async function main() {
  console.log("🔍 品質チェック中...");
  const results = validateDeck(deckDef);
  printValidationResults(results);

  const hasErrors = results.some((r) => r.level === "error");
  if (hasErrors) {
    console.error("❌ エラーがあるため生成を中止します");
    process.exit(1);
  }

  console.log("\n📊 スライド生成中...");
  const pres = renderDeck(deckDef);

  const outputDir = path.resolve(__dirname, "..", "output");
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const outputPath = path.join(outputDir, "sample-deck.pptx");
  await pres.writeFile({ fileName: outputPath });
  console.log(`✅ 生成完了: ${outputPath}`);
}

main().catch((err) => {
  console.error("❌ エラー:", err);
  process.exit(1);
});
