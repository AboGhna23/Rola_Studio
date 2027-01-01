import {
  applyKashidaToWord,
  buildFontFeatureSettings,
  resolveWordColor,
  HEMISTICH_SEP_TOKEN_REGEX
} from "./kashida.js";
import {
  applyContextFontWithFeatures,
  measureStyledWordWidth,
  drawWordWithFootnoteSuperscript
} from "./fontLoader.js";
import { layoutAndJustifyParagraph } from "./paragraphLayout.js";
import {
  drawTopImageArea,
  drawRoundedRectPath,
  drawTopSquareDiamondOrnament,
  drawBottomBowtieOrnament,
  drawThreeDiamondsOrnament,
  drawTintedMask,
  drawCenteredBrandLockup,
  getParchmentPattern
} from "./canvasUtils.js";

/**
 * ١. رسم السطح الخلفي الموحّد (لوحة مفردة أو بطاقتان متداخلتان أو غلاف ممتد) + تعتيق الورق + الإطار الداخلي
 */
export function drawUniversalSurface(ctx, state, loadedImages, scaleFactor, W, H) {
  const mode = state.surfaceLayoutMode || "single";
  let metrics = {
    mode: "single",
    cardX: 0,
    cardW: W,
    topCardY: 0,
    topCardH: H,
    bottomCardY: 0,
    bottomCardH: H,
    bottomCardBottom: H - 90
  };

  if (mode === "two-cards" || mode === "full-bleed") {
    ctx.fillStyle = state.bgColor;
    ctx.fillRect(0, 0, W, H);

    const cardX = 60;
    const cardW = 960;
    const topCardY = H >= 1750 ? 240 : Math.round(H * 0.135);
    const minBottomSpace = Math.round(H * 0.28);
    const topCardH = Math.min(Number(state.topCardHeight) || 585, H - topCardY - minBottomSpace);
    const radius = Number(state.cardRadius) ?? 64;
    const isFullBleed = mode === "full-bleed";
    const overlap = Math.min(120, Math.round(topCardH * 0.22));
    const bottomCardY = isFullBleed ? topCardY + topCardH + 10 : topCardY + topCardH - overlap;
    const bottomMargin = H >= 1750 ? 135 : Math.round(H * 0.075);
    const bottomCardBottom = H - bottomMargin;
    const bottomCardH = Math.max(160, bottomCardBottom - bottomCardY);

    if (isFullBleed) {
      const areaH = bottomCardY + radius + 40;
      drawTopImageArea(
        ctx,
        state,
        loadedImages,
        scaleFactor,
        () => {
          ctx.beginPath();
          ctx.rect(0, 0, W, areaH);
        },
        0,
        0,
        W,
        areaH
      );

      ctx.save();
      const shadowAlphaB = (Number(state.shadowStrength) / 100) * 0.5;
      ctx.shadowColor = `rgba(0, 0, 0, ${shadowAlphaB.toFixed(2)})`;
      ctx.shadowBlur = 40 * scaleFactor;
      ctx.shadowOffsetY = -10 * scaleFactor;
      ctx.fillStyle = state.bottomCardColor;
      drawRoundedRectPath(ctx, cardX, bottomCardY, cardW, bottomCardH, radius, radius, radius, radius);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.save();
      ctx.fillStyle = state.bottomCardColor;
      drawRoundedRectPath(ctx, cardX, bottomCardY, cardW, bottomCardH, radius, radius, radius, radius);
      ctx.fill();
      ctx.restore();

      ctx.save();
      const shadowAlpha = (Number(state.shadowStrength) / 100) * 0.65;
      ctx.shadowColor = `rgba(0, 0, 0, ${shadowAlpha.toFixed(2)})`;
      ctx.shadowBlur = 42 * scaleFactor;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 22 * scaleFactor;
      ctx.fillStyle = state.topCardColor;
      drawRoundedRectPath(ctx, cardX, topCardY, cardW, topCardH, radius, radius, radius, radius);
      ctx.fill();
      ctx.restore();

      if (loadedImages.topCardBg) {
        drawTopImageArea(
          ctx,
          state,
          loadedImages,
          scaleFactor,
          () => drawRoundedRectPath(ctx, cardX, topCardY, cardW, topCardH, radius, radius, radius, radius),
          cardX,
          topCardY,
          cardW,
          topCardH
        );
      }
    }

    metrics = {
      mode,
      cardX,
      cardW,
      topCardY,
      topCardH,
      bottomCardY,
      bottomCardH,
      bottomCardBottom
    };
  } else {
    drawTopImageArea(
      ctx,
      state,
      loadedImages,
      scaleFactor,
      () => {
        ctx.beginPath();
        ctx.rect(0, 0, W, H);
      },
      0,
      0,
      W,
      H
    );
  }

  // تأثير الورق التراثي المعتّق (متاح لجميع القوالب)
  if (state.paperTextureEnabled && !loadedImages.topCardBg) {
    ctx.save();
    const radGrad = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.18, W * 0.5, H * 0.5, W * 0.88);
    radGrad.addColorStop(0, "rgba(255, 252, 244, 0.22)");
    radGrad.addColorStop(0.7, "rgba(235, 224, 202, 0.09)");
    radGrad.addColorStop(1, "rgba(195, 179, 150, 0.26)");
    ctx.fillStyle = radGrad;
    ctx.fillRect(0, 0, W, H);

    const pat = getParchmentPattern(ctx);
    if (pat) {
      ctx.fillStyle = pat;
      ctx.globalAlpha = 0.52;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  // الإطار الداخلي الناعم حول اللوحة (متاح لجميع القوالب)
  if (state.showInnerFrame) {
    ctx.save();
    ctx.strokeStyle = state.quoteTextColor || "#FFFFFF";
    ctx.globalAlpha = 0.18;
    ctx.lineWidth = 2;
    const fm = 46;
    drawRoundedRectPath(ctx, fm, fm, W - fm * 2, H - fm * 2, 22, 22, 22, 22);
    ctx.stroke();
    ctx.restore();
  }

  return metrics;
}

/**
 * ٢. الترويسة العلوية الزخرفية (نص بخط الثلث/الرقعة أو المخطوطة الأصلية — متاحة في جميع القوالب)
 */
export function drawUniversalTopHeader(ctx, targetCanvas, state, loadedImages, W, baseTopY = 150) {
  const headerMode = state.t8HeaderMode || "none";
  if (headerMode === "none") {
    return { drawn: false, bottomY: 0 };
  }

  const highlightColor = state.t6HighlightColor || state.quoteTextColor || "#9B2226";
  const headerOffsetY = Number(state.t8HeaderOffsetY || 0);

  if (headerMode === "manuscript" && loadedImages.t8HeaderMask) {
    const mImg = loadedImages.t8HeaderMask;
    const hScale = Number(state.t8HeaderSize || 68) / 68;
    const maskW = Math.round(590 * hScale);
    const maskH = Math.round(maskW * (mImg.naturalHeight / mImg.naturalWidth));
    const maskX = Math.round((W - maskW) / 2);
    const maskY = Math.round(baseTopY - 45 + headerOffsetY);

    drawTintedMask(ctx, mImg, maskX, maskY, maskW, maskH, highlightColor);
    return { drawn: true, bottomY: maskY + maskH };
  }

  if (headerMode === "custom-text" && state.t8HeaderText && state.t8HeaderText.trim()) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.direction = "rtl";
    ctx.fillStyle = highlightColor;
    const hSize = Number(state.t8HeaderSize || 68);
    const hFont = state.t8HeaderFont || "A Suls";
    applyContextFontWithFeatures(ctx, targetCanvas, "700", hSize, hFont, '"liga" 1, "calt" 1');

    const titleLines = state.t8HeaderText.trim().split("\n").filter(Boolean);
    const titleLineH = hSize * 1.32;
    const totalTitleH = (titleLines.length - 1) * titleLineH;
    const titleBaseY = baseTopY + headerOffsetY;

    titleLines.forEach((tLine, tIdx) => {
      ctx.fillText(tLine.trim(), W / 2, titleBaseY + tIdx * titleLineH);
    });
    ctx.restore();
    return { drawn: true, bottomY: titleBaseY + totalTitleH + hSize * 0.4 };
  }

  return { drawn: false, bottomY: 0 };
}

