import React, { useState, useMemo, useEffect } from "react";
import { useStudio } from "../../state/StudioContext.jsx";
import {
  applyKashidaToWord,
  buildFontFeatureSettings,
  HEMISTICH_SEP_TOKEN_REGEX
} from "../../engine/kashida.js";
import { hexToRgba } from "../../engine/canvasUtils.js";
import ColorField from "../ui/ColorField.jsx";

const QUICK_WORD_COLORS = [
  { hex: "#2563EB", label: "أزرق ملكي" },
  { hex: "#0284C7", label: "سماوي رولا" },
  { hex: "#DC2626", label: "أحمر صريح" },
  { hex: "#9B2226", label: "عنابي تراثي" },
  { hex: "#16A34A", label: "أخضر زمردي" },
  { hex: "#0D9488", label: "فيروزي" },
  { hex: "#D97706", label: "ذهبي كهرماني" },
  { hex: "#7C3AED", label: "بنفسجي" },
  { hex: "#E11D48", label: "وردي ياقوتي" },
  { hex: "#FFFFFF", label: "أبيض ناصع" },
  { hex: "#0F172A", label: "حبر كحلي داكن" }
];

const INLINE_HEMISTICH_SEP_REGEX = /\s*(?:\.{2,}|\*|\||\t|—|–)\s*/;

function getUiReadableTextColor(hexColor) {
  const clean = String(hexColor || "#38BDF8").replace("#", "");
  if (clean.length !== 6) return hexColor;
  const r = parseInt(clean.slice(0, 2), 16) || 0;
  const g = parseInt(clean.slice(2, 4), 16) || 0;
  const b = parseInt(clean.slice(4, 6), 16) || 0;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum < 0.18 ? "#F0F7FF" : hexColor;
}

