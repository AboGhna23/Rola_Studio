import {
  SINGLE_WEIGHT_FONTS,
  DUAL_WEIGHT_FONTS,
  RARE_CDN_FONTS,
  DIRECT_REMOTE_FONTS
} from "../data/fontsCatalog.js";

let measureCanvas = null;
let measureCtx = null;
let fontPreloadContainer = null;
let fontToggleBit = 0;

function ensureMeasurementDom() {
  if (!measureCanvas) {
    measureCanvas = document.createElement("canvas");
    measureCanvas.width = 2000;
    measureCanvas.height = 400;
    measureCanvas.dir = "rtl";
    measureCanvas.style.cssText =
      "position:fixed; left:-9999px; top:-9999px; visibility:hidden; pointer-events:none;";
    document.body.appendChild(measureCanvas);
    measureCtx = measureCanvas.getContext("2d");
  }
  if (!fontPreloadContainer) {
    fontPreloadContainer = document.createElement("div");
    fontPreloadContainer.style.cssText =
      "position:fixed; left:-9999px; top:-9999px; visibility:hidden; pointer-events:none; opacity:0;";
    document.body.appendChild(fontPreloadContainer);
  }
}

export function getEffectiveFontWeight(fontFamily, requestedWeight) {
  const wNum = Number(requestedWeight) || 400;
  if (SINGLE_WEIGHT_FONTS.has(fontFamily)) {
    return "400";
  }
  if (DUAL_WEIGHT_FONTS.has(fontFamily)) {
    return wNum >= 600 ? "700" : "400";
  }
  return String(requestedWeight || "400");
}

export function applyContextFontWithFeatures(ctx, canvasEl, weight, sizePx, fontFamily, featureSettings) {
  if (canvasEl.style.fontFeatureSettings !== featureSettings) {
    canvasEl.style.fontFeatureSettings = featureSettings;
  }
  const effWeight = getEffectiveFontWeight(fontFamily, weight);
  fontToggleBit = 1 - fontToggleBit;
  const pad = fontToggleBit ? " " : "  ";
  ctx.font = `${effWeight}${pad}${sizePx}px "${fontFamily}", serif`;
}

const loadedRemoteFamilies = new Set();

export async function loadAndNormalizeRareFont(familyName) {
  if (loadedRemoteFamilies.has(familyName)) return;

  if (DIRECT_REMOTE_FONTS[familyName]) {
    loadedRemoteFamilies.add(familyName);
    try {
      const face = new FontFace(familyName, `url("${DIRECT_REMOTE_FONTS[familyName]}")`, {
        weight: "100 900",
        style: "normal"
      });
      await face.load();
      document.fonts.add(face);
    } catch (e) {
      console.warn("Could not load direct remote font:", familyName, e);
    }
    return;
  }

  const cssUrl = RARE_CDN_FONTS[familyName];
  if (!cssUrl) return;
  loadedRemoteFamilies.add(familyName);

  try {
    const baseUrl = cssUrl.substring(0, cssUrl.lastIndexOf("/") + 1);
    const res = await fetch(cssUrl);
    if (!res.ok) return;
    const cssText = await res.text();

    const urlMatches = [...cssText.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/gi)];
    const fontUrls = [];
    for (const m of urlMatches) {
      const rawUrl = m[1].trim();
      if (rawUrl.startsWith("data:")) continue;
      const fullUrl = rawUrl.startsWith("http") ? rawUrl : new URL(rawUrl, baseUrl).href;
      fontUrls.push(fullUrl);
    }

    if (fontUrls.length > 0) {
      const srcList = fontUrls
        .map((u) => {
          if (u.includes(".woff2")) return `url("${u}") format("woff2")`;
          if (u.includes(".woff")) return `url("${u}") format("woff")`;
          if (u.includes(".otf")) return `url("${u}") format("opentype")`;
          return `url("${u}") format("truetype")`;
        })
        .join(", ");

      const styleEl = document.createElement("style");
      styleEl.textContent = `
        @font-face {
          font-family: "${familyName}";
          src: ${srcList};
          font-weight: 100 900;
          font-style: normal;
          font-display: block;
        }
      `;
      document.head.appendChild(styleEl);

      for (const u of fontUrls) {
        if (/\.(woff2?|ttf|otf)(\?|$)/i.test(u)) {
          try {
            const face = new FontFace(familyName, `url("${u}")`, {
              weight: "100 900",
              style: "normal"
            });
            await face.load();
            document.fonts.add(face);
            break;
          } catch {
            // Try next URL
          }
        }
      }
    }
  } catch (err) {
    console.warn("Failed normalizing rare font CSS:", familyName, err);
  }
}

