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
 * مسار الرسم الخاص بالقالب السابع (قالب المقولة الوسطية الصافي بهوية رولا وعبدالغني) مع دعم كافة المزايا الموحّدة
 */
export function renderTemplate7(ctx, targetCanvas, state, loadedImages, scaleFactor, W, H) {
  const surface = drawUniversalSurface(ctx, state, loadedImages, scaleFactor, W, H);
  drawPositionedLogoGroup(ctx, targetCanvas, state, loadedImages, scaleFactor, W, H, 118, 76);

  const headerBaseY = surface.mode !== "single" ? surface.topCardY + 86 : 155;
  const headerRes = drawUniversalTopHeader(ctx, targetCanvas, state, loadedImages, W, headerBaseY);

  const highlightHex = state.t6HighlightColor || "#0284C7";
  const hasBody = Boolean(state.showBodySection && state.bodyText && state.bodyText.trim());
  const autoLogoLift =
    state.logoPosition === "bottom-center" && state.logoMode !== "none" ? -28 : 0;

  const baseCenterY =
    surface.mode !== "single"
      ? surface.topCardY + surface.topCardH * 0.48
      : Math.round(H * (hasBody ? 0.36 : 0.5)) + autoLogoLift + (headerRes.drawn ? 32 : 0);

  let quoteBottomY = baseCenterY;

  if (state.showQuoteSection !== false) {
    if (state.hemistichMode) {
      const hemRes = drawUniversalHemistichPoem(
        ctx,
        targetCanvas,
        state,
        W / 2,
        baseCenterY,
        surface.cardW - 76
      );
      quoteBottomY = hemRes.bottomY;
    } else {
      const qSize = Number(state.quoteSize) || 74;
      const qLineHeightPx = qSize * Number(state.quoteLineHeight || 1.58);
      const qBlockWidth = Number(state.quoteWidth) || 820;
      const alignMode = state.quoteAlign || state.t7TextAlign || "center";
      const defaultSpaceW = qSize * 0.26;

      const rawParagraphs = (state.quoteText || "").split("\n");
      const visualLines = [];

      rawParagraphs.forEach((rawLine, lineIdx) => {
        const words = rawLine.trim().split(/\s+/).filter(Boolean);
        if (words.length === 0) return;

        const styledWords = words.map((w, wordIdx) => {
          const key = `${lineIdx}_${wordIdx}`;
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
            qSize,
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

        let currentLine = [];
        let currentW = 0;
        styledWords.forEach((sw) => {
          const nextW = currentLine.length === 0 ? sw.width : currentW + defaultSpaceW + sw.width;
          if (currentLine.length > 0 && nextW > qBlockWidth) {
            visualLines.push({ words: currentLine, isLastInPara: false });
            currentLine = [sw];
            currentW = sw.width;
          } else {
            currentLine.push(sw);
            currentW = nextW;
          }
        });
        if (currentLine.length > 0) {
          visualLines.push({ words: currentLine, isLastInPara: true });
        }
      });

      const hasPoet = Boolean(state.poet && state.poet.trim());
      const poetSize = Number(state.poetSize) || 34;
      const poetGap = hasPoet ? qSize * 0.85 + poetSize * 0.6 : 0;

      const totalQuotesH = Math.max(0, visualLines.length - 1) * qLineHeightPx;
      const centerY = baseCenterY + Number(state.quoteOffsetY || 0);
      const firstLineY = centerY - (totalQuotesH + poetGap) / 2 + qSize * 0.34;

      ctx.textAlign = "right";
      ctx.direction = "rtl";

      visualLines.forEach((vLine, vIdx) => {
        const lineWords = vLine.words;
        const lineY = firstLineY + vIdx * qLineHeightPx;
        const totalWordsW = lineWords.reduce((s, item) => s + item.width, 0);
        let spaceW = defaultSpaceW;
        let lineStartRightX = (W + qBlockWidth) / 2;

        if (
          alignMode === "justify" &&
          lineWords.length > 1 &&
          (!vLine.isLastInPara || visualLines.length > 1)
        ) {
          const targetGap = (qBlockWidth - totalWordsW) / (lineWords.length - 1);
          spaceW = Math.max(qSize * 0.16, Math.min(targetGap, qSize * 0.72));
          const actualW = totalWordsW + (lineWords.length - 1) * spaceW;
          lineStartRightX = (W + actualW) / 2;
        } else if (alignMode === "center") {
          const naturalW = totalWordsW + Math.max(0, lineWords.length - 1) * spaceW;
          lineStartRightX = (W + naturalW) / 2;
        }

        let curX = lineStartRightX;
        lineWords.forEach((sw) => {
          applyContextFontWithFeatures(
            ctx,
            targetCanvas,
            state.quoteWeight,
            qSize,
            state.quoteFont,
            sw.feat
          );
          ctx.fillStyle = sw.fillColor;
          ctx.fillText(sw.text, curX, lineY);
          curX -= sw.width + spaceW;
        });
      });

      quoteBottomY = firstLineY + totalQuotesH;
      if (hasPoet) {
        drawUniversalPoetAttribution(
          ctx,
          targetCanvas,
          state,
          quoteBottomY + poetGap,
          alignMode,
          W / 2,
          qBlockWidth
        );
        quoteBottomY += poetGap + poetSize * 0.4;
      }
    }
  }

  if (hasBody) {
    const bodyStartY =
      surface.mode !== "single"
        ? surface.topCardY + surface.topCardH + 125 + Number(state.bodyOffsetY || 0)
        : quoteBottomY + 68 + Number(state.bodyOffsetY || 0);
    drawUniversalBodyParagraph(ctx, targetCanvas, state, W / 2, bodyStartY);
  }

  drawUniversalBookStamp(ctx, targetCanvas, state, loadedImages, W / 2, H - 420);
  drawUniversalParallelAndQuadExtras(ctx, targetCanvas, state, loadedImages, W, H);

  drawUniversalFooterSignature(
    ctx,
    targetCanvas,
    state,
    loadedImages,
    W,
    H - 190,
    state.quoteTextColor,
    highlightHex
  );

  drawUniversalOrnamentsAndCopyright(ctx, state, W, H, surface);
}