export default function WordShaper({
  target = "quote",
  title,
  hint
}) {
  const {
    state,
    selectedWordKey,
    setSelectedWordKey,
    selectedBodyWordKey,
    setSelectedBodyWordKey,
    updateWordStyleForTarget,
    clearTargetWordColors
  } = useStudio();

  const isBody = target === "body";
  const rawText = isBody ? state.bodyText || "" : state.quoteText || "";
  const wordStylesMap = isBody
    ? state.bodyWordStyles || {}
    : state.quoteWordStyles || {};
  const fontFamily = isBody
    ? state.bodyFont || "Thmanyah Sans"
    : state.quoteFont || "Thmanyah Serif Display";
  const fontWeight = isBody
    ? String(state.bodyWeight || "400")
    : String(state.quoteWeight || "500");

  const activeKeyState = isBody ? selectedBodyWordKey : selectedWordKey;
  const setActiveKeyState = isBody ? setSelectedBodyWordKey : setSelectedWordKey;

  const fallbackHighlight = state.t6HighlightColor || "#2563EB";
  const [brushColor, setBrushColor] = useState(fallbackHighlight);
  const [paintMode, setPaintMode] = useState(false);

  // تحديث لون الفرشاة الافتراضي عند تبديل القالب
  useEffect(() => {
    setBrushColor(state.t6HighlightColor || "#2563EB");
  }, [state.activeTemplateId, state.t6HighlightColor]);

  const isT8Quote =
    !isBody && (Boolean(state.hemistichMode) || state.activeTemplateId === "8");

  const { parsedWords, adjacentSwashWarning, coloredCount } = useMemo(() => {
    const lines = rawText.split("\n");
    const list = [];
    let hasWarning = false;
    let totalColored = 0;

    const hasAnyHemistichSep =
      isT8Quote && lines.some((l) => INLINE_HEMISTICH_SEP_REGEX.test(l.trim()));

    lines.forEach((line, lineIdx) => {
      const trimmed = line.trim();
      if (!trimmed) return;

      const rawTokens = trimmed.split(/\s+/).filter(Boolean);
      let tokenEntries = [];

      if (hasAnyHemistichSep) {
        const hasStandaloneSep = rawTokens.some((tok) =>
          HEMISTICH_SEP_TOKEN_REGEX.test(tok)
        );
        if (hasStandaloneSep) {
          rawTokens.forEach((tok, wordIdx) => {
            if (!HEMISTICH_SEP_TOKEN_REGEX.test(tok)) {
              tokenEntries.push({ word: tok, key: `${lineIdx}_${wordIdx}` });
            }
          });
        } else if (INLINE_HEMISTICH_SEP_REGEX.test(trimmed)) {
          const parts = trimmed.split(INLINE_HEMISTICH_SEP_REGEX).filter(Boolean);
          const sadrTokens = (parts[0] || "").split(/\s+/).filter(Boolean);
          const ajuzTokens = (parts.slice(1).join(" ") || "")
            .split(/\s+/)
            .filter(Boolean);
          sadrTokens.forEach((w, idx) => {
            tokenEntries.push({ word: w, key: `${lineIdx}_${idx}` });
          });
          ajuzTokens.forEach((w, idx) => {
            tokenEntries.push({
              word: w,
              key: `${lineIdx}_${sadrTokens.length + idx}`
            });
          });
        } else {
          tokenEntries = rawTokens.map((w, wordIdx) => ({
            word: w,
            key: `${lineIdx}_${wordIdx}`
          }));
        }
      } else {
        rawTokens.forEach((tok, wordIdx) => {
          if (isT8Quote && HEMISTICH_SEP_TOKEN_REGEX.test(tok)) return;
          tokenEntries.push({ word: tok, key: `${lineIdx}_${wordIdx}` });
        });
      }

      let prevSwash = false;
      tokenEntries.forEach(({ word, key }) => {
        const st = wordStylesMap[key] || {
          swash: false,
          kashida: 0,
          highlight: false,
          color: null
        };

        if (prevSwash && st.swash) {
          hasWarning = true;
        }
        prevSwash = Boolean(st.swash);

        const resolvedColor = st.highlight
          ? (st.color || fallbackHighlight).toUpperCase()
          : null;
        if (resolvedColor) totalColored++;

        const kRes = applyKashidaToWord(word, st.kashida || 0);
        const featureSettings = buildFontFeatureSettings(
          Boolean(st.swash),
          kRes.kashidaCount,
          kRes.hasExtendedFatha,
          state.extendedFatha
        );

        list.push({
          key,
          rawWord: word,
          displayWord: kRes.text,
          style: st,
          resolvedColor,
          featureSettings
        });
      });
    });

    return {
      parsedWords: list,
      adjacentSwashWarning: hasWarning,
      coloredCount: totalColored
    };
  }, [
    rawText,
    wordStylesMap,
    state.extendedFatha,
    isT8Quote,
    fallbackHighlight
  ]);

  const activeWord = useMemo(() => {
    return (
      parsedWords.find((item) => item.key === activeKeyState) ||
      parsedWords[0] ||
      null
    );
  }, [parsedWords, activeKeyState]);

  useEffect(() => {
    if (activeWord && activeWord.key !== activeKeyState) {
      setActiveKeyState(activeWord.key);
    }
  }, [activeWord, activeKeyState, setActiveKeyState]);

  const applyColorToWord = (wordKey, hexColor) => {
    const cleanHex = (hexColor || brushColor || "#2563EB").toUpperCase();
    setBrushColor(cleanHex);
    updateWordStyleForTarget(target, wordKey, {
      highlight: true,
      color: cleanHex
    });
  };

  const removeColorFromWord = (wordKey) => {
    updateWordStyleForTarget(target, wordKey, {
      highlight: false
    });
  };

  const resolvedTitle =
    title ||
    "✨ تلوين وتشكيل كل كلمة في الأبيات / العنوان (ألوان متعددة مستقلة):";
  const resolvedHint =
    hint ||
    "اختر أي كلمة بالأسفل وحدّد لونها الخاص (أزرق، أحمر، أخضر...) أو فعّل الفرشاة للتلوين بنقرة واحدة";

  const activeWordColor =
    activeWord && activeWord.resolvedColor
      ? activeWord.resolvedColor
      : brushColor.toUpperCase();

  return (
    <div className="word-shaper-box">
      <div className="shaper-header">
        <div className="shaper-top-row">
          <span className="shaper-title">{resolvedTitle}</span>
          <div className="shaper-actions">
            <button
              type="button"
              className={`mini-btn brush-toggle-btn${paintMode ? " active" : ""}`}
              title="عند تفعيل الفرشاة: كل نقرة على كلمة تلوّنها مباشرة باللون المختار"
              onClick={() => setPaintMode((p) => !p)}
            >
              <i
                className="chip-color-dot"
                style={{ background: brushColor }}
              />
              <span>{paintMode ? "🖌️ الفرشاة مفعّلة" : "🖌️ فرشاة سريعة"}</span>
            </button>
            {coloredCount > 0 && (
              <button
                type="button"
                className="mini-btn clear-colors-btn"
                title="إزالة تلوين جميع الكلمات في هذا القسم"
                onClick={() => clearTargetWordColors(target)}
              >
                مسح الألوان ({coloredCount})
              </button>
            )}
          </div>
        </div>
        <span className="shaper-hint">{resolvedHint}</span>

        {paintMode && (
          <div className="brush-palette-bar">
            <span className="swatches-label">🖌️ اختر لون الفرشاة ثم اضغط الكلمات:</span>
            <div className="swatches-dots-row">
              {QUICK_WORD_COLORS.map((sw) => {
                const isBrush = brushColor.toUpperCase() === sw.hex.toUpperCase();
                return (
                  <button
                    key={sw.hex}
                    type="button"
                    className={`color-swatch-btn${isBrush ? " active" : ""}`}
                    style={{ background: sw.hex }}
                    title={`لون الفرشاة: ${sw.label} (${sw.hex})`}
                    onClick={() => setBrushColor(sw.hex.toUpperCase())}
                  />
                );
              })}
              <input
                type="color"
                className="brush-custom-color-input"
                value={brushColor.toUpperCase()}
                title="اختر أي لون مخصص للفرشاة"
                onChange={(e) => setBrushColor(e.target.value.toUpperCase())}
              />
            </div>
          </div>
        )}
      </div>

      {parsedWords.length === 0 ? (
        <div className="shaper-empty-hint">
          اكتب النص في الحقل أعلاه لتظهر الكلمات هنا ولتلوين كل كلمة بلون مستقل.
        </div>
      ) : (
        <div className="word-chips-container">
          {parsedWords.map((item) => {
            const isSelected = activeWord && activeWord.key === item.key;
            const { swash, kashida = 0 } = item.style;
            const wColor = item.resolvedColor;
            const readableColor = wColor ? getUiReadableTextColor(wColor) : undefined;

            return (
              <button
                key={item.key}
                type="button"
                className={`word-chip${isSelected ? " selected" : ""}`}
                style={
                  wColor
                    ? {
                        borderColor: isSelected ? "var(--accent-bright)" : readableColor,
                        background: hexToRgba(
                          readableColor === "#F0F7FF" ? "#38BDF8" : wColor,
                          isSelected ? 0.28 : 0.18
                        )
                      }
                    : undefined
                }
                onClick={(ev) => {
                  setActiveKeyState(item.key);
                  if (paintMode || ev.shiftKey) {
                    const targetBrush = brushColor.toUpperCase();
                    if (item.resolvedColor === targetBrush) {
                      removeColorFromWord(item.key);
                    } else {
                      applyColorToWord(item.key, targetBrush);
                    }
                  }
                }}
                onDoubleClick={() => {
                  setActiveKeyState(item.key);
                  if (item.resolvedColor) {
                    removeColorFromWord(item.key);
                  } else {
                    applyColorToWord(item.key, item.style.color || brushColor);
                  }
                }}
              >
                {wColor && (
                  <i
                    className="chip-color-dot"
                    style={{ background: wColor }}
                    title={`لون الكلمة: ${wColor}`}
                  />
                )}
                <span
                  style={{
                    fontFamily: `"${fontFamily}", "Thmanyah Serif Display", serif`,
                    fontWeight,
                    color: readableColor,
                    fontFeatureSettings: item.featureSettings
                  }}
                >
                  {item.displayWord}
                </span>

                {(swash || kashida > 0) && (
                  <span className="chip-badges">
                    {swash && <span className="chip-tag">مرسل</span>}
                    {kashida > 0 && <span className="chip-tag">مد×{kashida}</span>}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {activeWord && (
        <div className="word-inspector-panel">
          <div
            className="inspector-word-Preview"
            style={{
              fontFamily: `"${fontFamily}", "Thmanyah Serif Display", serif`,
              fontWeight,
              color: activeWord.resolvedColor
                ? getUiReadableTextColor(activeWord.resolvedColor)
                : "var(--accent-bright)",
              fontFeatureSettings: activeWord.featureSettings
            }}
          >
            {activeWord.displayWord}
          </div>

          <div className="inspector-controls">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                flexWrap: "wrap",
                width: "100%"
              }}
            >
              <label className="toggle-chip" style={{ flex: 1, minWidth: "165px" }}>
                <input
                  type="checkbox"
                  checked={Boolean(activeWord.style.highlight)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      applyColorToWord(
                        activeWord.key,
                        activeWord.style.color || brushColor
                      );
                    } else {
                      removeColorFromWord(activeWord.key);
                    }
                  }}
                />
                <span style={{ fontWeight: 700 }}>
                  🎨 تلوين هذه الكلمة بلون خاص
                </span>
              </label>

              <ColorField
                value={activeWordColor}
                onChange={(newColor) => {
                  applyColorToWord(activeWord.key, newColor);
                }}
                wrapStyle={{ width: "130px", flexShrink: 0 }}
                title="اختر لوناً مخصصاً لهذه الكلمة فقط"
              />
            </div>

            <div className="quick-color-swatches">
              <span className="swatches-label">ألوان سريعة للكلمة:</span>
              <div className="swatches-dots-row">
                {QUICK_WORD_COLORS.map((sw) => {
                  const isActiveColor =
                    activeWord.resolvedColor === sw.hex.toUpperCase();
                  return (
                    <button
                      key={sw.hex}
                      type="button"
                      className={`color-swatch-btn${
                        isActiveColor ? " active" : ""
                      }`}
                      style={{ background: sw.hex }}
                      title={`${sw.label} (${sw.hex})`}
                      onClick={() => applyColorToWord(activeWord.key, sw.hex)}
                    />
                  );
                })}
                {activeWord.style.highlight && (
                  <button
                    type="button"
                    className="swatch-reset-btn"
                    title="إعادة الكلمة للون النص الأصلي"
                    onClick={() => removeColorFromWord(activeWord.key)}
                  >
                    ✕ بدون لون
                  </button>
                )}
              </div>
            </div>

            <label className="toggle-chip">
              <input
                type="checkbox"
                checked={Boolean(activeWord.style.swash)}
                onChange={(e) =>
                  updateWordStyleForTarget(target, activeWord.key, {
                    swash: e.target.checked
                  })
                }
              />
              <span>حرف مرسل / كاف مبسوطة (ss01)</span>
            </label>

            <div className="kashida-stepper">
              <span>الكشيدة المائلة قبل آخر حرف:</span>
              <div className="stepper-btns">
                <button
                  type="button"
                  className="step-btn"
                  onClick={() =>
                    updateWordStyleForTarget(target, activeWord.key, (cur) => ({
                      ...cur,
                      kashida: Math.max(0, (cur.kashida || 0) - 1)
                    }))
                  }
                >
                  −
                </button>
                <strong>{activeWord.style.kashida || 0}</strong>
                <button
                  type="button"
                  className="step-btn"
                  onClick={() =>
                    updateWordStyleForTarget(target, activeWord.key, (cur) => ({
                      ...cur,
                      kashida: Math.min(5, (cur.kashida || 0) + 1)
                    }))
                  }
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {adjacentSwashWarning && (
        <div className="rule-warning">
          💡 ملاحظة من دليل خط ثمانية: يُفضّل عدم تفعيل (الحرف المرسل) في كلمتين
          متجاورتين في السطر نفسه ليبقى التوازن البصري أجمل.
        </div>
      )}
    </div>
  );
}