const activatedPreloadSpans = new Set();

export async function ensureFontLoaded(fontFamily, weight = "400") {
  if (!fontFamily) return;
  ensureMeasurementDom();

  await loadAndNormalizeRareFont(fontFamily);

  const effWeight = getEffectiveFontWeight(fontFamily, weight);
  const spanKey = `${fontFamily}__${effWeight}`;

  if (!activatedPreloadSpans.has(spanKey)) {
    activatedPreloadSpans.add(spanKey);
    const span = document.createElement("span");
    span.style.fontFamily = `"${fontFamily}"`;
    span.style.fontWeight = String(effWeight);
    span.textContent = "أبجد هوز حطي كلمن وكيف أغفى";
    fontPreloadContainer.appendChild(span);
  }

  if (document.fonts && document.fonts.load) {
    try {
      await Promise.all([
        document.fonts.load(`${effWeight} 48px "${fontFamily}"`),
        document.fonts.load(`400 48px "${fontFamily}"`),
        document.fonts.load(`700 48px "${fontFamily}"`)
      ]);
    } catch {
      // Ignore fallback errors
    }
  }
}

export const FOOTNOTE_MARKER_REGEX = /^([^(]+)(\([٠-٩0-9]+\))(.*)$/;

export function measureStyledWordWidth(
  wordText,
  weight,
  sizePx,
  fontFamily,
  featureSettings,
  enableFootnotes = false
) {
  ensureMeasurementDom();
  if (enableFootnotes) {
    const fnMatch = wordText.match(FOOTNOTE_MARKER_REGEX);
    if (fnMatch) {
      applyContextFontWithFeatures(measureCtx, measureCanvas, weight, sizePx, fontFamily, featureSettings);
      const w1 = measureCtx.measureText(fnMatch[1]).width;
      const w3 = fnMatch[3] ? measureCtx.measureText(fnMatch[3]).width : 0;
      const supSize = Math.round(sizePx * 0.62);
      applyContextFontWithFeatures(measureCtx, measureCanvas, weight, supSize, fontFamily, featureSettings);
      const w2 = measureCtx.measureText(fnMatch[2]).width;
      return w1 + w2 + w3;
    }
  }
  applyContextFontWithFeatures(measureCtx, measureCanvas, weight, sizePx, fontFamily, featureSettings);
  return measureCtx.measureText(wordText).width;
}

export function drawWordWithFootnoteSuperscript(
  ctx,
  targetCanvas,
  wordText,
  rightX,
  lineY,
  weight,
  sizePx,
  fontFamily,
  featureSettings
) {
  const fnMatch = wordText.match(FOOTNOTE_MARKER_REGEX);
  if (!fnMatch) {
    applyContextFontWithFeatures(ctx, targetCanvas, weight, sizePx, fontFamily, featureSettings);
    ctx.fillText(wordText, rightX, lineY);
    return;
  }
  applyContextFontWithFeatures(ctx, targetCanvas, weight, sizePx, fontFamily, featureSettings);
  ctx.fillText(fnMatch[1], rightX, lineY);
  const w1 = ctx.measureText(fnMatch[1]).width;

  const supSize = Math.round(sizePx * 0.62);
  applyContextFontWithFeatures(ctx, targetCanvas, weight, supSize, fontFamily, featureSettings);
  ctx.fillText(fnMatch[2], rightX - w1, lineY - sizePx * 0.34);
  const w2 = ctx.measureText(fnMatch[2]).width;

  if (fnMatch[3]) {
    applyContextFontWithFeatures(ctx, targetCanvas, weight, sizePx, fontFamily, featureSettings);
    ctx.fillText(fnMatch[3], rightX - w1 - w2, lineY);
  }
}
