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
 * مسار الرسم الخاص بالقالب الخامس (مقتبسات الكتب: «الداء والدواء») مع دعم كافة المزايا الموحّدة
 */
export function renderTemplate5(ctx, targetCanvas, state, loadedImages, scaleFactor, W, H) {
  const surface = drawUniversalSurface(ctx, state, loadedImages, scaleFactor, W, H);
  drawPositionedLogoGroup(ctx, targetCanvas, state, loadedImages, scaleFactor, W, H, 88, 76);

  const headerBaseY = surface.mode !== "single" ? surface.topCardY + 86 : 152;
  const headerRes = drawUniversalTopHeader(ctx, targetCanvas, state, loadedImages, W, headerBaseY);

  const fallbackHl = state.t6HighlightColor || "#991B1B";
  let cursorTopY = headerRes.drawn ? headerRes.bottomY + 46 : 248;

  // دعم العنوان الرئيسي أو أبيات الشعر أو الشطرين الاختيارية في القالب الخامس أيضاً
  if (state.showQuoteSection) {
    if (state.hemistichMode) {
      const hemCenterY =
        surface.mode !== "single" ? surface.topCardY + surface.topCardH * 0.48 : cursorTopY + 70;
      const hemRes = drawUniversalHemistichPoem(
        ctx,
        targetCanvas,
        state,
        W / 2,
        hemCenterY,
        surface.cardW - 80
      );
      cursorTopY = hemRes.bottomY + 64;
    } else {
      const qLines = (state.quoteText || "")
        .split("\n")
        .map((l, origIdx) => ({ text: l.trim(), origIdx }))
        .filter((it) => Boolean(it.text));

      if (qLines.length > 0) {
        const qSize = Number(state.quoteSize) || 58;
        const qLineH = qSize * Number(state.quoteLineHeight || 1.45);
        const qMaxW = Number(state.quoteWidth) || 860;
        const alignMode = state.quoteAlign || "center";
        const qStartBase =
          surface.mode !== "single"
            ? surface.topCardY +
              surface.topCardH * 0.45 -
              ((qLines.length - 1) * qLineH) / 2 +
              qSize * 0.3
            : cursorTopY + Number(state.quoteOffsetY || 0);

        ctx.textAlign = "right";
        ctx.direction = "rtl";

        qLines.forEach((lineObj, vIdx) => {
          const words = lineObj.text.split(/\s+/).filter(Boolean);
          const lineY = qStartBase + vIdx * qLineH;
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
              fillColor: resolveWordColor(wStyle, state.quoteTextColor, fallbackHl)
            };
          });

          const totalW = styledWords.reduce((s, it) => s + it.width, 0);
          let sp = qSize * 0.25;
          let curX = (W + qMaxW) / 2;

          if (alignMode === "center") {
            const lineW = totalW + Math.max(0, styledWords.length - 1) * sp;
            curX = (W + lineW) / 2;
          } else if (alignMode === "justify" && styledWords.length > 1) {
            sp = Math.min(qSize * 0.68, Math.max(qSize * 0.16, (qMaxW - totalW) / (styledWords.length - 1)));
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

        let afterQuoteY = qStartBase + (qLines.length - 1) * qLineH;
        if (state.poet && state.poet.trim()) {
          drawUniversalPoetAttribution(
            ctx,
            targetCanvas,
            state,
            afterQuoteY + qSize * 0.9,
            alignMode,
            W / 2,
            qMaxW
          );
          afterQuoteY += qSize * 1.1;
        }
        cursorTopY = afterQuoteY + 72;
      }
    }
  }

  const bodyStartY =
    surface.mode !== "single"
      ? surface.topCardY + surface.topCardH + 125 + Number(state.bodyOffsetY || 0)
      : cursorTopY + Number(state.bodyOffsetY || 0);

  drawUniversalBodyParagraph(ctx, targetCanvas, state, W / 2, bodyStartY);

  drawUniversalBookStamp(
    ctx,
    targetCanvas,
    state,
    loadedImages,
    357,
    H - 511,
    state.bodyTextColor
  );

  drawUniversalParallelAndQuadExtras(ctx, targetCanvas, state, loadedImages, W, H);

  drawUniversalFooterSignature(
    ctx,
    targetCanvas,
    state,
    loadedImages,
    W,
    H - 88,
    state.bodyTextColor,
    fallbackHl
  );

  drawUniversalOrnamentsAndCopyright(ctx, state, W, H, surface);
}
