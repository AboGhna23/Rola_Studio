import { applyContextFontWithFeatures } from "./fontLoader.js";

export function hexToRgba(hex, alpha = 1) {
  if (!hex) return `rgba(56, 189, 248, ${alpha})`;
  const clean = hex.replace("#", "").trim();
  const r = parseInt(clean.substring(0, 2), 16) || 0;
  const g = parseInt(clean.substring(2, 4), 16) || 0;
  const b = parseInt(clean.substring(4, 6), 16) || 0;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function drawRoundedRectPath(ctx, x, y, w, h, rTl, rTr, rBr, rBl) {
  ctx.beginPath();
  ctx.moveTo(x + rTl, y);
  ctx.lineTo(x + w - rTr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rTr);
  ctx.lineTo(x + w, y + h - rBr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rBr, y + h);
  ctx.lineTo(x + rBl, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rBl);
  ctx.lineTo(x, y + rTl);
  ctx.quadraticCurveTo(x, y, x + rTl, y);
  ctx.closePath();
}

export function drawTintedMask(ctx, img, x, y, w, h, colorHex) {
  if (!img) return;
  const srcW = img.naturalWidth || img.width || 0;
  const srcH = img.naturalHeight || img.height || 0;
  if (srcW === 0 || srcH === 0) return;

  const off = document.createElement("canvas");
  off.width = Math.max(1, Math.round(w));
  off.height = Math.max(1, Math.round(h));
  const octx = off.getContext("2d");

  octx.drawImage(img, 0, 0, off.width, off.height);
  octx.globalCompositeOperation = "source-in";
  octx.fillStyle = colorHex;
  octx.fillRect(0, 0, off.width, off.height);

  ctx.drawImage(off, x, y, w, h);
}

let parchmentPatternCanvas = null;

export function getParchmentPattern(ctx) {
  if (!parchmentPatternCanvas) {
    const pCan = document.createElement("canvas");
    pCan.width = 180;
    pCan.height = 180;
    const pCtx = pCan.getContext("2d");
    const imgData = pCtx.createImageData(180, 180);
    const d = imgData.data;
    let seed = 1337;
    for (let i = 0; i < d.length; i += 4) {
      seed = (seed * 16807) % 2147483647;
      const v = (seed & 255) > 128 ? 195 : 115;
      d[i] = v;
      d[i + 1] = v - 5;
      d[i + 2] = v - 12;
      d[i + 3] = 9;
    }
    pCtx.putImageData(imgData, 0, 0);
    parchmentPatternCanvas = pCan;
  }
  return ctx.createPattern(parchmentPatternCanvas, "repeat");
}

export function drawTopSquareDiamondOrnament(ctx, centerX, centerY, size, colorFill) {
  const half = size / 2;
  const r = size * 0.16;
  ctx.save();
  ctx.fillStyle = colorFill;
  drawRoundedRectPath(ctx, centerX - half, centerY - half, size, size, r, r, r, r);
  const d = half * 0.78;
  ctx.moveTo(centerX, centerY - d);
  ctx.lineTo(centerX - d, centerY);
  ctx.lineTo(centerX, centerY + d);
  ctx.lineTo(centerX + d, centerY);
  ctx.closePath();
  ctx.fill("evenodd");
  ctx.restore();
}

export function drawBottomBowtieOrnament(ctx, centerX, centerY, width, height, colorFill) {
  const hw = width / 2;
  const hh = height / 2;
  ctx.save();
  ctx.fillStyle = colorFill;

  ctx.beginPath();
  ctx.moveTo(centerX + hw, centerY - hh);
  ctx.lineTo(centerX + hw, centerY + hh);
  ctx.lineTo(centerX, centerY);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(centerX - hw, centerY - hh);
  ctx.lineTo(centerX - hw, centerY + hh);
  ctx.lineTo(centerX, centerY);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export function drawThreeDiamondsOrnament(ctx, startLeftX, centerY, radius, gap, colorFill) {
  ctx.save();
  ctx.fillStyle = colorFill;
  for (let i = 0; i < 3; i++) {
    const cx = startLeftX + i * gap;
    ctx.beginPath();
    ctx.moveTo(cx, centerY - radius);
    ctx.lineTo(cx + radius, centerY);
    ctx.lineTo(cx, centerY + radius);
    ctx.lineTo(cx - radius, centerY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawTopImageArea(ctx, state, loadedImages, scaleFactor, clipPathFn, areaX, areaY, areaW, areaH) {
  ctx.save();
  clipPathFn();
  ctx.clip();

  ctx.fillStyle = state.topCardColor;
  ctx.fillRect(areaX, areaY, areaW, areaH);

  const img = loadedImages.topCardBg;
  if (img && img.naturalWidth > 0) {
    const zoom = Math.max(1, Number(state.topCardImgZoom ?? 100) / 100);
    const coverScale = Math.max(areaW / img.naturalWidth, areaH / img.naturalHeight) * zoom;
    const dw = img.naturalWidth * coverScale;
    const dh = img.naturalHeight * coverScale;
    const overflowX = dw - areaW;
    const overflowY = dh - areaH;
    const offX = (Number(state.topCardImgX ?? 0) / 100) * (overflowX / 2);
    const offY = (Number(state.topCardImgY ?? 0) / 100) * (overflowY / 2);
    const dx = areaX - overflowX / 2 + offX;
    const dy = areaY - overflowY / 2 + offY;

    const filters = [
      `brightness(${Number(state.topCardImgBrightness ?? 100)}%)`,
      `contrast(${Number(state.topCardImgContrast ?? 100)}%)`,
      `saturate(${Number(state.topCardImgSaturation ?? 100)}%)`
    ];
    const blurPx = Number(state.topCardImgBlur ?? 0);
    if (blurPx > 0) filters.push(`blur(${blurPx * scaleFactor}px)`);
    const warmth = Number(state.topCardImgWarmth ?? 0);
    if (warmth > 0) filters.push(`sepia(${Math.min(100, warmth)}%)`);
    if (warmth < 0) filters.push(`hue-rotate(${warmth * 0.4}deg)`);
    ctx.filter = filters.join(" ");

    const bleed = blurPx > 0 ? blurPx * 2 : 0;
    ctx.drawImage(img, dx - bleed, dy - bleed, dw + bleed * 2, dh + bleed * 2);
    ctx.filter = "none";

    const ov = Number(state.topCardOverlay ?? 42) / 100;
    if (ov > 0) {
      const hex = (state.topCardColor || "#142857").replace("#", "");
      const r = parseInt(hex.substring(0, 2), 16) || 0;
      const g = parseInt(hex.substring(2, 4), 16) || 0;
      const b = parseInt(hex.substring(4, 6), 16) || 0;
      if (state.topCardOverlayGradient) {
        const grad = ctx.createLinearGradient(0, areaY, 0, areaY + areaH);
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${(ov * 0.35).toFixed(2)})`);
        grad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, ${(ov * 0.85).toFixed(2)})`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, ${Math.min(1, ov * 1.1).toFixed(2)})`);
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${ov.toFixed(2)})`;
      }
      ctx.fillRect(areaX, areaY, areaW, areaH);
    }
  }
  ctx.restore();
}

function normalizeLogoMode(mode) {
  if (mode === "wadaq-mask") return "rola-mask";
  return mode;
}

function measureSingleLogoEntry(ctx, targetCanvas, state, loadedImages, entry) {
  const mode = normalizeLogoMode(entry.mode);
  const sc = (Number(entry.scale) || 100) / 100;

  if (mode === "rola-mask" && loadedImages.rolaMask) {
    const nw = loadedImages.rolaMask.naturalWidth || 889;
    const nh = loadedImages.rolaMask.naturalHeight || 696;
    const w = 104 * sc;
    const h = w * (nh / nw);
    return { ...entry, mode, w, h };
  }
  if (mode === "abdulghani-mask" && loadedImages.abdulghaniMask) {
    const nw = loadedImages.abdulghaniMask.naturalWidth || 1358;
    const nh = loadedImages.abdulghaniMask.naturalHeight || 570;
    const w = 166 * sc;
    const h = w * (nh / nw);
    return { ...entry, mode, w, h };
  }
  if (mode === "rola-sky" && loadedImages.rolaSkyBadge) {
    const w = 84 * sc;
    const h = 84 * sc;
    return { ...entry, mode, w, h };
  }
  if (mode === "custom-text" && entry.text && entry.text.trim()) {
    const fontSize = Math.round(56 * sc);
    applyContextFontWithFeatures(ctx, targetCanvas, "700", fontSize, state.quoteFont, '"ss01" 1, "salt" 1');
    const w = Math.max(20, ctx.measureText(entry.text.trim()).width);
    const h = fontSize * 0.82;
    return { ...entry, mode, w, h, fontSize };
  }
  if (mode === "custom-image" && entry.imgObj) {
    const aspect = entry.imgObj.naturalHeight / entry.imgObj.naturalWidth;
    const w = 130 * sc;
    const h = w * aspect;
    return { ...entry, mode, w, h };
  }
  return null;
}

function drawSingleMeasuredLogo(ctx, targetCanvas, state, loadedImages, m, lx, ly, rightX) {
  if (m.mode === "rola-mask" && loadedImages.rolaMask) {
    drawTintedMask(ctx, loadedImages.rolaMask, lx, ly, m.w, m.h, m.color);
  } else if (m.mode === "abdulghani-mask" && loadedImages.abdulghaniMask) {
    drawTintedMask(ctx, loadedImages.abdulghaniMask, lx, ly, m.w, m.h, m.color);
  } else if (m.mode === "rola-sky" && loadedImages.rolaSkyBadge) {
    ctx.drawImage(loadedImages.rolaSkyBadge, lx, ly, m.w, m.h);
  } else if (m.mode === "custom-text") {
    applyContextFontWithFeatures(ctx, targetCanvas, "700", m.fontSize, state.quoteFont, '"ss01" 1, "salt" 1');
    ctx.fillStyle = m.color;
    ctx.textAlign = "right";
    ctx.fillText(m.text.trim(), rightX, ly + m.h * 0.86);
  } else if (m.mode === "custom-image" && m.imgObj) {
    ctx.drawImage(m.imgObj, lx, ly, m.w, m.h);
  }
}

/**
 * قياس العرض الكلي لمجموعة الشعارات ليتم تموضعها بدقة (أعلى اليمين / أعلى الوسط / أعلى اليسار / أسفل الوسط)
 */
export function measureLogoGroupWidth(ctx, targetCanvas, state, loadedImages) {
  const activeLogoEntries = [];
  const primaryColor = state.logoColor || "#1A3673";
  const primaryScale = Number(state.logoScale) || 100;

  if (state.logoMode === "rola-abdulghani-dual") {
    activeLogoEntries.push(
      { mode: "rola-mask", scale: primaryScale, color: primaryColor },
      { mode: "abdulghani-mask", scale: primaryScale, color: primaryColor }
    );
  } else if (state.logoMode && state.logoMode !== "none") {
    activeLogoEntries.push({
      mode: normalizeLogoMode(state.logoMode),
      scale: primaryScale,
      text: state.logoText || "رولا",
      color: primaryColor,
      imgObj: loadedImages.customLogo
    });
  }

  if (Array.isArray(state.extraLogos)) {
    state.extraLogos.forEach((ex) => {
      if (ex && ex.mode && ex.mode !== "none") {
        activeLogoEntries.push({
          mode: normalizeLogoMode(ex.mode),
          scale: Number(ex.scale) || 100,
          text: ex.text || "عبدالغني",
          color: ex.color || primaryColor,
          imgObj: (loadedImages.extraLogos && loadedImages.extraLogos[ex.id]) || null
        });
      }
    });
  }

  if (activeLogoEntries.length === 0) return 0;

  const measuredLogos = activeLogoEntries
    .map((entry) => measureSingleLogoEntry(ctx, targetCanvas, state, loadedImages, entry))
    .filter(Boolean);
  if (measuredLogos.length === 0) return 0;

  const divGap = Number(state.logoDividerGap ?? 24);
  const divThick = Number(state.logoDividerThickness ?? 2.5);
  const totalLogosW = measuredLogos.reduce((s, item) => s + item.w, 0);
  const totalDividersW =
    measuredLogos.length > 1 ? (measuredLogos.length - 1) * (divGap * 2 + divThick) : 0;
  return totalLogosW + totalDividersW;
}

/**
 * رسم مجموعة الشعارات في أي موضع يختاره المستخدم في أي قالب (أعلى اليمين، أعلى الوسط، أعلى اليسار، أسفل الوسط)
 */
export function drawPositionedLogoGroup(
  ctx,
  targetCanvas,
  state,
  loadedImages,
  scaleFactor,
  W,
  H,
  defaultTopY = 122,
  defaultRightMargin = 96
) {
  const groupW = measureLogoGroupWidth(ctx, targetCanvas, state, loadedImages);
  if (groupW <= 0) return;

  const pos = state.logoPosition || "top-right";
  const offX = Number(state.logoOffsetX || 0);
  const offY = Number(state.logoOffsetY || 0);

  let rightX = W - defaultRightMargin + offX;
  let centerY = defaultTopY + offY;

  if (pos === "top-center") {
    rightX = (W + groupW) / 2 + offX;
    centerY = defaultTopY + offY;
  } else if (pos === "top-left") {
    rightX = defaultRightMargin + groupW + offX;
    centerY = defaultTopY + offY;
  } else if (pos === "bottom-center") {
    rightX = (W + groupW) / 2 + offX;
    centerY = H - 112 + offY;
  }

  drawTopRightLogoGroup(ctx, targetCanvas, state, loadedImages, scaleFactor, rightX, centerY);
}

/**
 * رسم مجموعة الشعارات العلوية (يدعم ثنائي رولا | عبدالغني + الشعار السماوي + الشعارات الإضافية + الإطار والظل)
 */
export function drawTopRightLogoGroup(ctx, targetCanvas, state, loadedImages, scaleFactor, logoRightX, centerY) {
  const activeLogoEntries = [];
  const primaryColor = state.logoColor || "#1A3673";
  const primaryScale = Number(state.logoScale) || 100;

  if (state.logoMode === "rola-abdulghani-dual") {
    activeLogoEntries.push(
      { mode: "rola-mask", scale: primaryScale, color: primaryColor },
      { mode: "abdulghani-mask", scale: primaryScale, color: primaryColor }
    );
  } else if (state.logoMode && state.logoMode !== "none") {
    activeLogoEntries.push({
      mode: normalizeLogoMode(state.logoMode),
      scale: primaryScale,
      text: state.logoText || "رولا",
      color: primaryColor,
      imgObj: loadedImages.customLogo
    });
  }

  if (Array.isArray(state.extraLogos)) {
    state.extraLogos.forEach((ex) => {
      if (ex && ex.mode && ex.mode !== "none") {
        activeLogoEntries.push({
          mode: normalizeLogoMode(ex.mode),
          scale: Number(ex.scale) || 100,
          text: ex.text || "عبدالغني",
          color: ex.color || primaryColor,
          imgObj: (loadedImages.extraLogos && loadedImages.extraLogos[ex.id]) || null
        });
      }
    });
  }

  if (activeLogoEntries.length === 0) return;

  const shadowTarget = state.logoShadowTarget || "none";
  const applyLogoShadow = (targetType) => {
    if (shadowTarget === targetType || shadowTarget === "both") {
      const hex = (state.logoShadowColor || "#000000").replace("#", "");
      const rVal = parseInt(hex.substring(0, 2), 16) || 0;
      const gVal = parseInt(hex.substring(2, 4), 16) || 0;
      const bVal = parseInt(hex.substring(4, 6), 16) || 0;
      const alpha = (Number(state.logoShadowStrength ?? 38) / 100) * 0.85;
      ctx.shadowColor = `rgba(${rVal}, ${gVal}, ${bVal}, ${alpha.toFixed(2)})`;
      ctx.shadowBlur = Number(state.logoShadowBlur ?? 18) * scaleFactor;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = Number(state.logoShadowOffsetY ?? 8) * scaleFactor;
    } else {
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
    }
  };

  const measuredLogos = activeLogoEntries
    .map((entry) => measureSingleLogoEntry(ctx, targetCanvas, state, loadedImages, entry))
    .filter(Boolean);

  if (measuredLogos.length === 0) return;

  const divGap = Number(state.logoDividerGap ?? 24);
  const divThick = Number(state.logoDividerThickness ?? 2.5);
  const divLen = Number(state.logoDividerLength ?? 52);

  const totalLogosW = measuredLogos.reduce((s, item) => s + item.w, 0);
  const totalDividersW =
    measuredLogos.length > 1 ? (measuredLogos.length - 1) * (divGap * 2 + divThick) : 0;
  const groupTotalW = totalLogosW + totalDividersW;
  const maxLogoH = Math.max(
    ...measuredLogos.map((m) => m.h),
    measuredLogos.length > 1 ? divLen : 0
  );

  if (state.logoBgEnabled) {
    const pad = Number(state.logoBgPadding) || 0;
    const padX = pad * 1.25;
    const padY = pad * 0.85;
    const bx = logoRightX - groupTotalW - padX;
    const by = centerY - maxLogoH / 2 - padY;
    const bw = groupTotalW + padX * 2;
    const bh = maxLogoH + padY * 2;
    const maxR = Math.min(bw, bh) / 2;
    const r = (Number(state.logoBgRadius) / 100) * maxR;

    ctx.save();
    applyLogoShadow("frame");
    const bgHex = (state.logoBgColor || "#142857").replace("#", "");
    const br = parseInt(bgHex.substring(0, 2), 16) || 0;
    const bg = parseInt(bgHex.substring(2, 4), 16) || 0;
    const bb = parseInt(bgHex.substring(4, 6), 16) || 0;
    const bgAlpha = Math.min(1, Math.max(0.01, Number(state.logoBgOpacity ?? 100) / 100));
    ctx.fillStyle = `rgba(${br}, ${bg}, ${bb}, ${bgAlpha.toFixed(2)})`;
    drawRoundedRectPath(ctx, bx, by, bw, bh, r, r, r, r);
    ctx.fill();
    ctx.restore();
  }

  let currentRightX = logoRightX;
  measuredLogos.forEach((m, idx) => {
    const lx = currentRightX - m.w;
    const ly = centerY - m.h / 2;

    ctx.save();
    applyLogoShadow("logo");
    drawSingleMeasuredLogo(ctx, targetCanvas, state, loadedImages, m, lx, ly, currentRightX);
    ctx.restore();

    currentRightX -= m.w;

    if (idx < measuredLogos.length - 1) {
      const lineX = currentRightX - divGap - divThick / 2;
      const lineTopY = centerY - divLen / 2;
      const lineBotY = centerY + divLen / 2;

      ctx.save();
      applyLogoShadow("logo");
      ctx.strokeStyle = state.logoDividerColor || state.t6HighlightColor || primaryColor;
      ctx.lineWidth = divThick;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(lineX, lineTopY);
      ctx.lineTo(lineX, lineBotY);
      ctx.stroke();
      ctx.restore();

      currentRightX -= divGap * 2 + divThick;
    }
  });
}

/**
 * رسم ختم الهوية متمركزاً أفقياً في منتصف اللوحة (للقالب ٧ والقالب ٨ والتوقيع السفلي)
 */
export function drawCenteredBrandLockup(
  ctx,
  targetCanvas,
  state,
  loadedImages,
  mode,
  centerX,
  centerY,
  scalePct,
  inkColor,
  dividerColor
) {
  const normMode = normalizeLogoMode(mode);
  const sc = (Number(scalePct) || 100) / 100;

  if (normMode === "rola-abdulghani-dual" && loadedImages.rolaMask && loadedImages.abdulghaniMask) {
    const rImg = loadedImages.rolaMask;
    const aImg = loadedImages.abdulghaniMask;
    const rw = 98 * sc;
    const rh = rw * (rImg.naturalHeight / rImg.naturalWidth);
    const aw = 158 * sc;
    const ah = aw * (aImg.naturalHeight / aImg.naturalWidth);
    const gap = 22 * sc;
    const barW = Math.max(2, 3 * sc);
    const totalW = rw + gap + barW + gap + aw;

    const rightStart = centerX + totalW / 2;
    // يمين: رولا
    drawTintedMask(ctx, rImg, rightStart - rw, centerY - rh * 0.52, rw, rh, inkColor);

    // فاصل عمودي أنيق
    const barX = rightStart - rw - gap - barW / 2;
    const barHalf = 22 * sc;
    ctx.save();
    ctx.strokeStyle = dividerColor || inkColor;
    ctx.lineWidth = barW;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(barX, centerY - barHalf);
    ctx.lineTo(barX, centerY + barHalf);
    ctx.stroke();
    ctx.restore();

    // يسار: عبدالغني
    const leftStart = barX - barW / 2 - gap - aw;
    drawTintedMask(ctx, aImg, leftStart, centerY - ah * 0.5, aw, ah, inkColor);
    return;
  }

  if (normMode === "rola-mask" && loadedImages.rolaMask) {
    const img = loadedImages.rolaMask;
    const lw = 122 * sc;
    const lh = lw * (img.naturalHeight / img.naturalWidth);
    drawTintedMask(ctx, img, centerX - lw / 2, centerY - lh / 2, lw, lh, inkColor);
    return;
  }

  if (normMode === "abdulghani-mask" && loadedImages.abdulghaniMask) {
    const img = loadedImages.abdulghaniMask;
    const lw = 188 * sc;
    const lh = lw * (img.naturalHeight / img.naturalWidth);
    drawTintedMask(ctx, img, centerX - lw / 2, centerY - lh / 2, lw, lh, inkColor);
    return;
  }

  if (normMode === "rola-sky" && loadedImages.rolaSkyBadge) {
    const lw = 96 * sc;
    ctx.drawImage(loadedImages.rolaSkyBadge, centerX - lw / 2, centerY - lw / 2, lw, lw);
    return;
  }

  if (normMode === "custom-image" && loadedImages.customLogo) {
    const img = loadedImages.customLogo;
    const lw = 160 * sc;
    const lh = lw * (img.naturalHeight / img.naturalWidth);
    ctx.drawImage(img, centerX - lw / 2, centerY - lh / 2, lw, lh);
    return;
  }

  if (normMode === "custom-text" && state.logoText && state.logoText.trim()) {
    ctx.save();
    ctx.direction = "rtl";
    ctx.textAlign = "center";
    ctx.fillStyle = inkColor;
    applyContextFontWithFeatures(ctx, targetCanvas, "700", Math.round(46 * sc), state.quoteFont, '"liga" 1');
    ctx.fillText(state.logoText.trim(), centerX, centerY + 14 * sc);
    ctx.restore();
  }
}