/**
 * ٣. رسم الشاعر والخط الجانبي الاختياري (متاح في جميع القوالب)
 */
export function drawUniversalPoetAttribution(
  ctx,
  targetCanvas,
  state,
  y,
  alignMode,
  centerX,
  blockWidth
) {
  if (!state.poet || !state.poet.trim()) return 0;

  const poetText = state.poet.trim();
  const poetSize = Number(state.poetSize) || 36;
  const poetFeat = buildFontFeatureSettings(true, 0, false, false);
  const lineLen = Number(state.poetLineLength) || 0;

  ctx.save();
  ctx.direction = "rtl";
  ctx.fillStyle = state.quoteTextColor;
  applyContextFontWithFeatures(ctx, targetCanvas, "400", poetSize, state.quoteFont, poetFeat);

  if (alignMode === "center" && lineLen <= 0) {
    ctx.textAlign = "center";
    ctx.globalAlpha = 0.86;
    ctx.fillText(poetText, centerX, y);
  } else {
    const rightX = centerX + blockWidth / 2;
    ctx.textAlign = "right";
    ctx.fillText(poetText, rightX, y);

    if (lineLen > 0) {
      const poetTextW = ctx.measureText(poetText).width;
      const lineEndX = rightX - poetTextW - 22;
      const maxAllowedLen = Math.max(0, lineEndX - (centerX - blockWidth / 2));
      const actualLen = Math.min(lineLen, Math.max(40, maxAllowedLen));
      const lineStartX = lineEndX - actualLen;

      ctx.strokeStyle = state.quoteTextColor;
      ctx.globalAlpha = 0.82;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(lineEndX, y - poetSize * 0.22);
      ctx.lineTo(lineStartX, y - poetSize * 0.22);
      ctx.stroke();
    }
  }
  ctx.restore();
  return poetSize * 1.1;
}

/**
 * ٤. رسم قصيدة الشطرين (صدر وعجز) في أي قالب مع الفاصل الأوسط والألوان المستقلة لكل كلمة
 */
