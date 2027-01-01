import {
  applyKashidaToWord,
  buildFontFeatureSettings,
  resolveWordColor
} from "../kashida.js";
import { applyContextFontWithFeatures, measureStyledWordWidth } from "../fontLoader.js";
import { drawPositionedLogoGroup } from "../canvasUtils.js";
import {
  drawUniversalSurface,
  drawUniversalTopHeader,
  drawUniversalPoetAttribution,
  drawUniversalHemistichPoem,
  drawUniversalBodyParagraph,
  drawUniversalBookStamp,
  drawUniversalParallelAndQuadExtras,
  drawUniversalFooterSignature,
  drawUniversalOrnamentsAndCopyright
} from "../universalElements.js";

/**
 * مسار الرسم للقوالب ٢ و ٣ و ٤ (البطاقتان المتداخلتان) مع دعم كافة المزايا الموحّدة
 */
export function renderTwoCards(ctx, targetCanvas, state, loadedImages, scaleFactor, W, H) {
  const surface = drawUniversalSurface(ctx, state, loadedImages, scaleFactor, W, H);
  drawPositionedLogoGroup(ctx, targetCanvas, state, loadedImages, scaleFactor, W, H, 138, 112);

  const isSingle = surface.mode === "single";
  const topCardY = isSingle ? 180 : surface.topCardY;
  const topCardH = isSingle ? Math.round(H * 0.34) : surface.topCardH;
  const cardX = isSingle ? 60 : surface.cardX;
  const cardW = isSingle ? 960 : surface.cardW;
  const fallbackHl = state.t6HighlightColor || "#38BDF8";

  const headerRes = drawUniversalTopHeader(
    ctx,
    targetCanvas,
    state,
    loadedImages,
    W,
    topCardY + 88
  );

  if (state.showQuoteSection !== false) {
    const headerShift = headerRes.drawn ? 42 : 0;

    if (state.hemistichMode) {
      drawUniversalHemistichPoem(
        ctx,
        targetCanvas,
        state,
        W / 2,
        topCardY + topCardH * 0.48 + headerShift,
        cardW - 72
      );
    } else {
      const quoteLines = (state.quoteText || "").split("\n");
      const qSize = Number(state.quoteSize) || 100;
      const qLineHeightPx = qSize * Number(state.quoteLineHeight || 1.42);
      const qBlockWidth = Math.min(cardW - 60, Number(state.quoteWidth) || 720);
      const qRightMargin = cardX + (cardW + qBlockWidth) / 2 - 10;
      const alignMode = state.quoteAlign || "justify";

      const totalQuoteBlockH = (quoteLines.length - 1) * qLineHeightPx;
      const firstQuoteLineY =
        topCardY +
        topCardH * 0.43 -
        totalQuoteBlockH / 2 +
        qSize * 0.32 +
        headerShift +
        Number(state.quoteOffsetY || 0);

      ctx.textAlign = "right";
      ctx.direction = "rtl";

      quoteLines.forEach((rawLine, lineIdx) => {
        const words = rawLine.trim().split(/\s+/).filter(Boolean);
        if (words.length === 0) return;

        const lineY = firstQuoteLineY + lineIdx * qLineHeightPx;

        const buildWords = (testSize) =>
          words.map((w, wordIdx) => {
            const key = `${lineIdx}_${wordIdx}`;
            const wStyle = state.quoteWordStyles[key] || {
              swash: false,
              kashida: 0,
              highlight: false
            };
            const kRes = applyKashidaToWord(w, wStyle.kashida);
            const feat = buildFontFeatureSettings(
              wStyle.swash,
              kRes.kashidaCount,
              kRes.hasExtendedFatha,
              state.extendedFatha
            );
            const width = measureStyledWordWidth(
              kRes.text,
              state.quoteWeight,
              testSize,
              state.quoteFont,
              feat
            );
            return {
              text: kRes.text,
              feat,
              width,
              fillColor: resolveWordColor(wStyle, state.quoteTextColor, fallbackHl)
            };
          });

        let lineQSize = qSize;
        let styledWords = buildWords(lineQSize);
        let totalWordsW = styledWords.reduce((s, item) => s + item.width, 0);
        let defaultSpaceW = lineQSize * 0.27;
        const naturalW = totalWordsW + Math.max(0, styledWords.length - 1) * defaultSpaceW;

        if (naturalW > qBlockWidth) {
          lineQSize = Math.max(38, Math.floor(qSize * (qBlockWidth / naturalW)));
          styledWords = buildWords(lineQSize);
          totalWordsW = styledWords.reduce((s, item) => s + item.width, 0);
          defaultSpaceW = lineQSize * 0.27;
        }

        let spaceBetween = defaultSpaceW;
        let cursorRightX = qRightMargin;

        if (alignMode === "center") {
          const lineW = totalWordsW + Math.max(0, styledWords.length - 1) * spaceBetween;
          cursorRightX = (W + lineW) / 2;
        } else if (alignMode === "justify" && styledWords.length > 1) {
          if (totalWordsW + (styledWords.length - 1) * defaultSpaceW < qBlockWidth) {
            spaceBetween = (qBlockWidth - totalWordsW) / (styledWords.length - 1);
            spaceBetween = Math.min(spaceBetween, lineQSize * 0.62);
          }
        }

        styledWords.forEach((sw) => {
          applyContextFontWithFeatures(
            ctx,
            targetCanvas,
            state.quoteWeight,
            lineQSize,
            state.quoteFont,
            sw.feat
          );
          ctx.fillStyle = sw.fillColor;
          ctx.fillText(sw.text, cursorRightX, lineY);
          cursorRightX -= sw.width + spaceBetween;
        });
      });

      if (state.poet && state.poet.trim()) {
        drawUniversalPoetAttribution(
          ctx,
          targetCanvas,
          state,
          topCardY + topCardH - 72,
          alignMode,
          W / 2,
          qBlockWidth
        );
      }
    }
  }

  const bodyStartY =
    (isSingle ? topCardY + topCardH + 70 : surface.topCardY + surface.topCardH + 135) +
    Number(state.bodyOffsetY || 0);

  const bodyRes = drawUniversalBodyParagraph(
    ctx,
    targetCanvas,
    state,
    W / 2,
    bodyStartY,
    Math.min(cardW - 80, Number(state.bodyWidth) || 742)
  );

  drawUniversalBookStamp(
    ctx,
    targetCanvas,
    state,
    loadedImages,
    W / 2,
    Math.max(bodyRes.bottomY + 30, surface.bottomCardBottom - 410),
    state.bodyTextColor
  );

  drawUniversalParallelAndQuadExtras(
    ctx,
    targetCanvas,
    state,
    loadedImages,
    W,
    H,
    Math.max(bodyRes.bottomY + 36, surface.bottomCardBottom - 360),
    Math.max(bodyRes.bottomY + 84, surface.bottomCardBottom - 300)
  );

  const sigCenterY = isSingle ? H - 144 : surface.bottomCardBottom - 144;
  drawUniversalFooterSignature(
    ctx,
    targetCanvas,
    state,
    loadedImages,
    W,
    sigCenterY,
    state.bodyTextColor,
    fallbackHl
  );

  drawUniversalOrnamentsAndCopyright(ctx, state, W, H, surface);
}
