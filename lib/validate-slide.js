/**
 * validate-slide.js — 生成済みスライドの品質チェック
 *
 * deckDef (JSON) を検証し、warnings / errors を返す。
 * render 前のプリフライトチェックとして使用する。
 */

const { COLORS, FONTS, LAYOUT } = require("./shared");

const SLIDE_W = LAYOUT.slideW;
const SLIDE_H = LAYOUT.slideH;
const MIN_MARGIN = 0.15;
const MIN_CONTRAST_RATIO = 3.0;

// ============================================================
// メインAPI
// ============================================================

function validateDeck(deckDef) {
  const results = [];

  if (!deckDef || !Array.isArray(deckDef.slides)) {
    return [{ level: "error", slide: 0, message: "deckDef.slides が配列ではありません" }];
  }

  const layoutUsage = {};
  const contentLayouts = [];

  deckDef.slides.forEach((slideDef, idx) => {
    results.push(...validateSlide(slideDef, idx));

    if (slideDef && slideDef.type === "content" && slideDef.layout) {
      layoutUsage[slideDef.layout] =
        (layoutUsage[slideDef.layout] || 0) + 1;
      contentLayouts.push({ index: idx + 1, layout: slideDef.layout });
    }
  });

  // レイアウトの偏りチェック（同じ layout ばかりになっていないか）
  if (contentLayouts.length >= 4) {
    const total = contentLayouts.length;
    for (const [layout, count] of Object.entries(layoutUsage)) {
      const ratio = count / total;
      if (ratio >= 0.75) {
        results.push({
          level: "info",
          slide: contentLayouts[0].index,
          message: `layout "${layout}" が content スライドの ${count}/${total} 枚で使われています。デザインのバリエーションを検討してください。`,
        });
      }
    }

    // 同一 layout が長く連続している場合のヒント
    let currentLayout = null;
    let streakStartSlide = null;
    let streakLength = 0;

    const flushStreak = () => {
      if (currentLayout && streakLength >= 4 && streakStartSlide != null) {
        results.push({
          level: "info",
          slide: streakStartSlide,
          message: `layout "${currentLayout}" の content スライドが ${streakLength} 枚以上連続しています。要所で別レイアウトを挟むと見やすくなります。`,
        });
      }
    };

    contentLayouts.forEach(({ index, layout }) => {
      if (layout === currentLayout) {
        streakLength += 1;
      } else {
        flushStreak();
        currentLayout = layout;
        streakStartSlide = index;
        streakLength = 1;
      }
    });
    flushStreak();
  }

  return results;
}

function validateSlide(slideDef, slideIndex) {
  const warnings = [];
  const si = slideIndex + 1;

  if (!slideDef.type) {
    warnings.push({
      level: "error",
      slide: si,
      message: "type が未指定です（cover / section / content / ending のいずれかを指定）",
    });
  }

  if (slideDef.type === "content") {
    if (!slideDef.title) {
      warnings.push({
        level: "warn",
        slide: si,
        message: "content スライドに title がありません",
      });
    }

    if (slideDef.layout && slideDef.content) {
      warnings.push(...validateContentLayout(slideDef, si));
    }
  }

  if (slideDef.type === "cover" && !slideDef.title) {
    warnings.push({
      level: "warn",
      slide: si,
      message: "表紙に title がありません",
    });
  }

  return warnings;
}

// ============================================================
// コンテンツレイアウト検証
// ============================================================

function validateContentLayout(slideDef, si) {
  const warnings = [];
  const content = slideDef.content || {};
  const layout = slideDef.layout;

  if (layout === "kpi-three-col" || layout === "doughnut-three-col") {
    const items = content.items || [];
    if (items.length === 0) {
      warnings.push({ level: "warn", slide: si, message: `${layout}: items が空です` });
    }
    if (items.length > 3) {
      warnings.push({
        level: "warn",
        slide: si,
        message: `${layout}: items が3つを超えています（${items.length}個）。最初の3つのみ表示されます`,
      });
    }
  }

  if (layout === "three-column") {
    const columns = content.columns || [];
    if (columns.length === 0) {
      warnings.push({
        level: "warn",
        slide: si,
        message: "three-column: columns が空です",
      });
    } else {
      const hasText = columns.some(
        (col) =>
          (col && (col.heading || col.title || col.body || col.text)) || false,
      );
      if (!hasText) {
        warnings.push({
          level: "warn",
          slide: si,
          message:
            "three-column: columns はありますが、heading/title や body/text がすべて空です（プロパティ名のミスの可能性）",
        });
      }
    }
  }

  if (layout === "qa-grid") {
    const items = content.items || [];
    if (items.length === 0) {
      warnings.push({
        level: "warn",
        slide: si,
        message: "qa-grid: items が空です",
      });
    } else {
      const hasQA = items.some(
        (it) =>
          (it && (it.q || it.question) && (it.a || it.answer)) || false,
      );
      if (!hasQA) {
        warnings.push({
          level: "warn",
          slide: si,
          message:
            "qa-grid: items はありますが、q/answer または question/answer が設定されていません（プロパティ名のミスの可能性）",
        });
      }
    }
  }

  if (layout === "two-col-text-chart" || layout === "two-col-text-image") {
    if (!content.left && !content.right) {
      warnings.push({
        level: "warn",
        slide: si,
        message: `${layout}: left / right の両方が未指定です`,
      });
    }
  }

  if (layout === "comparison-table") {
    const rows = content.rows || [];
    if (rows.length === 0) {
      warnings.push({ level: "warn", slide: si, message: "comparison-table: rows が空です" });
    }
  }

  if (layout === "step-flow") {
    const steps = content.steps || content.items || [];
    if (steps.length === 0) {
      warnings.push({ level: "warn", slide: si, message: "step-flow: steps が空です" });
    }
  }

  if (content.left && content.left.text) {
    warnings.push(...checkTextOverflow(content.left.text, si, "left.text"));
  }
  if (content.right && content.right.text) {
    warnings.push(...checkTextOverflow(content.right.text, si, "right.text"));
  }

  return warnings;
}

