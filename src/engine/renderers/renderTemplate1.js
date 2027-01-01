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
 * مسار الرسم الخاص بالقالب الأول («ليس لشيء») مع دعم كافة مزايا الاستوديو الموحّدة
 */
export function renderTemplate1(ctx, targetCanvas, state, loadedImages, scaleFactor, W, H) {
  const surface = drawUniversalSurface(ctx, state, loadedImages, scaleFactor, W, H);
  drawPositionedLogoGroup(ctx, targetCanvas, state, loadedImages, scaleFactor, W, H, 138, 104);

  const headerBaseY = surface.mode !== "single" ? surface.topCardY + 92 : 205;
  const headerRes = drawUniversalTopHeader(ctx, targetCanvas, state, loadedImages, W, headerBaseY);

  const fallbackHl = state.t6HighlightColor || "#38BDF8";
  const quoteCenterY =
    surface.mode !== "single"
      ? surface.topCardY + surface.topCardH * 0.48
      : Math.round(H * 0.342) + (headerRes.drawn ? 46 : 0);

  let quoteBottomY = quoteCenterY;

  if (state.showQuoteSection !== false) {
    if (state.hemistichMode) {
      const hemRes = drawUniversalHemistichPoem(
        ctx,
        targetCanvas,
        state,
        W / 2,
        quoteCenterY,
        surface.cardW - 80
      );
      quoteBottomY = hemRes.bottomY;
    } else {
      const quoteLines = (state.quoteText || "").split("\n");
      const qSize = Number(state.quoteSize) || 188;
      const qBlockWidth = Number(state.quoteWidth) || 780;
      const qLineHeightPx = qSize * Number(state.quoteLineHeight || 1.25);
      const totalQuoteBlockH = (quoteLines.length - 1) * qLineHeightPx;
      const firstQuoteLineY =
        quoteCenterY - totalQuoteBlockH / 2 + Number(state.quoteOffsetY || 0);
      const alignMode = state.quoteAlign || "center";

      ctx.textAlign = "right";
      ctx.direction = "rtl";

      quoteLines.forEach((rawLine, lineIdx) => {
        const words = rawLine.trim().split(/\s+/).filter(Boolean);
        if (words.length === 0) return;
        const lineY = firstQuoteLineY + lineIdx * qLineHeightPx;

        const buildLineWords = (testSize) =>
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
        let styledWords = buildLineWords(lineQSize);
        let spaceBetween = lineQSize * 0.16;
        let totalWordsW = styledWords.reduce((s, item) => s + item.width, 0);
        let naturalLineW = totalWordsW + Math.max(0, styledWords.length - 1) * spaceBetween;

        if (naturalLineW > qBlockWidth) {
          lineQSize = Math.max(42, Math.floor(qSize * (qBlockWidth / naturalLineW)));
          styledWords = buildLineWords(lineQSize);
          spaceBetween = lineQSize * 0.16;
          totalWordsW = styledWords.reduce((s, item) => s + item.width, 0);
          naturalLineW = totalWordsW + Math.max(0, styledWords.length - 1) * spaceBetween;
        }

        let cursorRightX = (W + naturalLineW) / 2;
        if (alignMode === "right") {
          cursorRightX = (W + qBlockWidth) / 2;
        } else if (alignMode === "justify" && styledWords.length > 1) {
          spaceBetween = Math.min(
            lineQSize * 0.72,
            Math.max(spaceBetween, (qBlockWidth - totalWordsW) / (styledWords.length - 1))
          );
          const actualW = totalWordsW + (styledWords.length - 1) * spaceBetween;
          cursorRightX = (W + actualW) / 2;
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

      quoteBottomY = firstQuoteLineY + totalQuoteBlockH;
      if (state.poet && state.poet.trim()) {
        drawUniversalPoetAttribution(
          ctx,
          targetCanvas,
          state,
          quoteBottomY + 86,
          alignMode === "center" ? "right" : alignMode,
          W / 2,
          Number(state.bodyWidth) || qBlockWidth
        );
        quoteBottomY += 86;
      }
    }
  }

  const baseBodyY =
    surface.mode !== "single"
      ? surface.topCardY + surface.topCardH + 115
      : Math.max(Math.round(H * 0.474), quoteBottomY + 78);

  drawUniversalBodyParagraph(
    ctx,
    targetCanvas,
    state,
    W / 2,
    baseBodyY + Number(state.bodyOffsetY || 0)
  );

  drawUniversalBookStamp(ctx, targetCanvas, state, loadedImages, W / 2, H - 460);

  drawUniversalParallelAndQuadExtras(
    ctx,
    targetCanvas,
    state,
    loadedImages,
    W,
    H,
    Math.round(H * 0.609),
    Math.round(H * 0.701)
  );

  drawUniversalFooterSignature(
    ctx,
    targetCanvas,
    state,
    loadedImages,
    W,
    H - 96,
    state.bodyTextColor,
    fallbackHl
  );

  drawUniversalOrnamentsAndCopyright(ctx, state, W, H, surface);
}
