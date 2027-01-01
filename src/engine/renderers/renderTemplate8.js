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
 * مسار الرسم الخاص بالقالب الثامن (لوحة القصيدة العمودية الكلاسيكية: صدر وعجز) مع دعم كافة المزايا الموحّدة
 */
export function renderTemplate8(ctx, targetCanvas, state, loadedImages, scaleFactor, W, H) {
  const surface = drawUniversalSurface(ctx, state, loadedImages, scaleFactor, W, H);
  drawPositionedLogoGroup(ctx, targetCanvas, state, loadedImages, scaleFactor, W, H, 96, 84);

  const highlightColor = state.t6HighlightColor || "#9B2226";
  const mainInkColor = state.quoteTextColor || "#1E1F24";

  const headerBaseY = surface.mode !== "single" ? surface.topCardY + 90 : 155;
  const headerRes = drawUniversalTopHeader(ctx, targetCanvas, state, loadedImages, W, headerBaseY);
  const headerBottomY = headerRes.drawn ? headerRes.bottomY : 160;

  const hasBody = Boolean(state.showBodySection && state.bodyText && state.bodyText.trim());
  const topLimit = Math.max(170, headerBottomY + 36);
  const bottomLimit = hasBody ? Math.round(H * 0.72) : H - 170;
  const poemCenterY =
    surface.mode !== "single"
      ? surface.topCardY + surface.topCardH * 0.52
      : (topLimit + bottomLimit) / 2;

  let poemBottomY = poemCenterY;

  if (state.showQuoteSection !== false) {
    if (state.hemistichMode !== false) {
      const hemRes = drawUniversalHemistichPoem(
        ctx,
        targetCanvas,
        state,
        W / 2,
        poemCenterY,
        surface.mode !== "single" ? surface.cardW - 64 : W - 80
      );
      poemBottomY = hemRes.bottomY;
    } else {
      const rawLines = (state.quoteText || "")
        .split("\n")
        .map((l, origIdx) => ({ text: l.trim(), origIdx }))
        .filter((it) => Boolean(it.text));

      const qSize = Number(state.quoteSize) || 54;
      const qLineH = qSize * Number(state.quoteLineHeight || 1.8);
      const qMaxW = Number(state.quoteWidth) || 760;
      const alignMode = state.quoteAlign || "justify";
      const totalH = Math.max(0, rawLines.length - 1) * qLineH;
      const firstY =
        poemCenterY -
        totalH / 2 +
        qSize * 0.32 +
        Number(state.quoteOffsetY || 0);

      ctx.textAlign = "right";
      ctx.direction = "rtl";

      rawLines.forEach((lineObj, vIdx) => {
        const words = lineObj.text.split(/\s+/).filter(Boolean);
        const lineY = firstY + vIdx * qLineH;
        const styledWords = words.map((w, wordIdx) => {
          const key = `${lineObj.origIdx}_${wordIdx}`;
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
            fillColor: resolveWordColor(wStyle, mainInkColor, highlightColor)
          };
        });

        const totalW = styledWords.reduce((s, it) => s + it.width, 0);
        let sp = qSize * 0.28;
        let curX = (W + qMaxW) / 2;

        if (alignMode === "center") {
          curX = (W + totalW + Math.max(0, styledWords.length - 1) * sp) / 2;
        } else if (alignMode === "justify" && styledWords.length > 1) {
          sp = Math.min(qSize * 0.85, Math.max(qSize * 0.14, (qMaxW - totalW) / (styledWords.length - 1)));
          curX = (W + totalW + (styledWords.length - 1) * sp) / 2;
        }

        styledWords.forEach((sw) => {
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
          curX -= sw.width + sp;
        });
      });

      poemBottomY = firstY + totalH;
      if (state.poet && state.poet.trim()) {
        drawUniversalPoetAttribution(
          ctx,
          targetCanvas,
          state,
          poemBottomY + qSize * 0.9,
          alignMode,
          W / 2,
          qMaxW
        );
        poemBottomY += qSize;
      }
    }
  }

  if (hasBody) {
    const bodyStartY =
      surface.mode !== "single"
        ? surface.topCardY + surface.topCardH + 125 + Number(state.bodyOffsetY || 0)
        : Math.max(poemBottomY + 56, Math.round(H * 0.74)) + Number(state.bodyOffsetY || 0);
    drawUniversalBodyParagraph(ctx, targetCanvas, state, W / 2, bodyStartY);
  }

  drawUniversalBookStamp(ctx, targetCanvas, state, loadedImages, W / 2, H - 470, mainInkColor);
  drawUniversalParallelAndQuadExtras(ctx, targetCanvas, state, loadedImages, W, H);

  const footerCenterY =
    surface.mode !== "single" ? surface.bottomCardBottom - 96 : H - 96;

  drawUniversalFooterSignature(
    ctx,
    targetCanvas,
    state,
    loadedImages,
    W,
    footerCenterY,
    mainInkColor,
    highlightColor
  );

  drawUniversalOrnamentsAndCopyright(ctx, state, W, H, surface);
}
