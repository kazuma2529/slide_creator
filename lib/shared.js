/**
 * shared.js — ブランドルール・レイアウト定数・スライドヘルパー
 *
 * ★ 自社カスタマイズはこのファイルの COLORS / FONTS を変更してください。
 */

const path = require("path");
const fs = require("fs");
const pptxgen = require("pptxgenjs");

// ============================================================
// ブランドカラー（★ 自社カラーに差し替えてください）
// ============================================================

const COLORS = {
  // ダーク×未来感のブランドカラー
  brandSkyBlue: "00E5FF", // ネオンシアン
  brandBlue: "0A192F", // ダークネイビー
  brandPurple: "7C4DFF", // エレクトリックパープル
  brandAccent: "00ACC1", // ブルーグリーンアクセント

  textDark: "263238",
  textBlack: "212121",
  textBlue: "00B0FF",
  textMuted: "78909C",

  white: "FFFFFF",
  offWhite: "F5F7FA",
  lightBlue: "E0F7FA",
  lightGray: "ECEFF1",

  headerDark: "050816", // ほぼ黒に近い深いネイビー
  tableLabelGray: "CFD8DC",
  divider: "CFD8DC",
  greenAccent: "43A047",
};

// ============================================================
// フォント（★ Google Fonts 対応フォントを使ってください）
// ============================================================

const FONTS = {
  heading: "Noto Sans JP",
  body: "Noto Sans JP",
  accent: "Noto Sans JP",
  caption: "Noto Sans JP",
};

// ============================================================
// レイアウト定数（16:9 = 10" x 5.625"）
// ============================================================

const SLIDE_W = 10.0;
const SLIDE_H = 5.625;

const LAYOUT = {
  slideW: SLIDE_W,
  slideH: SLIDE_H,
  margin: 0.3,
  contentStartY: 1.1,
  footerY: 5.15,
  threeCol: {
    colWidth: 2.93,
    gap: 0.3,
    colX(i) {
      const startX = 0.3;
      return startX + i * (this.colWidth + this.gap);
    },
  },
};

// ============================================================
// グラフ用カラーシーケンス
// ============================================================

const CHART_COLORS = {
  sequence: [
    COLORS.brandSkyBlue,
    COLORS.brandBlue,
    COLORS.brandPurple,
    COLORS.brandAccent,
    "26A69A",
    "EF5350",
    "FFA726",
    "AB47BC",
    "5C6BC0",
    "66BB6A",
  ],
};

// ============================================================
// ページカウンター
// ============================================================

class PageCounter {
  constructor() {
    this._count = 0;
  }
  next() {
    this._count += 1;
    return this._count;
  }
  current() {
    return this._count;
  }
}

// ============================================================
// アセットパスヘルパー
// ============================================================

const ASSETS_DIR = path.resolve(__dirname, "..", "assets");

function assetPath(filename) {
  return path.join(ASSETS_DIR, filename);
}

function assetPathIfExists(filename) {
  const p = path.join(ASSETS_DIR, filename);
  return fs.existsSync(p) ? p : null;
}

// ============================================================
// テーブルセルヘルパー（hCell / lCell / dCell）
// ============================================================

function hCell(text, opts = {}) {
  return {
    text: text || "",
    options: {
      fill: { color: COLORS.headerDark },
      color: COLORS.white,
      fontSize: 10,
      fontFace: FONTS.heading,
      bold: true,
      align: "center",
      valign: "middle",
      border: { type: "solid", color: COLORS.divider, pt: 0.5 },
      ...opts,
    },
  };
}

function lCell(text, opts = {}) {
  return {
    text: text || "",
    options: {
      fill: { color: COLORS.tableLabelGray },
      color: COLORS.textDark,
      fontSize: 10,
      fontFace: FONTS.body,
      bold: true,
      align: "left",
      valign: "middle",
      border: { type: "solid", color: COLORS.divider, pt: 0.5 },
      ...opts,
    },
  };
}

function dCell(text, opts = {}) {
  return {
    text: text || "",
    options: {
      color: COLORS.textBlack,
      fontSize: 10,
      fontFace: FONTS.body,
      align: "center",
      valign: "middle",
      border: { type: "solid", color: COLORS.divider, pt: 0.5 },
      ...opts,
    },
  };
}

