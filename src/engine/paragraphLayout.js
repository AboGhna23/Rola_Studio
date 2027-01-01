import {
  HARAKAT_REGEX,
  splitIntoGraphemes,
  findBestKashidaIndex,
  applyKashidaToWord,
  isWordSwashCandidate,
  buildFontFeatureSettings
} from "./kashida.js";
import { measureStyledWordWidth } from "./fontLoader.js";

/**
 * تقسيم الفقرة إلى أسطر ثم موازنة كل سطر مع دعم التلوين والتشكيل المستقل لكل كلمة (wordStyles)
 */
export function layoutAndJustifyParagraph(paragraphText, maxWidthPx, options) {
  const {
    fontFamily,
    fontWeight,
    fontSize,
    autoKashida,
    smartSwash,
    extendedFatha,
    kashidaIntensity,
    maxKashidaPerWord,
    lastLineAlign,
    firstLineIndent = 0,
    enableFootnotes = false,
    wordStyles = {}
  } = options;

  const baseFeatures = buildFontFeatureSettings(false, 0, false, false);
  const spaceWidth =
    measureStyledWordWidth(" ", fontWeight, fontSize, fontFamily, baseFeatures, enableFootnotes) ||
    fontSize * 0.26;

  const rawParagraphs = (paragraphText || "").split("\n");
  const finalLines = [];

  for (let paraIdx = 0; paraIdx < rawParagraphs.length; paraIdx++) {
    const para = rawParagraphs[paraIdx];
    const rawTokens = para.trim().split(/\s+/).filter(Boolean);
    if (rawTokens.length === 0) {
      finalLines.push({
        words: [],
        isLastLine: true,
        spaceGap: spaceWidth,
        indentRight: 0,
        lineMaxWidth: maxWidthPx
      });
      continue;
    }

    // المرحلة ١: تقطيع الأسطر المبدئي مع تطبيق أي تشكيل أو لون يدوي للكلمة
    const wrappedLines = [];
    let currentLine = [];
    let currentWidth = 0;

    for (let tokenIdx = 0; tokenIdx < rawTokens.length; tokenIdx++) {
      const token = rawTokens[tokenIdx];
      const key = `${paraIdx}_${tokenIdx}`;
      const manualStyle = wordStyles[key] || null;
      const manualKashida = manualStyle && manualStyle.kashida > 0 ? manualStyle.kashida : 0;
      const manualSwash = Boolean(manualStyle && manualStyle.swash);
      const kRes = manualKashida > 0 ? applyKashidaToWord(token, manualKashida) : {
        text: token,
        kashidaCount: 0,
        hasExtendedFatha: false
      };
      const initFeatures =
        manualSwash || manualKashida > 0
          ? buildFontFeatureSettings(manualSwash, kRes.kashidaCount, kRes.hasExtendedFatha, extendedFatha)
          : baseFeatures;

      const w = measureStyledWordWidth(
        kRes.text,
        fontWeight,
        fontSize,
        fontFamily,
        initFeatures,
        enableFootnotes
      );

      const wordEntry = {
        key,
        raw: token,
        text: kRes.text,
        swash: manualSwash,
        kashida: kRes.kashidaCount,
        manualStyled: Boolean(manualSwash || manualKashida > 0),
        hasFatha: kRes.hasExtendedFatha,
        width: w,
        features: initFeatures,
        highlight: Boolean(manualStyle && manualStyle.highlight),
        color: manualStyle && manualStyle.color ? manualStyle.color : null
      };

      const addedSpace = currentLine.length > 0 ? spaceWidth : 0;
      const activeMaxW = wrappedLines.length === 0 ? maxWidthPx - firstLineIndent : maxWidthPx;
      if (currentLine.length > 0 && currentWidth + addedSpace + w > activeMaxW) {
        wrappedLines.push(currentLine);
        currentLine = [wordEntry];
        currentWidth = w;
      } else {
        currentLine.push(wordEntry);
        currentWidth += addedSpace + w;
      }
    }
    if (currentLine.length > 0) {
      wrappedLines.push(currentLine);
    }

    // المرحلة ٢: موازنة كل سطر بالكشيدة المائلة والأحرف المرسلة
    wrappedLines.forEach((lineWords, lineIdx) => {
      const isLast = lineIdx === wrappedLines.length - 1;
      const shouldJustifyLine = !isLast || lastLineAlign === "justify";
      const indentRight = lineIdx === 0 ? firstLineIndent : 0;
      const lineMaxW = maxWidthPx - indentRight;

      if (!shouldJustifyLine || lineWords.length === 0) {
        finalLines.push({
          words: lineWords,
          isLastLine: isLast,
          align: isLast ? lastLineAlign : "justify",
          totalWordsWidth: lineWords.reduce((acc, item) => acc + item.width, 0),
          indentRight,
          lineMaxWidth: lineMaxW
        });
        return;
      }

      const calcLineTotal = () => {
        const wordsW = lineWords.reduce((s, item) => s + item.width, 0);
        const spacesW = Math.max(0, lineWords.length - 1) * spaceWidth;
        return wordsW + spacesW;
      };

      const deficit = lineMaxW - calcLineTotal();
      const targetFillDeficit = deficit * (kashidaIntensity / 100);

      // أ) تفعيل الأحرف المرسلة (ss01) على كلمة أو كلمتين غير متجاورتين في السطر
      if (smartSwash && kashidaIntensity > 15 && deficit > 12) {
        let lastSwashedIdx = -3;
        let swashCountInLine = 0;
        for (let i = 0; i < lineWords.length; i++) {
          if (swashCountInLine >= 2) break;
          if (i - lastSwashedIdx <= 1) continue;

          const item = lineWords[i];
          if (item.manualStyled) {
            if (item.swash) lastSwashedIdx = i;
            continue;
          }
          if (isWordSwashCandidate(item.raw)) {
            const testFeat = buildFontFeatureSettings(true, item.kashida, item.hasFatha, extendedFatha);
            const newW = measureStyledWordWidth(
              item.text,
              fontWeight,
              fontSize,
              fontFamily,
              testFeat,
              enableFootnotes
            );
            const delta = newW - item.width;
            if (delta > 2 && calcLineTotal() + delta <= lineMaxW + 4) {
              item.swash = true;
              item.width = newW;
              item.features = testFeat;
              lastSwashedIdx = i;
              swashCountInLine++;
            }
          }
        }
      }

      // ب) إدراج الكشيدة المائلة قبل الحرف الأخير في الكلمات المناسبة
      if (autoKashida && kashidaIntensity > 0) {
        const candidateIndices = [];
        for (let i = 0; i < lineWords.length; i++) {
          if (lineWords[i].manualStyled) continue;
          const clean = lineWords[i].raw.replace(HARAKAT_REGEX, "");
          if (clean.length >= 3 && !lineWords[i].raw.includes("ـ")) {
            const units = splitIntoGraphemes(lineWords[i].raw);
            if (findBestKashidaIndex(units) !== -1) {
              candidateIndices.push(i);
            }
          }
        }

        const maxWordsToStretch = kashidaIntensity > 70 ? 3 : kashidaIntensity > 35 ? 2 : 1;
        const chosenIndices = [];
        for (const idx of candidateIndices) {
          if (chosenIndices.length >= maxWordsToStretch) break;
          if (
            chosenIndices.some((c) => Math.abs(c - idx) === 1) &&
            candidateIndices.length > maxWordsToStretch
          ) {
            continue;
          }
          chosenIndices.push(idx);
        }

        let addedWidth = 0;
        for (let kStep = 1; kStep <= maxKashidaPerWord; kStep++) {
          for (const idx of chosenIndices) {
            const item = lineWords[idx];
            const res = applyKashidaToWord(item.raw, kStep);
            if (res.kashidaCount === 0) continue;

            const feat = buildFontFeatureSettings(
              item.swash,
              res.kashidaCount,
              res.hasExtendedFatha,
              extendedFatha
            );
            const newW = measureStyledWordWidth(
              res.text,
              fontWeight,
              fontSize,
              fontFamily,
              feat,
              enableFootnotes
            );
            const gain = newW - item.width;

            if (
              gain > 0 &&
              calcLineTotal() + gain <= lineMaxW - 2 &&
              addedWidth + gain <= targetFillDeficit + 35
            ) {
              item.text = res.text;
              item.kashida = res.kashidaCount;
              item.hasFatha = res.hasExtendedFatha;
              item.width = newW;
              item.features = feat;
              addedWidth += gain;
            }
          }
        }
      }

      finalLines.push({
        words: lineWords,
        isLastLine: isLast,
        align: shouldJustifyLine ? "justify" : lastLineAlign,
        totalWordsWidth: lineWords.reduce((acc, item) => acc + item.width, 0),
        indentRight,
        lineMaxWidth: lineMaxW
      });
    });
  }

  return finalLines;
}