export function drawUniversalHemistichPoem(
  ctx,
  targetCanvas,
  state,
  centerX,
  centerY,
  maxAvailableWidth = 980
) {
  const nonEmptyLines = (state.quoteText || "")
    .split("\n")
    .map((l, origLineIdx) => ({ text: l.trim(), origLineIdx }))
    .filter((item) => Boolean(item.text));

  if (nonEmptyLines.length === 0) {
    return { topY: centerY, bottomY: centerY };
  }

  const inlineSepRegex = /\s*(?:\.{2,}|\*|\||\t|—|–)\s*/;
  const hasSep = nonEmptyLines.some((item) => inlineSepRegex.test(item.text));
  const verses = [];

  if (hasSep) {
    nonEmptyLines.forEach(({ text, origLineIdx }) => {
      const rawTokens = text.split(/\s+/).filter(Boolean);
      const sepTokenIdx = rawTokens.findIndex((tok) => HEMISTICH_SEP_TOKEN_REGEX.test(tok));

      if (sepTokenIdx !== -1) {
        const sadrWords = rawTokens.slice(0, sepTokenIdx).map((w, idx) => ({
          raw: w,
          key: `${origLineIdx}_${idx}`
        }));
        const ajuzWords = [];
        for (let i = sepTokenIdx + 1; i < rawTokens.length; i++) {
          if (!HEMISTICH_SEP_TOKEN_REGEX.test(rawTokens[i])) {
            ajuzWords.push({ raw: rawTokens[i], key: `${origLineIdx}_${i}` });
          }
        }
        verses.push({ sadrWords, ajuzWords });
      } else {
        const parts = text.split(inlineSepRegex).filter(Boolean);
        const sadrTokens = (parts[0] || "").split(/\s+/).filter(Boolean);
        const ajuzTokens = (parts.slice(1).join(" ") || "").split(/\s+/).filter(Boolean);
        const sadrWords = sadrTokens.map((w, idx) => ({
          raw: w,
          key: `${origLineIdx}_${idx}`
        }));
        const ajuzWords = ajuzTokens.map((w, idx) => ({
          raw: w,
          key: `${origLineIdx}_${sadrTokens.length + idx}`
        }));
        verses.push({ sadrWords, ajuzWords });
      }
    });
  } else {
    for (let i = 0; i < nonEmptyLines.length; i += 2) {
      const sadrEntry = nonEmptyLines[i];
      const ajuzEntry = nonEmptyLines[i + 1];
      const sadrWords = sadrEntry
        ? sadrEntry.text
            .split(/\s+/)
            .filter(Boolean)
            .map((w, idx) => ({ raw: w, key: `${sadrEntry.origLineIdx}_${idx}` }))
        : [];
      const ajuzWords = ajuzEntry
        ? ajuzEntry.text
            .split(/\s+/)
            .filter(Boolean)
            .map((w, idx) => ({ raw: w, key: `${ajuzEntry.origLineIdx}_${idx}` }))
        : [];
      verses.push({ sadrWords, ajuzWords });
    }
  }

  let colW = Number(state.t8ColWidth || 400);
  let colGap = Number(state.t8ColGap || 140);
  if (colW * 2 + colGap > maxAvailableWidth) {
    const ratio = maxAvailableWidth / (colW * 2 + colGap);
    colW = Math.floor(colW * ratio);
    colGap = Math.floor(colGap * ratio);
  }

  const lineSpacing = Number(state.t8LineSpacing || 78);
  const vSize = Number(state.quoteSize || 46);
  const vFont = state.quoteFont || "Amiri";
  const vWeight = state.quoteWeight || "700";
  const highlightColor = state.t6HighlightColor || "#9B2226";
  const mainInkColor = state.quoteTextColor || "#1E1F24";

  const sadrRightX = centerX + colGap / 2 + colW;
  const sadrLeftX = centerX + colGap / 2;
  const ajuzRightX = centerX - colGap / 2;
  const ajuzLeftX = centerX - colGap / 2 - colW;

  const totalPoemH = Math.max(0, verses.length - 1) * lineSpacing;
  const shiftedCenterY = centerY + Number(state.quoteOffsetY || 0);
  const startY = shiftedCenterY - totalPoemH / 2 + vSize * 0.32;

  const drawHemistich = (wordEntries, leftX, rightX, y, isSadr) => {
    if (!wordEntries || wordEntries.length === 0) return;

    const wordsWithMetrics = wordEntries.map(({ raw, key }) => {
      const wStyle = state.quoteWordStyles[key] || { swash: false, kashida: 0, highlight: false };
      const kRes = applyKashidaToWord(raw, wStyle.kashida || 0);
      const feat = buildFontFeatureSettings(
        Boolean(wStyle.swash),
        kRes.kashidaCount,
        kRes.hasExtendedFatha,
        state.extendedFatha
      );

      applyContextFontWithFeatures(ctx, targetCanvas, vWeight, vSize, vFont, feat);
      const metrics = ctx.measureText(kRes.text);
      return {
        word: kRes.text,
        width: metrics.width,
        fillColor: resolveWordColor(wStyle, mainInkColor, highlightColor),
        feat
      };
    });

    const totalWordsW = wordsWithMetrics.reduce((s, it) => s + it.width, 0);
    const spanW = rightX - leftX;
    let effSize = vSize;

    // تقليص تلقائي ذكي إذا تجاوزت كلمات الشطر عرض العمود المحدد
    if (totalWordsW > spanW * 0.96) {
      effSize = Math.max(24, Math.floor(vSize * ((spanW * 0.94) / totalWordsW)));
      wordsWithMetrics.forEach((item) => {
        applyContextFontWithFeatures(ctx, targetCanvas, vWeight, effSize, vFont, item.feat);
        item.width = ctx.measureText(item.word).width;
      });
    }

    const finalWordsW = wordsWithMetrics.reduce((s, it) => s + it.width, 0);
    let spaceW = effSize * 0.28;

    if (state.t8JustifyLines !== false && wordsWithMetrics.length > 1) {
      const gap = (spanW - finalWordsW) / (wordsWithMetrics.length - 1);
      spaceW = Math.max(effSize * 0.12, Math.min(gap, effSize * 0.95));
    }

    const actualW = finalWordsW + Math.max(0, wordsWithMetrics.length - 1) * spaceW;
    let curRight = isSadr ? rightX : leftX + actualW;

    ctx.direction = "rtl";
    ctx.textAlign = "right";

    wordsWithMetrics.forEach((item) => {
      applyContextFontWithFeatures(ctx, targetCanvas, vWeight, effSize, vFont, item.feat);
      ctx.fillStyle = item.fillColor;
      ctx.fillText(item.word, curRight, y);
      curRight -= item.width + spaceW;
    });
  };

  verses.forEach((verse, vIdx) => {
    const lineY = startY + vIdx * lineSpacing;
    if (verse.sadrWords.length > 0) {
      drawHemistich(verse.sadrWords, sadrLeftX, sadrRightX, lineY, true);
    }
    if (verse.ajuzWords.length > 0) {
      drawHemistich(verse.ajuzWords, ajuzLeftX, ajuzRightX, lineY, false);
    }

    if (state.t8CenterDivider && state.t8CenterDivider !== "none") {
      ctx.save();
      ctx.textAlign = "center";
      ctx.fillStyle = highlightColor;
      ctx.globalAlpha = 0.72;
      applyContextFontWithFeatures(
        ctx,
        targetCanvas,
        "400",
        Math.round(vSize * 0.55),
        "Amiri",
        '"liga" 1'
      );
      const divGlyph =
        state.t8CenterDivider === "star" ? "✦" : state.t8CenterDivider === "dot" ? "•" : "⁂";
      ctx.fillText(divGlyph, centerX, lineY - vSize * 0.08);
      ctx.restore();
    }
  });

  const lastLineY = startY + Math.max(0, verses.length - 1) * lineSpacing;
  if (state.poet && state.poet.trim()) {
    drawUniversalPoetAttribution(
      ctx,
      targetCanvas,
      state,
      lastLineY + lineSpacing * 0.85,
      "left-poet",
      centerX,
      colW * 2 + colGap
    );
  }

  return {
    topY: startY - vSize,
    bottomY: lastLineY + (state.poet && state.poet.trim() ? lineSpacing : vSize * 0.4)
  };
}

