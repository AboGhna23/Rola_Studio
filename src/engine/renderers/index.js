import { renderTemplate1 } from "./renderTemplate1.js";
import { renderTemplate5 } from "./renderTemplate5.js";
import { renderTemplate6 } from "./renderTemplate6.js";
import { renderTemplate7 } from "./renderTemplate7.js";
import { renderTemplate8 } from "./renderTemplate8.js";
import { renderTwoCards } from "./renderTwoCards.js";

export function getArtboardDimensions(state) {
  const ar = state?.canvasAspectRatio;
  if (ar === "square") return { W: 1080, H: 1080 };
  if (ar === "portrait") return { W: 1080, H: 1350 };
  if (ar === "parchment") return { W: 1080, H: 1560 };
  if (ar === "story") return { W: 1080, H: 1920 };

  if (state?.activeTemplateId === "8") {
    const t8Ar = state.t8AspectRatio || "parchment";
    if (t8Ar === "square") return { W: 1080, H: 1080 };
    if (t8Ar === "portrait") return { W: 1080, H: 1350 };
    if (t8Ar === "story") return { W: 1080, H: 1920 };
    return { W: 1080, H: 1560 };
  }
  if (state?.activeTemplateId === "7") {
    const t7Ar = state.t7AspectRatio || "square";
    if (t7Ar === "portrait") return { W: 1080, H: 1350 };
    if (t7Ar === "story") return { W: 1080, H: 1920 };
    return { W: 1080, H: 1080 };
  }
  if (state?.activeTemplateId === "1" || state?.activeTemplateId === "6") {
    return { W: 1080, H: 1350 };
  }
  if (state?.activeTemplateId === "5") {
    return { W: 1080, H: 1080 };
  }
  return { W: 1080, H: 1920 };
}

/**
 * الدالة الرئيسية الموحدة لرسم أي قالب على Canvas بأي معامل دقة (1x أو 2x أو Ultra 4K)
 */
export function renderDesignToCanvas(targetCanvas, state, loadedImages, scaleFactor = 1) {
  if (!targetCanvas || !state) return;
  const { W, H } = getArtboardDimensions(state);
  targetCanvas.width = W * scaleFactor;
  targetCanvas.height = H * scaleFactor;
  targetCanvas.dir = "rtl";

  const ctx = targetCanvas.getContext("2d");
  ctx.save();
  ctx.scale(scaleFactor, scaleFactor);
  ctx.direction = "rtl";
  ctx.textBaseline = "alphabetic";

  const tpl = String(state.activeTemplateId || "4");
  if (tpl === "1") {
    renderTemplate1(ctx, targetCanvas, state, loadedImages, scaleFactor, W, H);
  } else if (tpl === "5") {
    renderTemplate5(ctx, targetCanvas, state, loadedImages, scaleFactor, W, H);
  } else if (tpl === "6") {
    renderTemplate6(ctx, targetCanvas, state, loadedImages, scaleFactor, W, H);
  } else if (tpl === "7") {
    renderTemplate7(ctx, targetCanvas, state, loadedImages, scaleFactor, W, H);
  } else if (tpl === "8") {
    renderTemplate8(ctx, targetCanvas, state, loadedImages, scaleFactor, W, H);
  } else {
    renderTwoCards(ctx, targetCanvas, state, loadedImages, scaleFactor, W, H);
  }

  ctx.restore();
}