// ============================================================
// グラフ設定ヘルパー
// ============================================================

function defaultBarConfig(overrides = {}) {
  return {
    x: 0.5,
    y: 1.2,
    w: 9.0,
    h: 3.8,
    showValue: true,
    valueFontSize: 9,
    catAxisLabelColor: COLORS.textBlack,
    catAxisLabelFontSize: 10,
    valAxisLabelColor: COLORS.textMuted,
    valAxisLabelFontSize: 9,
    valGridLine: { color: COLORS.divider, width: 0.5 },
    chartColors: CHART_COLORS.sequence,
    showLegend: true,
    legendPos: "b",
    legendFontSize: 9,
    legendColor: COLORS.textBlack,
    ...overrides,
  };
}

function defaultDoughnutConfig(overrides = {}) {
  return {
    x: 0.5,
    y: 1.2,
    w: 9.0,
    h: 3.8,
    showValue: false,
    showPercent: true,
    showLegend: true,
    legendPos: "b",
    legendFontSize: 9,
    legendColor: COLORS.textBlack,
    chartColors: CHART_COLORS.sequence,
    dataLabelColor: COLORS.textBlack,
    dataLabelFontSize: 10,
    ...overrides,
  };
}

// ============================================================
// カード描画ヘルパー
// ============================================================

function topBorderCard(slide, pres, opts = {}) {
  const { x, y, w, h, borderColor = COLORS.brandAccent } = opts;

  slide.addShape(pres.shapes.RECTANGLE, {
    x,
    y,
    w,
    h,
    fill: { color: COLORS.offWhite },
    line: { color: COLORS.divider, width: 0.5 },
    rectRadius: 0.05,
  });

  slide.addShape(pres.shapes.RECTANGLE, {
    x,
    y,
    w,
    h: 0.06,
    fill: { color: borderColor },
    rectRadius: 0.02,
  });
}

// ============================================================
// スライド基本生成関数
// ============================================================

function addCoverSlide(pres, def = {}) {
  const slide = pres.addSlide();

  const bgPath = assetPathIfExists("bg-gradient-cover.png");
  if (bgPath) {
    slide.background = { path: bgPath };
  } else {
    slide.background = { color: COLORS.headerDark };
  }

  const logoPath = assetPathIfExists("logo-white.png");
  if (logoPath) {
    slide.addImage({
      path: logoPath,
      x: 0.4,
      y: 0.3,
      w: 1.6,
      h: 0.45,
    });
  }

  if (def.catchphrase) {
    slide.addText(def.catchphrase, {
      x: 0.4,
      y: 1.5,
      w: 7.0,
      h: 0.5,
      fontSize: 14,
      fontFace: FONTS.body,
      color: COLORS.brandSkyBlue,
    });
  }

  if (def.title) {
    slide.addText(def.title, {
      x: 0.4,
      y: 2.0,
      w: 8.0,
      h: 1.2,
      fontSize: 32,
      fontFace: FONTS.heading,
      color: COLORS.white,
      bold: true,
      lineSpacingMultiple: 1.2,
    });
  }

  if (def.subtitle) {
    slide.addText(def.subtitle, {
      x: 0.4,
      y: 3.4,
      w: 8.0,
      h: 0.5,
      fontSize: 14,
      fontFace: FONTS.body,
      color: "B0BEC5",
    });
  }

  if (def.version) {
    slide.addText(def.version, {
      x: 0.4,
      y: 4.8,
      w: 3.0,
      h: 0.3,
      fontSize: 10,
      fontFace: FONTS.caption,
      color: COLORS.textMuted,
    });
  }

  return slide;
}