/**
 * ٥. رسم فقرة المتن / الشرح / المقتبس الموحّدة (مع الكشيدة الذكية، تلوين الكلمات، المسافة البادئة، وأرقام الحواشي)
 */
export function drawUniversalBodyParagraph(
  ctx,
  targetCanvas,
  state,
  centerX,
  startY,
  overrideMaxWidth = null
) {
  if (state.showBodySection === false || !state.bodyText || !state.bodyText.trim()) {
    return { drawn: false, bottomY: startY };
  }

  const bodyMaxW = Number(overrideMaxWidth || state.bodyWidth) || 760;
  const bodyRightX = centerX + bodyMaxW / 2;
  const bSize = Number(state.bodySize) || 35;
  const bLineHeightPx = bSize * Number(state.bodyLineHeight || 1.85);
  const indentPx = state.t5FirstLineIndent ? 62 : 0;
  const useFootnotes = state.bodyEnableFootnotes !== false;
  const fallbackHl = state.t6HighlightColor || "#38BDF8";

  const justifiedLines = layoutAndJustifyParagraph(state.bodyText, bodyMaxW, {
    fontFamily: state.bodyFont,
    fontWeight: state.bodyWeight,
    fontSize: bSize,
    autoKashida: state.autoKashida,
    smartSwash: state.bodySmartSwash,
    extendedFatha: state.extendedFatha,
    kashidaIntensity: Number(state.kashidaIntensity),
    maxKashidaPerWord: Number(state.maxKashidaPerWord),
    lastLineAlign: state.bodyLastLineAlign,
    firstLineIndent: indentPx,
    enableFootnotes: useFootnotes,
    wordStyles: state.bodyWordStyles || {}
  });

  ctx.textAlign = "right";
  ctx.direction = "rtl";

  let lastY = startY;
  justifiedLines.forEach((lineObj, idx) => {
    const lineY = startY + idx * bLineHeightPx;
    lastY = lineY;
    const words = lineObj.words;
    if (words.length === 0) return;

    const lineRightStart = bodyRightX - (lineObj.indentRight || 0);
    const lineAvailW = lineObj.lineMaxWidth || bodyMaxW;

    const drawWord = (w, curX) => {
      ctx.fillStyle = resolveWordColor(w, state.bodyTextColor, fallbackHl);
      if (useFootnotes) {
        drawWordWithFootnoteSuperscript(
          ctx,
          targetCanvas,
          w.text,
          curX,
          lineY,
          state.bodyWeight,
          bSize,
          state.bodyFont,
          w.features
        );
      } else {
        applyContextFontWithFeatures(
          ctx,
          targetCanvas,
          state.bodyWeight,
          bSize,
          state.bodyFont,
          w.features
        );
        ctx.fillText(w.text, curX, lineY);
      }
    };

    if (words.length === 1 || lineObj.align === "right") {
      let curX = lineRightStart;
      const sp = bSize * 0.265;
      words.forEach((w) => {
        drawWord(w, curX);
        curX -= w.width + sp;
      });
    } else if (lineObj.align === "center") {
      const sp = bSize * 0.265;
      const totalLineW = lineObj.totalWordsWidth + (words.length - 1) * sp;
      let curX = centerX + totalLineW / 2;
      words.forEach((w) => {
        drawWord(w, curX);
        curX -= w.width + sp;
      });
    } else {
      const gap = (lineAvailW - lineObj.totalWordsWidth) / (words.length - 1);
      let curX = lineRightStart;
      words.forEach((w) => {
        drawWord(w, curX);
        curX -= w.width + gap;
      });
    }
  });

  return { drawn: true, bottomY: lastY + bSize * 0.5 };
}

