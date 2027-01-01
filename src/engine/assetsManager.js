import { PRESET_BOOK_FILES } from "../data/booksCatalog.js";

export function loadImageFromSrc(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * تفريغ الخلفية البيضاء/الفاتحة تلقائياً من صورة اسم الكتاب أو الختم المرفوعة وقص الحواف الفارغة
 */
export function createCleanBookStampMask(img) {
  if (!img || !img.naturalWidth || !img.naturalHeight) return null;
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = w;
  tempCanvas.height = h;
  const tctx = tempCanvas.getContext("2d");
  tctx.drawImage(img, 0, 0, w, h);

  const imgData = tctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  let hasTransparency = false;
  for (let i = 3; i < data.length; i += 16) {
    if (data[i] < 240) {
      hasTransparency = true;
      break;
    }
  }

  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];

      let outAlpha = a;
      if (!hasTransparency) {
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        if (lum >= 242) {
          outAlpha = 0;
        } else {
          const ink = Math.min(1, Math.max(0, (242 - lum) / 185));
          outAlpha = Math.round(Math.pow(ink, 0.9) * 255);
        }
      }

      data[idx] = 0;
      data[idx + 1] = 0;
      data[idx + 2] = 0;
      data[idx + 3] = outAlpha;

      if (outAlpha > 18) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  tctx.putImageData(imgData, 0, 0);

  if (maxX <= minX || maxY <= minY) {
    return tempCanvas;
  }

  const pad = 6;
  const cx = Math.max(0, minX - pad);
  const cy = Math.max(0, minY - pad);
  const cw = Math.min(w - cx, maxX - minX + pad * 2);
  const ch = Math.min(h - cy, maxY - minY + pad * 2);

  const cropped = document.createElement("canvas");
  cropped.width = cw;
  cropped.height = ch;
  cropped.getContext("2d").drawImage(tempCanvas, cx, cy, cw, ch, 0, 0, cw, ch);
  return cropped;
}

export function downscaleImageFile(file, maxSide = 2400) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const ratio = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
        if (ratio >= 1) {
          resolve(reader.result);
          return;
        }
        const c = document.createElement("canvas");
        c.width = Math.round(img.naturalWidth * ratio);
        c.height = Math.round(img.naturalHeight * ratio);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", 0.9));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export function createEmptyLoadedImages() {
  return {
    rolaMask: null,
    abdulghaniMask: null,
    rolaSkyBadge: null,
    t1QrBadge: null,
    t1MahabbaMask: null,
    bookDaaFullMask: null,
    bookDaaTitleMask: null,
    t6BalaghaLeftMask: null,
    t6ShawqiRightMask: null,
    t6FullFooterImg: null,
    atharLogo: null,
    atharWordMask: null,
    atharFeatherMask: null,
    t8HeaderMask: null,
    t8FooterMask: null,
    t6CustomStamp: null,
    t6CustomStampMask: null,
    t5CustomStamp: null,
    t5CustomStampMask: null,
    customLogo: null,
    topCardBg: null,
    extraLogos: {},
    presetBooks: {}
  };
}

let cachedCoreAssetsPromise = null;

/**
 * تحميل جميع أقنعة وشعارات استوديو رولا وعبدالغني وملفات الكتب
 */
export function loadCoreStudioAssets() {
  if (!cachedCoreAssetsPromise) {
    cachedCoreAssetsPromise = (async () => {
      const [
        rolaMask,
        abdulghaniMask,
        rolaSkyBadge,
        t1QrBadge,
        t1MahabbaMask,
        bookDaaFullMask,
        bookDaaTitleMask,
        t6BalaghaLeftMask,
        t6ShawqiRightMask,
        t6FullFooterImg,
        atharLogo,
        atharWordMask,
        atharFeatherMask,
        t8HeaderMask,
        t8FooterMask
      ] = await Promise.all([
        loadImageFromSrc("./assets/images/masks/rola-mask.png"),
        loadImageFromSrc("./assets/images/masks/abdulghani-mask.png"),
        loadImageFromSrc("./assets/images/masks/rola-sky-badge.png"),
        loadImageFromSrc("./assets/images/masks/t1-qr-badge.png"),
        loadImageFromSrc("./assets/images/masks/t1-mahabba-mask.png"),
        loadImageFromSrc("./assets/images/masks/book-daa-full.png"),
        loadImageFromSrc("./assets/images/masks/book-daa-title-only.png"),
        loadImageFromSrc("./assets/images/masks/t6-balagha-left.png"),
        loadImageFromSrc("./assets/images/masks/t6-shawqi-right.png"),
        loadImageFromSrc("./assets/images/masks/t6-full-footer.png"),
        loadImageFromSrc("./assets/images/athar-logo.png"),
        loadImageFromSrc("./assets/images/masks/athar-word-mask.png"),
        loadImageFromSrc("./assets/images/masks/athar-feather-mask.png"),
        loadImageFromSrc("./assets/images/t8-header-mask.png"),
        loadImageFromSrc("./assets/images/t8-footer-mask.png")
      ]);

      const presetBooks = {};
      const bookKeys = Object.keys(PRESET_BOOK_FILES);
      await Promise.all(
        bookKeys.map(async (k) => {
          const url = encodeURI(`./assets/images/شعارات الكتب/المنجزة/${PRESET_BOOK_FILES[k]}`);
          presetBooks[k] = await loadImageFromSrc(url);
        })
      );

      return {
        rolaMask,
        abdulghaniMask,
        rolaSkyBadge,
        t1QrBadge,
        t1MahabbaMask,
        bookDaaFullMask: presetBooks["daa-wa-dawaa"] || bookDaaFullMask,
        bookDaaTitleMask,
        t6BalaghaLeftMask,
        t6ShawqiRightMask,
        t6FullFooterImg,
        atharLogo,
        atharWordMask,
        atharFeatherMask,
        t8HeaderMask,
        t8FooterMask,
        presetBooks
      };
    })();
  }
  return cachedCoreAssetsPromise;
}
