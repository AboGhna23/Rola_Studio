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
 * مسار الرسم الخاص بالقالب السادس (قصيدة البلاغة العمودية: «والمرء لا تشقيه») مع دعم كافة المزايا الموحّدة
 */
export function renderTemplate6(ctx, targetCanvas, state, loadedImages, scaleFactor, W, H) {
  const surface = drawUniversalSurface(ctx, state, loadedImages, scaleFactor, W, H);
  drawPositionedLogoGroup(ctx, targetCanvas, state, loadedImages, scaleFactor, W, H, 108, 94);

  const headerBaseY = surface.mode !== "single" ? surface.topCardY + 86 : 152;
  const headerRes = drawUniversalTopHeader(ctx, targetCanvas, state, loadedImages, W, headerBaseY);

  const highlightHex = state.t6HighlightColor || "#882226";
  const hasBody = Boolean(state.showBodySection && state.bodyText && state.bodyText.trim());
  const basePoemCenterY =
    surface.mode !== "single"
      ? surface.topCardY + surface.topCardH * 0.5
      : Math.round(H * (hasBody ? 0.36 : 0.468)) + (headerRes.drawn ? 36 : 0);

  let poemBottomY = basePoemCenterY;

  if (state.showQuoteSection !== false) {
    if (state.hemistichMode) {
      const hemRes = drawUniversalHemistichPoem(
        ctx,
        targetCanvas,
        state,
        W / 2,
        basePoemCenterY,
        surface.cardW - 76
      );
      poemBottomY = hemRes.bottomY;
    } else {
      const rawLines = (state.quoteText || "")
        .split("\n")
        .map((l, origLineIdx) => ({ text: l.trim(), origLineIdx }))
        .filter((item) => Boolean(item.text));

      const qSize = Number(state.quoteSize) || 74;
      const qLineHeightPx = qSize * Number(state.quoteLineHeight || 1.92);
      const qBlockWidth = Number(state.quoteWidth) || 595;
      const alignMode =
        state.t6JustifyLines === false && state.quoteAlign === "justify"
          ? "center"
          : state.quoteAlign || "justify";

      const totalPoemBlockH = Math.max(0, rawLines.length - 1) * qLineHeightPx;
      const poemCenterY = basePoemCenterY + Number(state.quoteOffsetY || 0);
      const firstLineY = poemCenterY - totalPoemBlockH / 2 + qSize * 0.34;

      ctx.textAlign = "right";
      ctx.direction = "rtl";

      rawLines.forEach((lineObj, visualIdx) => {
        const words = lineObj.text.split(/\s+/).filter(Boolean);
        if (words.length === 0) return;
        const lineY = firstLineY + visualIdx * qLineHeightPx;

        const buildLineWords = (testSize) =>
          words.map((w, wordIdx) => {
            const key = `${lineObj.origLineIdx}_${wordIdx}`;
            const wStyle = state.quoteWordStyles[key] || {
              swash: false,
              kashida: 0,
              highlight: false
            };
            const kRes = applyKashidaToWord(w, wStyle.kashida || 0);
            const feat = buildFontFeatureSettings(
              Boolean(wStyle.swash),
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
              fillColor: resolveWordColor(wStyle, state.quoteTextColor, highlightHex)
            };
          });

        let lineQSize = qSize;
        let styledWords = buildLineWords(lineQSize);
        const minNaturalSpace = lineQSize * 0.22;
        let totalWordsW = styledWords.reduce((s, item) => s + item.width, 0);
        const minLineW = totalWordsW + Math.max(0, styledWords.length - 1) * minNaturalSpace;

        if (minLineW > qBlockWidth) {
          lineQSize = Math.max(38, Math.floor(qSize * (qBlockWidth / minLineW)));
          styledWords = buildLineWords(lineQSize);
          totalWordsW = styledWords.reduce((s, item) => s + item.width, 0);
        }

        let spaceBetween = lineQSize * 0.28;
        let actualLineW = totalWordsW + Math.max(0, styledWords.length - 1) * spaceBetween;
        let cursorRightX = (W + actualLineW) / 2;

        if (alignMode === "right") {
          cursorRightX = (W + qBlockWidth) / 2;
        } else if (alignMode === "justify" && styledWords.length > 1) {
          const targetGap = (qBlockWidth - totalWordsW) / (styledWords.length - 1);
          spaceBetween = Math.max(lineQSize * 0.16, Math.min(targetGap, lineQSize * 0.92));
          actualLineW = totalWordsW + (styledWords.length - 1) * spaceBetween;
          cursorRightX = (W + actualLineW) / 2;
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

      poemBottomY = firstLineY + totalPoemBlockH;
      if (state.poet && state.poet.trim()) {
        drawUniversalPoetAttribution(
          ctx,
          targetCanvas,
          state,
          poemBottomY + qSize * 0.95,
          alignMode,
          W / 2,
          qBlockWidth
        );
        poemBottomY += qSize * 1.1;
      }
    }
  }

  if (hasBody) {
    const bodyStartY =
      surface.mode !== "single"
        ? surface.topCardY + surface.topCardH + 125 + Number(state.bodyOffsetY || 0)
        : poemBottomY + 72 + Number(state.bodyOffsetY || 0);
    drawUniversalBodyParagraph(ctx, targetCanvas, state, W / 2, bodyStartY);
  }

  drawUniversalBookStamp(ctx, targetCanvas, state, loadedImages, W / 2, H - 460);
  drawUniversalParallelAndQuadExtras(ctx, targetCanvas, state, loadedImages, W, H);

  const footerCenterY =
    surface.mode !== "single" ? surface.bottomCardBottom - 110 : H - 114;

  drawUniversalFooterSignature(
    ctx,
    targetCanvas,
    state,
    loadedImages,
    W,
    footerCenterY,
    state.quoteTextColor,
    highlightHex
  );

  drawUniversalOrnamentsAndCopyright(ctx, state, W, H, surface);
}