/**
 * ٦. رسم مخطوطة اسم الكتاب وبيانات المؤلف (متاحة في جميع القوالب)
 */
export function drawUniversalBookStamp(
  ctx,
  targetCanvas,
  state,
  loadedImages,
  defaultCenterX,
  defaultTopY,
  overrideInkColor = null
) {
  if (!state.showBookStamp) return;

  const inkColor = overrideInkColor || state.bodyTextColor || state.quoteTextColor || "#0F0F0F";
  const sc = (Number(state.t5StampScale) || 100) / 100;
  const stampCenterX = defaultCenterX + Number(state.t5StampX || 0);
  const stampTopY = defaultTopY + Number(state.t5StampY || 0);
  const stampMode = state.t5StampMode || "full";

  const drawCustomAuthorLines = (startY) => {
    ctx.save();
    ctx.fillStyle = inkColor;
    ctx.textAlign = "center";
    ctx.direction = "rtl";

    let curAuthorY = startY;
    if (state.t5BookSubtitle && state.t5BookSubtitle.trim()) {
      applyContextFontWithFeatures(
        ctx,
        targetCanvas,
        "400",
        Math.round(23 * sc),
        "Amiri",
        '"liga" 1'
      );
      ctx.fillText(state.t5BookSubtitle.trim(), stampCenterX, curAuthorY);
      curAuthorY += Math.round(35 * sc);
    }
    if (state.t5BookAuthor && state.t5BookAuthor.trim()) {
      applyContextFontWithFeatures(
        ctx,
        targetCanvas,
        "700",
        Math.round(25 * sc),
        "Amiri",
        '"liga" 1'
      );
      ctx.fillText(state.t5BookAuthor.trim(), stampCenterX, curAuthorY);
      curAuthorY += Math.round(35 * sc);
    }
    if (state.t5BookYears && state.t5BookYears.trim()) {
      applyContextFontWithFeatures(
        ctx,
        targetCanvas,
        "400",
        Math.round(21 * sc),
        "Amiri",
        '"liga" 1'
      );
      ctx.fillText(state.t5BookYears.trim(), stampCenterX, curAuthorY);
    }
    ctx.restore();
  };

  const hasCustomBookImg =
    (state.t5BookId === "custom-image" || Boolean(state.t5CustomStampDataUrl)) &&
    loadedImages.t5CustomStamp;
  const presetBookImg =
    !hasCustomBookImg &&
    loadedImages.presetBooks &&
    (state.t5BookId === "mukhtasar-minhaj" &&
    (stampMode === "title-only" || stampMode === "custom-author")
      ? loadedImages.presetBooks["mukhtasar-minhaj-title"] ||
        loadedImages.presetBooks["mukhtasar-minhaj"]
      : loadedImages.presetBooks[state.t5BookId]);

  if (state.t5BookId === "daa-wa-dawaa" && !hasCustomBookImg) {
    if (stampMode === "full" && loadedImages.bookDaaFullMask) {
      const sw = 490 * sc;
      const sh = 340 * sc;
      drawTintedMask(
        ctx,
        loadedImages.bookDaaFullMask,
        stampCenterX - sw / 2,
        stampTopY,
        sw,
        sh,
        inkColor
      );
    } else if (loadedImages.bookDaaTitleMask) {
      const sw = 490 * sc;
      const sh = 188 * sc;
      drawTintedMask(
        ctx,
        loadedImages.bookDaaTitleMask,
        stampCenterX - sw / 2,
        stampTopY,
        sw,
        sh,
        inkColor
      );
      if (stampMode === "custom-author") {
        drawCustomAuthorLines(stampTopY + sh + Math.round(40 * sc));
      }
    }
  } else if (presetBookImg) {
    const srcW = presetBookImg.naturalWidth || presetBookImg.width || 1;
    const srcH = presetBookImg.naturalHeight || presetBookImg.height || 1;
    const aspect = srcH / srcW;
    const baseW = aspect > 1.15 ? 340 : 475;
    const sw = baseW * sc;
    const sh = sw * aspect;
    drawTintedMask(ctx, presetBookImg, stampCenterX - sw / 2, stampTopY, sw, sh, inkColor);
    if (stampMode === "custom-author") {
      drawCustomAuthorLines(stampTopY + sh + Math.round(38 * sc));
    }
  } else if (hasCustomBookImg) {
    const useCleanMask = state.t5AutoCleanBg !== false && loadedImages.t5CustomStampMask;
    const srcEl = useCleanMask ? loadedImages.t5CustomStampMask : loadedImages.t5CustomStamp;
    const srcW = srcEl.naturalWidth || srcEl.width || 1;
    const srcH = srcEl.naturalHeight || srcEl.height || 1;
    const aspect = srcH / srcW;
    const sw = 480 * sc;
    const sh = sw * aspect;
    if (useCleanMask) {
      drawTintedMask(ctx, srcEl, stampCenterX - sw / 2, stampTopY, sw, sh, inkColor);
    } else {
      ctx.drawImage(srcEl, stampCenterX - sw / 2, stampTopY, sw, sh);
    }
    if (stampMode === "custom-author") {
      drawCustomAuthorLines(stampTopY + sh + Math.round(38 * sc));
    }
  } else {
    ctx.save();
    ctx.fillStyle = inkColor;
    ctx.textAlign = "center";
    ctx.direction = "rtl";
    const titleFontSize = Math.round(98 * sc);
    applyContextFontWithFeatures(
      ctx,
      targetCanvas,
      "700",
      titleFontSize,
      "Ali Moshref Thulth",
      '"ss01" 1, "liga" 1'
    );
    ctx.fillText(
      (state.t5BookTitle || "الدَّاءُ وَالدَّوَاءُ").trim(),
      stampCenterX,
      stampTopY + Math.round(120 * sc)
    );
    ctx.restore();

    if (stampMode !== "title-only") {
      drawCustomAuthorLines(stampTopY + Math.round(188 * sc));
    }
  }
}

