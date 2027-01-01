/**
 * محرك التايبوغرافي العربي والكشيدة الذكية والأحرف المرسلة وتلوين الكلمات المستقل
 */

// الحروف العربية التي تتصل بما بعدها (تقبل وضع كشيدة بعدها)
export const DUAL_JOINING = new Set([
  "ب", "ت", "ث", "ج", "ح", "خ", "س", "ش", "ص", "ض",
  "ط", "ظ", "ع", "غ", "ف", "ق", "ك", "ل", "م", "ن",
  "ه", "ي", "ئ", "پ", "چ", "ڤ", "گ"
]);

// الحروف التي تتصل بما قبلها فقط (نهاية مقطع متصل داخل الكلمة)
export const RIGHT_ONLY_JOINING = new Set([
  "ا", "أ", "إ", "آ", "ٱ", "د", "ذ", "ر", "ز", "و", "ؤ", "ة", "ى", "ء"
]);

// الحروف التي تقبل الكشيدة قبلها إذا جاءت في نهاية الكلمة أو نهاية مقطع
export const ACCEPTS_PREV_JOIN = new Set([
  ...DUAL_JOINING,
  ...RIGHT_ONLY_JOINING
]);

// الحروف التي تدعم "الحرف المرسل / الكاف المبسوطة" (ss01) في خط ثمانية
export const SWASH_ENDINGS = new Set([
  "ئ", "ب", "ت", "ث", "س", "ش", "ص", "ض", "ف", "ق", "ك", "م", "ن", "ى", "ي", "ل"
]);

// علامات التشكيل العربية
export const HARAKAT_REGEX = /[\u064B-\u065F\u0670]/g;

// رموز الفصل بين الصدر والعجز في القصائد العمودية
export const HEMISTICH_SEP_TOKEN_REGEX = /^(?:\.{2,}|\*|\||—|–)$/;

export function isHaraka(ch) {
  if (!ch) return false;
  const code = ch.charCodeAt(0);
  return (code >= 0x064b && code <= 0x065f) || code === 0x0670;
}

/**
 * استخراج اللون النهائي للكلمة:
 * إذا كانت الكلمة ملوّنة (highlight: true) تأخذ لونها المستقل (wStyle.color)،
 * أو اللون الاحتياطي المميز إن كانت من قالب قديم بدون لون مخصص، وإلا تأخذ لون النص الأساسي.
 */
export function resolveWordColor(wStyle, baseTextColor, fallbackHighlightColor = "#38BDF8") {
  if (wStyle && wStyle.highlight) {
    return wStyle.color || fallbackHighlightColor || baseTextColor;
  }
  return baseTextColor;
}

/**
 * تقسيم الكلمة العربية إلى وحدات (حرف أساسي + التشكيل التابع له)
 */
export function splitIntoGraphemes(word) {
  const units = [];
  for (let i = 0; i < word.length; i++) {
    const ch = word[i];
    if (isHaraka(ch) && units.length > 0) {
      units[units.length - 1].marks += ch;
    } else {
      units.push({ base: ch, marks: "" });
    }
  }
  return units;
}

/**
 * إيجاد أفضل موضع لإدراج الكشيدة المائلة في الكلمة وفق دليل جماليات خط ثمانية
 */
export function findBestKashidaIndex(units) {
  let lastLetterIdx = units.length - 1;
  while (lastLetterIdx >= 0 && /[،؛.؟!:"'«»()\-]/.test(units[lastLetterIdx].base)) {
    lastLetterIdx--;
  }
  if (lastLetterIdx < 1) return -1;

  const prevUnit = units[lastLetterIdx - 1];
  const lastUnit = units[lastLetterIdx];
  if (
    DUAL_JOINING.has(prevUnit.base) &&
    ACCEPTS_PREV_JOIN.has(lastUnit.base) &&
    !(prevUnit.base === "ل" && ["ا", "أ", "إ", "آ"].includes(lastUnit.base))
  ) {
    return lastLetterIdx - 1;
  }

  for (let i = lastLetterIdx - 1; i >= 0; i--) {
    const u1 = units[i];
    const u2 = units[i + 1];
    if (
      DUAL_JOINING.has(u1.base) &&
      ACCEPTS_PREV_JOIN.has(u2.base) &&
      !(u1.base === "ل" && ["ا", "أ", "إ", "آ"].includes(u2.base))
    ) {
      return i;
    }
  }

  return -1;
}

/**
 * إدراج عدد (count) من الكشيدة المائلة في الموضع الأصيل للكلمة
 */
export function applyKashidaToWord(rawWord, count) {
  if (!count || count <= 0) {
    return { text: rawWord, hasExtendedFatha: false, kashidaCount: 0 };
  }
  const units = splitIntoGraphemes(rawWord);
  const idx = findBestKashidaIndex(units);
  if (idx === -1) {
    return { text: rawWord, hasExtendedFatha: false, kashidaCount: 0 };
  }

  const tatweel = "ـ".repeat(count);
  const targetUnit = units[idx];
  const hasFatha = targetUnit.marks.includes("\u064E");

  let result = "";
  for (let i = 0; i < units.length; i++) {
    result += units[i].base + units[i].marks;
    if (i === idx) {
      result += tatweel;
    }
  }

  return {
    text: result,
    hasExtendedFatha: hasFatha,
    kashidaCount: count
  };
}

/**
 * هل الكلمة مرشحة لتفعيل "الحرف المرسل / الكاف المبسوطة" (ss01)؟
 */
export function isWordSwashCandidate(word) {
  const clean = word.replace(HARAKAT_REGEX, "").replace(/[،؛.؟!:"'«»()\-ـ]/g, "");
  if (clean.length < 2) return false;
  const lastChar = clean[clean.length - 1];
  const hasInitMedialKaf = clean.slice(0, -1).includes("ك");
  return SWASH_ENDINGS.has(lastChar) || hasInitMedialKaf;
}

/**
 * بناء سلسلة font-feature-settings للكلمة بناءً على خصائص خط ثمانية
 */
export function buildFontFeatureSettings(swash, kashidaCount, hasExtendedFatha, enableExtendedFathaGlobal) {
  const features = ['"liga" 1', '"calt" 1', '"rlig" 1'];
  if (swash) {
    features.push('"ss01" 1', '"salt" 1', '"swsh" 1');
  } else {
    features.push('"ss01" 0', '"salt" 0', '"swsh" 0');
  }

  if (enableExtendedFathaGlobal && hasExtendedFatha && kashidaCount > 0) {
    const setNum = Math.min(7, Math.max(3, kashidaCount + 2));
    features.push(`"ss0${setNum}" 1`);
  }
  return features.join(", ");
}