// ============================================================
// テキストオーバーフロー推定
// ============================================================

const MAX_CHARS_PER_LINE = 45;
const MAX_LINES_PER_AREA = 12;

function checkTextOverflow(text, slideNum, fieldName) {
  const warnings = [];
  if (!text || typeof text !== "string") return warnings;

  const lines = text.split("\n");
  let estimatedLines = 0;
  for (const line of lines) {
    estimatedLines += Math.max(1, Math.ceil(line.length / MAX_CHARS_PER_LINE));
  }

  if (estimatedLines > MAX_LINES_PER_AREA) {
    warnings.push({
      level: "warn",
      slide: slideNum,
      message: `${fieldName}: テキストが長すぎる可能性があります（推定${estimatedLines}行 > ${MAX_LINES_PER_AREA}行）`,
    });
  }

  return warnings;
}

// ============================================================
// バウンディングボックス検証
// ============================================================

function checkBounds(elements, slideNum) {
  const warnings = [];

  for (const el of elements) {
    if (el.x + el.w > SLIDE_W + 0.05) {
      warnings.push({
        level: "warn",
        slide: slideNum,
        message: `要素"${el.name || "?"}"が右端からはみ出しています（x+w=${(el.x + el.w).toFixed(2)}" > ${SLIDE_W}"）`,
      });
    }
    if (el.y + el.h > SLIDE_H + 0.05) {
      warnings.push({
        level: "warn",
        slide: slideNum,
        message: `要素"${el.name || "?"}"が下端からはみ出しています（y+h=${(el.y + el.h).toFixed(2)}" > ${SLIDE_H}"）`,
      });
    }
    if (el.x < -0.05 || el.y < -0.05) {
      warnings.push({
        level: "warn",
        slide: slideNum,
        message: `要素"${el.name || "?"}"が負の座標にあります`,
      });
    }
  }

  return warnings;
}

// ============================================================
// 重なり検出
// ============================================================

function checkOverlaps(elements, slideNum) {
  const warnings = [];

  for (let i = 0; i < elements.length; i++) {
    for (let j = i + 1; j < elements.length; j++) {
      const a = elements[i];
      const b = elements[j];
      if (rectsOverlap(a, b)) {
        warnings.push({
          level: "info",
          slide: slideNum,
          message: `要素"${a.name || i}"と"${b.name || j}"が重なっています`,
        });
      }
    }
  }

  return warnings;
}

function rectsOverlap(a, b) {
  return !(
    a.x + a.w <= b.x ||
    b.x + b.w <= a.x ||
    a.y + a.h <= b.y ||
    b.y + b.h <= a.y
  );
}

// ============================================================
// コントラスト比チェック（簡易版）
// ============================================================

function hexToRgb(hex) {
  const h = hex.replace("#", "");
  return {
    r: parseInt(h.substring(0, 2), 16),
    g: parseInt(h.substring(2, 4), 16),
    b: parseInt(h.substring(4, 6), 16),
  };
}

function relativeLuminance(rgb) {
  const [rs, gs, bs] = [rgb.r, rgb.g, rgb.b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function contrastRatio(hex1, hex2) {
  const l1 = relativeLuminance(hexToRgb(hex1));
  const l2 = relativeLuminance(hexToRgb(hex2));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function checkContrast(fgHex, bgHex, slideNum, label) {
  const ratio = contrastRatio(fgHex, bgHex);
  if (ratio < MIN_CONTRAST_RATIO) {
    return [
      {
        level: "warn",
        slide: slideNum,
        message: `${label}: コントラスト比が低い（${ratio.toFixed(1)}:1 < ${MIN_CONTRAST_RATIO}:1）`,
      },
    ];
  }
  return [];
}

// ============================================================
// サマリー出力
// ============================================================

function printValidationResults(results) {
  if (results.length === 0) {
    console.log("✅ 品質チェック OK — 問題は見つかりませんでした");
    return;
  }

  const errors = results.filter((r) => r.level === "error");
  const warns = results.filter((r) => r.level === "warn");
  const infos = results.filter((r) => r.level === "info");

  if (errors.length > 0) {
    console.log(`\n❌ エラー (${errors.length}件):`);
    errors.forEach((r) => console.log(`  スライド${r.slide}: ${r.message}`));
  }
  if (warns.length > 0) {
    console.log(`\n⚠️  警告 (${warns.length}件):`);
    warns.forEach((r) => console.log(`  スライド${r.slide}: ${r.message}`));
  }
  if (infos.length > 0) {
    console.log(`\nℹ️  情報 (${infos.length}件):`);
    infos.forEach((r) => console.log(`  スライド${r.slide}: ${r.message}`));
  }
}

// ============================================================
// エクスポート
// ============================================================

module.exports = {
  validateDeck,
  validateSlide,
  checkBounds,
  checkOverlaps,
  checkContrast,
  contrastRatio,
  printValidationResults,
};