/**
 * ٧. رسم المعينات الثلاثة، النص الإنجليزي الموازي، وشريط الفوتر الرباعي في أي قالب
 */
export function drawUniversalParallelAndQuadExtras(
  ctx,
  targetCanvas,
  state,
  loadedImages,
  W,
  H,
  defaultDiamondsY = null,
  defaultEnglishY = null
) {
  const diamondsColor = state.quoteTextColor;
  const subColor = state.bodyTextColor || state.quoteTextColor;

  if (state.t1ShowDiamonds) {
    const dSize = Number(state.t1DiamondSize) || 20;
    const dx = 166 + Number(state.t1DiamondsOffsetX || 0);
    const dy = (defaultDiamondsY ?? H - 528) + Number(state.t1DiamondsOffsetY || 0);
    drawThreeDiamondsOrnament(ctx, dx, dy, dSize, dSize * 4, diamondsColor);
  }

  if (state.t1ShowEnglish && state.t1EnglishText && state.t1EnglishText.trim()) {
    ctx.save();
    ctx.direction = "ltr";
    ctx.textAlign = "left";
    const engSize = Number(state.t1EnglishSize) || 18;
    const engLineH = engSize * 1.65;
    ctx.font = `300 ${engSize}px "Thmanyah Sans", sans-serif`;
    ctx.fillStyle = subColor;
    ctx.globalAlpha = 0.94;
    const engLines = state.t1EnglishText.split("\n");
    const engStartX = 144;
    const engStartY = (defaultEnglishY ?? H - 404) + Number(state.t1EnglishOffsetY || 0);
    engLines.forEach((eline, eIdx) => {
      ctx.fillText(eline, engStartX, engStartY + eIdx * engLineH);
    });
    ctx.restore();
  }

  if (state.showQuadFooter) {
    const footerY = H - 150 + Number(state.quadFooterOffsetY || 0);

    if (state.copyrightText && state.copyrightText.trim()) {
      ctx.save();
      ctx.direction = "ltr";
      ctx.textAlign = "left";
      ctx.font = `400 18px "Thmanyah Sans", sans-serif`;
      ctx.fillStyle = subColor;
      ctx.letterSpacing = "0.6px";
      ctx.fillText(state.copyrightText.trim(), 144, footerY);
      ctx.restore();
    }

    if (state.t1FooterLeftAr && state.t1FooterLeftAr.trim()) {
      ctx.save();
      ctx.direction = "rtl";
      ctx.textAlign = "center";
      applyContextFontWithFeatures(ctx, targetCanvas, "400", 21, state.bodyFont, '"liga" 1');
      ctx.fillStyle = subColor;
      ctx.fillText(state.t1FooterLeftAr.trim(), 398, footerY);
      ctx.restore();
    }

    if (state.t1FooterCenter && state.t1FooterCenter.trim()) {
      ctx.save();
      ctx.direction = "ltr";
      ctx.textAlign = "center";
      ctx.font = `400 19px "Thmanyah Sans", sans-serif`;
      ctx.fillStyle = subColor;
      ctx.fillText(state.t1FooterCenter.trim(), 654, footerY);
      ctx.restore();
    }

    if (state.t1RightTagMode === "mask" && loadedImages.t1MahabbaMask) {
      const mw = 60;
      const mh = 60 * (66 / 100);
      drawTintedMask(
        ctx,
        loadedImages.t1MahabbaMask,
        913 - mw,
        footerY - mh * 0.72,
        mw,
        mh,
        subColor
      );
    } else if (
      state.t1RightTagMode === "text" &&
      state.t1FooterRight &&
      state.t1FooterRight.trim()
    ) {
      ctx.save();
      ctx.direction = "rtl";
      ctx.textAlign = "right";
      applyContextFontWithFeatures(ctx, targetCanvas, "400", 26, "Aref Ruqaa", '"liga" 1');
      ctx.fillStyle = subColor;
      ctx.fillText(state.t1FooterRight.trim(), 913, footerY);
      ctx.restore();
    }
  }
}

/**
 * ٨. التوقيع والختم السفلي الموحّد لجميع القوالب الثمانية (يدعم كافة المخطوطات والأختام المرفوعة والنصوص والتواريخ)
 */