function addSectionSlide(pres, title, opts = {}) {
  const slide = pres.addSlide();

  const bgPath = assetPathIfExists("bg-gradient-section.png");
  if (bgPath) {
    slide.background = { path: bgPath };
  } else {
    slide.background = { color: COLORS.headerDark };
  }

  const logoPath = assetPathIfExists("logo-white.png");
  if (logoPath) {
    slide.addImage({
      path: logoPath,
      x: 0.4,
      y: 0.3,
      w: 1.2,
      h: 0.34,
    });
  }

  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0.4,
    y: 2.4,
    w: 1.2,
    h: 0.06,
    fill: { color: COLORS.brandSkyBlue },
  });

  slide.addText(title || "", {
    x: 0.4,
    y: 2.6,
    w: 9.0,
    h: 1.0,
    fontSize: 28,
    fontFace: FONTS.heading,
    color: COLORS.white,
    bold: true,
  });

  if (opts.subtitle) {
    slide.addText(opts.subtitle, {
      x: 0.4,
      y: 3.6,
      w: 9.0,
      h: 0.5,
      fontSize: 14,
      fontFace: FONTS.body,
      color: "B0BEC5",
    });
  }

  return slide;
}

function addContentSlide(pres, sectionName, pageNum, opts = {}) {
  const slide = pres.addSlide();
  slide.background = { color: COLORS.white };

  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0,
    y: 0,
    w: SLIDE_W,
    h: 0.38,
    fill: { color: COLORS.headerDark },
  });

  if (sectionName) {
    slide.addText(sectionName, {
      x: 0.3,
      y: 0.02,
      w: 5.0,
      h: 0.34,
      fontSize: 9,
      fontFace: FONTS.caption,
      color: COLORS.white,
      valign: "middle",
    });
  }

  const logoPath = assetPathIfExists("logo-dark.png");
  if (logoPath) {
    slide.addImage({
      path: logoPath,
      x: 8.6,
      y: 0.05,
      w: 1.2,
      h: 0.28,
    });
  }

  slide.addText(`${pageNum}`, {
    x: 9.2,
    y: SLIDE_H - 0.35,
    w: 0.6,
    h: 0.3,
    fontSize: 8,
    fontFace: FONTS.caption,
    color: COLORS.textMuted,
    align: "right",
    valign: "bottom",
  });

  return slide;
}

function addEndingSlide(pres, def = {}) {
  const slide = pres.addSlide();

  const bgPath = assetPathIfExists("bg-gradient-ending.png");
  if (bgPath) {
    slide.background = { path: bgPath };
  } else {
    slide.background = { color: COLORS.headerDark };
  }

  const logoPath = assetPathIfExists("logo-white.png");
  if (logoPath) {
    slide.addImage({
      path: logoPath,
      x: 3.5,
      y: 1.0,
      w: 3.0,
      h: 0.85,
    });
  }

  slide.addText(def.title || "Thank You", {
    x: 1.0,
    y: 2.2,
    w: 8.0,
    h: 0.8,
    fontSize: 28,
    fontFace: FONTS.heading,
    color: COLORS.white,
    bold: true,
    align: "center",
  });

  if (def.subtitle || def.contact) {
    slide.addText(def.subtitle || def.contact || "", {
      x: 1.0,
      y: 3.2,
      w: 8.0,
      h: 0.5,
      fontSize: 14,
      fontFace: FONTS.body,
      color: "B0BEC5",
      align: "center",
    });
  }

  if (def.email) {
    slide.addText(def.email, {
      x: 1.0,
      y: 3.8,
      w: 8.0,
      h: 0.4,
      fontSize: 12,
      fontFace: FONTS.caption,
      color: COLORS.brandSkyBlue,
      align: "center",
    });
  }

  if (def.url) {
    slide.addText(def.url, {
      x: 1.0,
      y: 4.2,
      w: 8.0,
      h: 0.4,
      fontSize: 12,
      fontFace: FONTS.caption,
      color: COLORS.brandSkyBlue,
      align: "center",
    });
  }

  return slide;
}

// ============================================================
// エクスポート
// ============================================================

module.exports = {
  COLORS,
  FONTS,
  LAYOUT,
  CHART_COLORS,
  PageCounter,
  assetPath,
  assetPathIfExists,
  addContentSlide,
  addSectionSlide,
  addCoverSlide,
  addEndingSlide,
  hCell,
  lCell,
  dCell,
  defaultBarConfig,
  defaultDoughnutConfig,
  topBorderCard,
};