export function drawUniversalFooterSignature(
  ctx,
  targetCanvas,
  state,
  loadedImages,
  W,
  defaultCenterY,
  inkColor,
  accentColor
) {
  let mode = state.footerSigMode;
  if (!mode) mode = "none";
  if (mode === "mask") mode = "abdulghani-mask";
  if (mode === "asheer-balagha") mode = "rola-balagha";
  if (mode === "athar-logo") mode = "rola-abdulghani-dual";
  if (mode === "none") return;

  const fScalePct = Number(state.footerSigScale ?? 100);
  const fScale = fScalePct / 100;
  const footerCenterY = defaultCenterY + Number(state.footerSigOffsetY || 0);
  const centerX = W / 2;
  const barColor = accentColor || state.t6HighlightColor || inkColor;

  // ١) الأنماط الممركزة بدون شريط بلاغة (رولا | عبدالغني، رولا، عبدالغني)
  if (
    mode === "rola-abdulghani-dual" ||
    mode === "rola-mask" ||
    mode === "abdulghani-mask"
  ) {
    ctx.save();
    ctx.globalAlpha = 0.95;
    drawCenteredBrandLockup(
      ctx,
      targetCanvas,
      state,
      loadedImages,
      mode,
      centerX,
      footerCenterY,
      fScalePct,
      inkColor,
      barColor
    );
    ctx.restore();
    return;
  }

  // ٢) نص توقيع مفرد بخط الرقعة
  if (mode === "text" || mode === "simple-text") {
    if (state.signatureText && state.signatureText.trim()) {
      ctx.save();
      applyContextFontWithFeatures(
        ctx,
        targetCanvas,
        "400",
        Math.round(33 * fScale),
        "Aref Ruqaa",
        '"liga" 1'
      );
      ctx.fillStyle = inkColor;
      ctx.globalAlpha = 0.94;
      ctx.textAlign = "center";
      ctx.direction = "rtl";
      ctx.fillText(state.signatureText.trim(), centerX, footerCenterY + 10 * fScale);
      ctx.restore();
    }
    return;
  }

  // ٣) المخطوطة التراثية السفلية (من القالب الثامن)
  if (mode === "manuscript" && loadedImages.t8FooterMask) {
    const fImg = loadedImages.t8FooterMask;
    const fw = Math.round(330 * fScale);
    const fh = Math.round(fw * (fImg.naturalHeight / fImg.naturalWidth));
    drawTintedMask(ctx, fImg, Math.round(centerX - fw / 2), Math.round(footerCenterY - fh / 2), fw, fh, inkColor);
    return;
  }

  // ٤) سطر التوثيق مع التاريخ/الختم أسفله (من القالب الثامن)
  if (mode === "doc-text") {
    ctx.save();
    ctx.textAlign = "center";
    ctx.direction = "rtl";
    if (state.t8FooterRight && state.t8FooterRight.trim()) {
      ctx.fillStyle = inkColor;
      applyContextFontWithFeatures(
        ctx,
        targetCanvas,
        "400",
        Math.round(32 * fScale),
        "Amiri",
        '"liga" 1'
      );
      ctx.fillText(state.t8FooterRight.trim(), centerX, footerCenterY);
    }
    if (state.t8FooterDate && state.t8FooterDate.trim()) {
      ctx.fillStyle = barColor;
      applyContextFontWithFeatures(
        ctx,
        targetCanvas,
        "700",
        Math.round(28 * fScale),
        "Amiri",
        '"liga" 1'
      );
      ctx.fillText(state.t8FooterDate.trim(), centerX, footerCenterY + 36 * fScale);
    }
    ctx.restore();
    return;
  }

  // ٥) أنماط الفاصل الأوسط العمودي (رولا | عبدالغني الكبير، رولا | بلاغة، عبدالغني | بلاغة، شوقي | بلاغة، ختم خاص | نص، نص | نص)
  const gapFromBar = 28 * fScale;
  ctx.save();
  ctx.strokeStyle = barColor;
  ctx.lineWidth = Math.max(2, 3.6 * fScale);
  ctx.lineCap = "round";
  const barHalfH = 22 * fScale;
  ctx.beginPath();
  ctx.moveTo(centerX, footerCenterY - barHalfH);
  ctx.lineTo(centerX, footerCenterY + barHalfH);
  ctx.stroke();
  ctx.restore();

  if (mode === "rola-abdulghani" && loadedImages.rolaMask && loadedImages.abdulghaniMask) {
    const rImg = loadedImages.rolaMask;
    const rw = 94 * fScale;
    const rh = rw * (rImg.naturalHeight / rImg.naturalWidth);
    drawTintedMask(ctx, rImg, centerX + gapFromBar, footerCenterY - rh * 0.52, rw, rh, inkColor);

    const aImg = loadedImages.abdulghaniMask;
    const aw = 148 * fScale;
    const ah = aw * (aImg.naturalHeight / aImg.naturalWidth);
    drawTintedMask(ctx, aImg, centerX - gapFromBar - aw, footerCenterY - ah * 0.5, aw, ah, inkColor);
    return;
  }

  const isExplicitBalaghaMode =
    mode === "balagha-shawqi" || mode === "rola-balagha" || mode === "abdulghani-balagha";
  const leftText = (state.t6FooterLeft ?? "بَلَاغَة").trim();
  const useBalaghaMask = isExplicitBalaghaMode && Boolean(loadedImages.t6BalaghaLeftMask);

  if (useBalaghaMask) {
    const srcW = loadedImages.t6BalaghaLeftMask.naturalWidth || 160;
    const srcH = loadedImages.t6BalaghaLeftMask.naturalHeight || 90;
    const bw = 114 * fScale;
    const bh = bw * (srcH / srcW);
    drawTintedMask(
      ctx,
      loadedImages.t6BalaghaLeftMask,
      centerX - gapFromBar - bw,
      footerCenterY - bh * 0.54,
      bw,
      bh,
      inkColor
    );
  } else if (leftText) {
    ctx.save();
    ctx.direction = "rtl";
    ctx.textAlign = "right";
    ctx.fillStyle = inkColor;
    applyContextFontWithFeatures(
      ctx,
      targetCanvas,
      "700",
      Math.round(42 * fScale),
      "Amiri",
      '"ss01" 1, "liga" 1'
    );
    ctx.fillText(leftText, centerX - gapFromBar, footerCenterY + 14 * fScale);
    ctx.restore();
  }

  if (mode === "rola-balagha" && loadedImages.rolaMask) {
    const srcW = loadedImages.rolaMask.naturalWidth || 889;
    const srcH = loadedImages.rolaMask.naturalHeight || 696;
    const rw = 94 * fScale;
    const rh = rw * (srcH / srcW);
    drawTintedMask(ctx, loadedImages.rolaMask, centerX + gapFromBar, footerCenterY - rh * 0.52, rw, rh, inkColor);
  } else if (mode === "abdulghani-balagha" && loadedImages.abdulghaniMask) {
    const srcW = loadedImages.abdulghaniMask.naturalWidth || 1358;
    const srcH = loadedImages.abdulghaniMask.naturalHeight || 570;
    const rw = 148 * fScale;
    const rh = rw * (srcH / srcW);
    drawTintedMask(ctx, loadedImages.abdulghaniMask, centerX + gapFromBar, footerCenterY - rh * 0.5, rw, rh, inkColor);
  } else if (mode === "balagha-shawqi" && loadedImages.t6ShawqiRightMask) {
    const srcW = loadedImages.t6ShawqiRightMask.naturalWidth || 110;
    const srcH = loadedImages.t6ShawqiRightMask.naturalHeight || 96;
    const rw = 82 * fScale;
    const rh = rw * (srcH / srcW);
    drawTintedMask(
      ctx,
      loadedImages.t6ShawqiRightMask,
      centerX + gapFromBar,
      footerCenterY - rh * 0.52,
      rw,
      rh,
      inkColor
    );
  } else if (
    mode === "custom-stamp" &&
    (loadedImages.t6CustomStampMask || loadedImages.t6CustomStamp)
  ) {
    const stampEl = loadedImages.t6CustomStampMask || loadedImages.t6CustomStamp;
    const srcW = stampEl.naturalWidth || stampEl.width || 100;
    const srcH = stampEl.naturalHeight || stampEl.height || 100;
    const rw = 88 * fScale;
    const rh = rw * (srcH / srcW);
    drawTintedMask(ctx, stampEl, centerX + gapFromBar, footerCenterY - rh * 0.52, rw, rh, inkColor);
  } else {
    const rightText = (state.t6FooterRight || "رولا").trim();
    if (rightText) {
      ctx.save();
      ctx.direction = "rtl";
      ctx.textAlign = "left";
      ctx.fillStyle = inkColor;
      applyContextFontWithFeatures(
        ctx,
        targetCanvas,
        "700",
        Math.round(42 * fScale),
        "Aref Ruqaa",
        '"liga" 1'
      );
      ctx.fillText(rightText, centerX + gapFromBar, footerCenterY + 13 * fScale);
      ctx.restore();
    }
  }
}

/**
 * ٩. الزخارف الهندسية وحقوق الفوتر السفلية المشتركة لكل القوالب
 */
export function drawUniversalOrnamentsAndCopyright(ctx, state, W, H, surfaceMetrics) {
  const isTwoCards = surfaceMetrics && surfaceMetrics.mode !== "single";

  if (state.showTopOrnament) {
    const ox = isTwoCards ? 196 : 138;
    const oy = isTwoCards ? surfaceMetrics.topCardY + 90 : 148;
    drawTopSquareDiamondOrnament(ctx, ox, oy, isTwoCards ? 32 : 27, state.quoteTextColor);
  }

  if (state.showBottomOrnament) {
    const bx = 905;
    const by = isTwoCards ? surfaceMetrics.bottomCardBottom - 137 : H - 220;
    drawBottomBowtieOrnament(ctx, bx, by, 22, 19, state.bodyTextColor || state.quoteTextColor);
  }

  if (
    state.showCopyrightFooter &&
    !state.showQuadFooter &&
    state.copyrightText &&
    state.copyrightText.trim()
  ) {
    ctx.save();
    ctx.direction = "ltr";
    ctx.textAlign = "left";
    ctx.font = `500 20px "Thmanyah Sans", sans-serif`;
    ctx.fillStyle = isTwoCards
      ? state.bottomCardColor
      : state.bodyTextColor || state.quoteTextColor;
    if (!isTwoCards) ctx.globalAlpha = 0.72;
    ctx.letterSpacing = "1.4px";
    const cy = isTwoCards ? H - 68 : H - 54;
    ctx.fillText(state.copyrightText.trim(), 62, cy);
    ctx.restore();
  }
}
