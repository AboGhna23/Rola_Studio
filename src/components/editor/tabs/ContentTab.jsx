import React, { useRef } from "react";
import { useStudio } from "../../../state/StudioContext.jsx";
import { T8_HEADER_FONTS } from "../../../data/fontsCatalog.js";
import CustomSelect from "../../ui/CustomSelect.jsx";
import WordShaper from "../WordShaper.jsx";
import Template5Panel from "../templatePanels/Template5Panel.jsx";

const HEADER_MODE_OPTIONS = [
  { value: "none", label: "بدون ترويسة علوية" },
  { value: "custom-text", label: "✍️ عنوان علوي بالخط العربي (ثلث / رقعة)" },
  { value: "manuscript", label: "🖼️ المخطوطة التراثية العلوية" }
];

const QUOTE_ALIGN_OPTIONS = [
  { value: "center", label: "توسيط الأسطر (Center)" },
  { value: "justify", label: "مشدود الأطراف (Justify)" },
  { value: "right", label: "محاذاة لليمين" }
];

const HEMISTICH_DIVIDER_OPTIONS = [
  { value: "none", label: "بدون فاصل (فراغ أنيق)" },
  { value: "star", label: "نجمة زخرفية (✦)" },
  { value: "dot", label: "نقطة دائرية (•)" },
  { value: "asterism", label: "نجمية ثلاثية (⁂)" }
];

const RIGHT_TAG_OPTIONS = [
  { value: "mask", label: "مخطوطة «محبة» الأصلية" },
  { value: "text", label: "نص مخصص بالخط" },
  { value: "none", label: "إخفاء" }
];

const UNIFIED_SIGNATURE_OPTIONS = [
  { value: "rola-abdulghani-dual", label: "ثنائي المخطوطة «رولا | عبدالغني»" },
  { value: "rola-abdulghani", label: "ختم القصيدة بالفاصل «رولا | عبدالغني»" },
  { value: "abdulghani-mask", label: "مخطوطة «عبدالغني» المعتمدة" },
  { value: "rola-mask", label: "مخطوطة «رولا» المعتمدة" },
  { value: "rola-balagha", label: "مخطوطة «رولا | بَلَاغَة»" },
  { value: "abdulghani-balagha", label: "مخطوطة «عبدالغني | بَلَاغَة»" },
  { value: "balagha-shawqi", label: "المخطوطة التراثية «شوقي | بَلَاغَة»" },
  { value: "manuscript", label: "المخطوطة التراثية الكلاسيكية" },
  { value: "custom-stamp", label: "🖼️ رفع ختم / شعار خاص + نص يسار الفاصل" },
  { value: "custom-text", label: "✍️ نص مزدوج بالفاصل (يمين | يسار)" },
  { value: "doc-text", label: "✍️ سطر توثيق مع التاريخ الهجري" },
  { value: "text", label: "✍️ توقيع نصي حر بخط الرقعة" },
  { value: "none", label: "إخفاء التوقيع السفلي" }
];

export default function ContentTab() {
  const {
    state,
    setField,
    updateState,
    uploadTopCardBg,
    uploadT6CustomStamp,
    removeT6CustomStamp
  } = useStudio();
  const bodyTextareaRef = useRef(null);

  const isSingleSurface = (state.surfaceLayoutMode || "single") === "single";
  const showQuote = state.showQuoteSection !== false;
  const showBody = state.showBodySection !== false;
  const headerMode = state.t8HeaderMode || "none";
  const sigMode = state.footerSigMode || "none";
  const hasT6Stamp = Boolean(state.t6CustomStampDataUrl);

  const handleInsertTatweel = () => {
    const ta = bodyTextareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart || 0;
    const end = ta.selectionEnd || 0;
    const cur = state.bodyText || "";
    const next = cur.slice(0, start) + "ـ" + cur.slice(end);
    setField("bodyText", next);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(start + 1, start + 1);
    });
  };

  return (
    <section className="tab-panel">
      {/* ٠. الترويسة العلوية الزخرفية (متاحة في جميع القوالب) */}
      <div className={`control-card${headerMode !== "none" ? " highlight-card" : ""}`}>
        <div className="card-header" style={{ alignItems: "center" }}>
          <span className="step-num">🏷️</span>
          <div style={{ flex: 1 }}>
            <h3>الترويسة العلوية الزخرفية (عنوان القصيدة / التصميم)</h3>
            <p>إضافة عنوان علوي بخط الثلث أو الرقعة أو المخطوطة في أي قالب</p>
          </div>
          <div style={{ width: "195px" }}>
            <CustomSelect
              value={headerMode}
              onChange={(val) => setField("t8HeaderMode", val)}
              options={HEADER_MODE_OPTIONS}
            />
          </div>
        </div>

        {headerMode !== "none" && (
          <>
            {headerMode === "custom-text" && (
              <div className="field-group">
                <label>نص الترويسة العلوية</label>
                <input
                  type="text"
                  value={state.t8HeaderText ?? ""}
                  placeholder="اكتب عنوان القصيدة أو الترويسة هنا..."
                  onChange={(e) => setField("t8HeaderText", e.target.value)}
                />
              </div>
            )}

            <div className="field-row">
              {headerMode === "custom-text" && (
                <div className="field-group flex-2">
                  <label>خط الترويسة</label>
                  <CustomSelect
                    value={state.t8HeaderFont || "A Suls"}
                    onChange={(val) => setField("t8HeaderFont", val)}
                    options={T8_HEADER_FONTS}
                    isFontSelect
                  />
                </div>
              )}
              <div className="field-group flex-1">
                <label>
                  الحجم (<span>{state.t8HeaderSize ?? 68}</span>px)
                </label>
                <input
                  type="range"
                  min="32"
                  max="125"
                  value={state.t8HeaderSize ?? 68}
                  onChange={(e) => setField("t8HeaderSize", Number(e.target.value))}
                />
              </div>
              <div className="field-group flex-1">
                <label>
                  الموضع الرأسي (<span>{state.t8HeaderOffsetY ?? 0}</span>px)
                </label>
                <input
                  type="range"
                  min="-150"
                  max="180"
                  value={state.t8HeaderOffsetY ?? 0}
                  onChange={(e) => setField("t8HeaderOffsetY", Number(e.target.value))}
                />
              </div>
            </div>
          </>
        )}
      </div>

      {/* ١. العنوان الرئيسي / الأبيات / نظام الشطرين (متاح في جميع القوالب) */}
      <div className="control-card">
        <div className="card-header" style={{ alignItems: "center" }}>
          <span className="step-num">١</span>
          <div style={{ flex: 1 }}>
            <h3>العنوان الرئيسي / أبيات القصيدة</h3>
            <p>يدعم التلوين المستقل لكل كلمة، الكشيدة، ونظام الشطرين (صدر وعجز) في كل القوالب</p>
          </div>
          <label className="toggle-chip" style={{ fontWeight: 700 }}>
            <input
              type="checkbox"
              checked={showQuote}
              onChange={(e) => setField("showQuoteSection", e.target.checked)}
            />
            <span>إظهار</span>
          </label>
        </div>

        {showQuote && (
          <>
            <div className="field-group">
              <div className="label-with-action">
                <label>نص البيت أو المقولة الرئيسية</label>
                <label
                  htmlFor="quickUploadTopCardBg"
                  className="mini-btn"
                  style={{ cursor: "pointer" }}
                >
                  {isSingleSurface
                    ? "🖼️ وضع صورة خلفية للتصميم"
                    : "🖼️ وضع صورة بالبطاقة العلوية"}
                </label>
                <input
                  type="file"
                  id="quickUploadTopCardBg"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    const f = e.target.files && e.target.files[0];
                    if (f) uploadTopCardBg(f);
                    e.target.value = "";
                  }}
                />
              </div>
              <textarea
                rows={state.hemistichMode ? 5 : 3}
                value={state.quoteText || ""}
                placeholder={
                  state.hemistichMode
                    ? "اكتب كل بيت في سطر وافصل بين الصدر والعجز بـ (...) أو (*) أو (|)"
                    : "اكتب بيت الشعر أو العنوان هنا..."
                }
                onChange={(e) => setField("quoteText", e.target.value)}
              />
            </div>

            {/* خيار تفعيل نظام الشطرين (صدر وعجز) في أي قالب */}
            <label className="switch-row">
              <div>
                <strong>نظام الشطرين العموديين (صدر وعجز)</strong>
                <small>افصل بين الصدر والعجز بـ (...) أو (*) أو (|) ليُرسما في عمودين متوازيين</small>
              </div>
              <input
                type="checkbox"
                checked={Boolean(state.hemistichMode)}
                onChange={(e) => setField("hemistichMode", e.target.checked)}
              />
            </label>

            {state.hemistichMode ? (
              <div className="word-shaper-box">
                <div className="shaper-title">📜 هندسة شطور القصيدة (صدر وعجز)</div>
                <div className="field-row">
                  <div className="field-group flex-1">
                    <label>
                      المسافة بين الشطرين (<span>{state.t8ColGap ?? 140}</span>px)
                    </label>
                    <input
                      type="range"
                      min="40"
                      max="260"
                      value={state.t8ColGap ?? 140}
                      onChange={(e) => setField("t8ColGap", Number(e.target.value))}
                    />
                  </div>
                  <div className="field-group flex-1">
                    <label>
                      عرض الشطر (<span>{state.t8ColWidth ?? 400}</span>px)
                    </label>
                    <input
                      type="range"
                      min="260"
                      max="460"
                      value={state.t8ColWidth ?? 400}
                      onChange={(e) => setField("t8ColWidth", Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="field-row">
                  <div className="field-group flex-1">
                    <label>
                      تباعد الأبيات (<span>{state.t8LineSpacing ?? 78}</span>px)
                    </label>
                    <input
                      type="range"
                      min="44"
                      max="130"
                      value={state.t8LineSpacing ?? 78}
                      onChange={(e) => setField("t8LineSpacing", Number(e.target.value))}
                    />
                  </div>
                  <div className="field-group flex-1">
                    <label>فاصل أوسط بين الشطرين</label>
                    <CustomSelect
                      value={state.t8CenterDivider || "none"}
                      onChange={(val) => setField("t8CenterDivider", val)}
                      options={HEMISTICH_DIVIDER_OPTIONS}
                    />
                  </div>
                </div>

                <div className="field-row">
                  <label
                    className="toggle-chip flex-1"
                    style={{ justifyContent: "space-between", padding: "6px 8px" }}
                  >
                    <span>موازنة ومد الشطور تلقائياً</span>
                    <input
                      type="checkbox"
                      checked={state.t8JustifyLines !== false}
                      onChange={(e) => setField("t8JustifyLines", e.target.checked)}
                    />
                  </label>
                  <div className="field-group flex-1">
                    <label>
                      إزاحة الأبيات عمودياً (<span>{state.quoteOffsetY ?? 0}</span>px)
                    </label>
                    <input
                      type="range"
                      min="-240"
                      max="240"
                      value={state.quoteOffsetY ?? 0}
                      onChange={(e) => setField("quoteOffsetY", Number(e.target.value))}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="field-row">
                <div className="field-group flex-1">
                  <label>محاذاة أسطر العنوان / القصيدة</label>
                  <CustomSelect
                    value={state.quoteAlign || "center"}
                    onChange={(val) =>
                      updateState({
                        quoteAlign: val,
                        t7TextAlign: val,
                        t6JustifyLines: val === "justify"
                      })
                    }
                    options={QUOTE_ALIGN_OPTIONS}
                  />
                </div>
                <div className="field-group flex-1">
                  <label>
                    الموضع العمودي للعنوان (<span>{state.quoteOffsetY ?? 0}</span>px)
                  </label>
                  <input
                    type="range"
                    min="-240"
                    max="240"
                    value={state.quoteOffsetY ?? 0}
                    onChange={(e) => setField("quoteOffsetY", Number(e.target.value))}
                  />
                </div>
              </div>
            )}

            <WordShaper target="quote" />

            <div className="field-row">
              <div className="field-group flex-1">
                <label>القائل / الشاعر</label>
                <input
                  type="text"
                  value={state.poet || ""}
                  placeholder="مثال: -ابن خفاجة"
                  onChange={(e) => setField("poet", e.target.value)}
                />
              </div>
              <div className="field-group flex-1">
                <label>
                  طول الخط بجانب القائل (<span>{state.poetLineLength ?? 0}</span>px)
                </label>
                <input
                  type="range"
                  min="0"
                  max="520"
                  value={state.poetLineLength ?? 0}
                  onChange={(e) => setField("poetLineLength", Number(e.target.value))}
                />
              </div>
            </div>
          </>
        )}
      </div>

      {/* ٢. فقرة الشرح / المتن / مقتبس الكتاب (متاحة في جميع القوالب) */}
      <div className="control-card">
        <div className="card-header" style={{ alignItems: "center" }}>
          <span className="step-num">٢</span>
          <div style={{ flex: 1 }}>
            <h3>فقرة الشرح / المتن / مقتبس الكتاب</h3>
            <p>ضبط تلقائي بالكشيدة، دعم الحواشي (٢)، وتلوين مستقل لكل كلمة في كل القوالب</p>
          </div>
          <label className="toggle-chip" style={{ fontWeight: 700 }}>
            <input
              type="checkbox"
              checked={showBody}
              onChange={(e) => setField("showBodySection", e.target.checked)}
            />
            <span>إظهار</span>
          </label>
        </div>

        {showBody && (
          <>
            <div className="field-group">
              <div className="label-with-action">
                <label>نص الفقرة / المقتبس (يدعم أرقام الحواشي مثل (٢) تلقائياً)</label>
                <button
                  type="button"
                  className="mini-btn"
                  title="إدراج رمز تطويل ـ في موضع المؤشر"
                  onClick={handleInsertTatweel}
                >
                  + إدراج كشيدة (ـ)
                </button>
              </div>
              <textarea
                ref={bodyTextareaRef}
                rows={5}
                value={state.bodyText || ""}
                placeholder="اكتب النص أو الشرح أو المقتبس هنا..."
                onChange={(e) => setField("bodyText", e.target.value)}
              />
            </div>

            <WordShaper
              target="body"
              title="✨ تلوين وتشكيل كلمات المتن / المقتبس (ألوان متعددة مستقلة):"
              hint="اضغط على أي كلمة في المتن لتلوينها بلونها الخاص (أزرق، أحمر، أخضر...) أو مدّها بالكشيدة"
            />

            <div className="field-group">
              <label>
                موضع فقرة المتن عمودياً (<span>{state.bodyOffsetY ?? 0}</span>px)
              </label>
              <input
                type="range"
                min="-240"
                max="260"
                value={state.bodyOffsetY ?? 0}
                onChange={(e) => setField("bodyOffsetY", Number(e.target.value))}
              />
            </div>
          </>
        )}
      </div>

      {/* ٣. مخطوطة اسم الكتاب والمؤلف (متاحة في جميع القوالب) */}
      <div className={`control-card${state.showBookStamp ? " highlight-card" : ""}`}>
        <div className="card-header" style={{ alignItems: "center" }}>
          <span className="step-num">📚</span>
          <div style={{ flex: 1 }}>
            <h3>مخطوطة اسم الكتاب والمؤلف</h3>
            <p>اختيار مخطوطة كتاب تراثي أو رفع صورة اسم كتاب بتفريغ تلقائي في أي قالب</p>
          </div>
          <label className="toggle-chip" style={{ fontWeight: 700 }}>
            <input
              type="checkbox"
              checked={Boolean(state.showBookStamp)}
              onChange={(e) => setField("showBookStamp", e.target.checked)}
            />
            <span>إظهار</span>
          </label>
        </div>

        {state.showBookStamp && <Template5Panel embedded />}
      </div>

      {/* ٤. النص الإنجليزي الموازي والمعينات الثلاثة وشريط الفوتر الرباعي (متاحة في جميع القوالب) */}
      <div
        className={`control-card${
          state.t1ShowDiamonds || state.t1ShowEnglish || state.showQuadFooter
            ? " highlight-card"
            : ""
        }`}
      >
        <div className="card-header">
          <span className="step-num">💎</span>
          <div>
            <h3>الترجمة الإنجليزية الموازية والمعينات والفوتر الرباعي</h3>
            <p>إضافة المعينات الثلاثة (◆ ◆ ◆) أو الترجمة الإنجليزية أو شريط الفوتر الرباعي لأي قالب</p>
          </div>
        </div>

        <label className="switch-row">
          <div>
            <strong>إظهار المعينات الهندسية الثلاثة (◆ ◆ ◆)</strong>
            <small>فاصل هندسي ثلاثي مع التحكم بحجمه وموضعه</small>
          </div>
          <input
            type="checkbox"
            checked={Boolean(state.t1ShowDiamonds)}
            onChange={(e) => setField("t1ShowDiamonds", e.target.checked)}
          />
        </label>

        {state.t1ShowDiamonds && (
          <div className="field-row">
            <div className="field-group flex-1">
              <label>
                الحجم (<span>{state.t1DiamondSize ?? 20}</span>px)
              </label>
              <input
                type="range"
                min="10"
                max="44"
                value={state.t1DiamondSize ?? 20}
                onChange={(e) => setField("t1DiamondSize", Number(e.target.value))}
              />
            </div>
            <div className="field-group flex-1">
              <label>
                أفقياً (<span>{state.t1DiamondsOffsetX ?? 0}</span>px)
              </label>
              <input
                type="range"
                min="-120"
                max="650"
                value={state.t1DiamondsOffsetX ?? 0}
                onChange={(e) => setField("t1DiamondsOffsetX", Number(e.target.value))}
              />
            </div>
            <div className="field-group flex-1">
              <label>
                عمودياً (<span>{state.t1DiamondsOffsetY ?? 0}</span>px)
              </label>
              <input
                type="range"
                min="-500"
                max="400"
                value={state.t1DiamondsOffsetY ?? 0}
                onChange={(e) => setField("t1DiamondsOffsetY", Number(e.target.value))}
              />
            </div>
          </div>
        )}

        <label className="switch-row">
          <div>
            <strong>إظهار النص الإنجليزي الموازي (English Quote)</strong>
            <small>فقرة ترجمة أو اقتباس بالإنجليزية بمحاذاة يسارية أنيقة</small>
          </div>
          <input
            type="checkbox"
            checked={Boolean(state.t1ShowEnglish)}
            onChange={(e) => setField("t1ShowEnglish", e.target.checked)}
          />
        </label>

        {state.t1ShowEnglish && (
          <>
            <div className="field-group">
              <textarea
                rows={3}
                dir="ltr"
                style={{ fontFamily: "sans-serif", textAlign: "left" }}
                value={state.t1EnglishText || ""}
                onChange={(e) => setField("t1EnglishText", e.target.value)}
              />
            </div>
            <div className="field-row">
              <div className="field-group flex-1">
                <label>
                  حجم النص الإنجليزي (<span>{state.t1EnglishSize ?? 18}</span>px)
                </label>
                <input
                  type="range"
                  min="13"
                  max="36"
                  value={state.t1EnglishSize ?? 18}
                  onChange={(e) => setField("t1EnglishSize", Number(e.target.value))}
                />
              </div>
              <div className="field-group flex-1">
                <label>
                  موضع النص الإنجليزي عمودياً (<span>{state.t1EnglishOffsetY ?? 0}</span>px)
                </label>
                <input
                  type="range"
                  min="-500"
                  max="360"
                  value={state.t1EnglishOffsetY ?? 0}
                  onChange={(e) => setField("t1EnglishOffsetY", Number(e.target.value))}
                />
              </div>
            </div>
          </>
        )}

        <label className="switch-row">
          <div>
            <strong>شريط الفوتر السفلي الرباعي</strong>
            <small>يعرض العبارة اليمنى (مخطوطة محبة/نص) + الكلمة الوسطى + الكلمة اليسرى + الحقوق</small>
          </div>
          <input
            type="checkbox"
            checked={Boolean(state.showQuadFooter)}
            onChange={(e) => setField("showQuadFooter", e.target.checked)}
          />
        </label>

        {state.showQuadFooter && (
          <>
            <div className="field-row">
              <div className="field-group flex-1">
                <label>العبارة اليمنى</label>
                <CustomSelect
                  value={state.t1RightTagMode || "mask"}
                  onChange={(val) => setField("t1RightTagMode", val)}
                  options={RIGHT_TAG_OPTIONS}
                />
              </div>
              {state.t1RightTagMode === "text" && (
                <div className="field-group flex-1">
                  <label>نص العبارة اليمنى</label>
                  <input
                    type="text"
                    value={state.t1FooterRight || ""}
                    onChange={(e) => setField("t1FooterRight", e.target.value)}
                  />
                </div>
              )}
            </div>

            <div className="field-row">
              <div className="field-group flex-1">
                <label>الكلمة الوسطى</label>
                <input
                  type="text"
                  dir="ltr"
                  value={state.t1FooterCenter || ""}
                  onChange={(e) => setField("t1FooterCenter", e.target.value)}
                />
              </div>
              <div className="field-group flex-1">
                <label>الكلمة اليسرى العربية</label>
                <input
                  type="text"
                  value={state.t1FooterLeftAr || ""}
                  onChange={(e) => setField("t1FooterLeftAr", e.target.value)}
                />
              </div>
            </div>

            <div className="field-group">
              <label>
                موضع الفوتر الرباعي عمودياً (<span>{state.quadFooterOffsetY ?? 0}</span>px)
              </label>
              <input
                type="range"
                min="-200"
                max="120"
                value={state.quadFooterOffsetY ?? 0}
                onChange={(e) => setField("quadFooterOffsetY", Number(e.target.value))}
              />
            </div>
          </>
        )}
      </div>

      {/* ٥. التوقيع والختم السفلي الموحّد والحقوق (متاح في جميع القوالب) */}
      <div className="control-card">
        <div className="card-header">
          <span className="step-num">✍️</span>
          <div>
            <h3>التوقيع والختم السفلي وحقوق التصميم</h3>
            <p>كافة مخطوطات رولا وعبدالغني وبلاغة والأختام المرفوعة متاحة لكل القوالب</p>
          </div>
        </div>

        <div className="field-group">
          <label>نمط التوقيع / الختم السفلي</label>
          <CustomSelect
            value={sigMode}
            onChange={(val) =>
              updateState({
                footerSigMode: val,
                sigMode: val,
                t6FooterMode: val,
                t8FooterMode: val
              })
            }
            options={UNIFIED_SIGNATURE_OPTIONS}
          />
        </div>

        {sigMode === "text" && (
          <div className="field-group">
            <label>نص التوقيع بخط الرقعة</label>
            <input
              type="text"
              value={state.signatureText || ""}
              placeholder="عبدالغني"
              onChange={(e) => setField("signatureText", e.target.value)}
            />
          </div>
        )}

        {sigMode === "doc-text" && (
          <div className="field-row">
            <div className="field-group flex-2">
              <label>سطر التوثيق</label>
              <input
                type="text"
                value={state.t8FooterRight ?? ""}
                placeholder="استوديو رولا • عبدالغني"
                onChange={(e) => setField("t8FooterRight", e.target.value)}
              />
            </div>
            <div className="field-group flex-1">
              <label>التاريخ / الختم</label>
              <input
                type="text"
                value={state.t8FooterDate ?? ""}
                placeholder="١٤٤٨ هـ"
                onChange={(e) => setField("t8FooterDate", e.target.value)}
              />
            </div>
          </div>
        )}

        {(sigMode === "custom-text" || sigMode === "custom-stamp") && (
          <div className="field-row">
            <div className="field-group flex-1">
              <label>النص الأيمن (يمين الفاصل)</label>
              <input
                type="text"
                value={state.t6FooterRight ?? ""}
                placeholder="مثال: رولا"
                onChange={(e) => setField("t6FooterRight", e.target.value)}
              />
            </div>
            <div className="field-group flex-1">
              <label>النص الأيسر (يسار الفاصل)</label>
              <input
                type="text"
                value={state.t6FooterLeft ?? ""}
                placeholder="مثال: عبدالغني"
                onChange={(e) => setField("t6FooterLeft", e.target.value)}
              />
            </div>
          </div>
        )}

        {sigMode === "custom-stamp" && (
          <div
            className="field-group"
            style={{
              background: "rgba(14, 165, 233, 0.08)",
              border: "1px dashed var(--border-highlight)",
              borderRadius: "10px",
              padding: "10px"
            }}
          >
            <div className="label-with-action" style={{ marginBottom: "6px" }}>
              <label style={{ color: "var(--accent-bright)", fontWeight: 700 }}>
                🖼️ صورة الختم / التوقيع الأيمن
              </label>
              {hasT6Stamp && (
                <button
                  type="button"
                  className="mini-btn"
                  style={{ color: "#f87171", borderColor: "rgba(248,113,113,0.3)" }}
                  onClick={removeT6CustomStamp}
                >
                  ✕ حذف الختم
                </button>
              )}
            </div>
            <label
              htmlFor="inputUnifiedStampUpload"
              className="btn btn-outline-full"
              style={{ margin: 0 }}
            >
              <span>+ اختر صورة ختم أو توقيع من جهازك (مع تفريغ الخلفية تلقائياً)</span>
            </label>
            <input
              type="file"
              id="inputUnifiedStampUpload"
              accept="image/*"
              hidden
              onChange={(e) => {
                const f = e.target.files && e.target.files[0];
                if (f) uploadT6CustomStamp(f);
                e.target.value = "";
              }}
            />
          </div>
        )}

        {sigMode !== "none" && (
          <div className="field-row">
            <div className="field-group flex-1">
              <label>
                حجم التوقيع السفلي (<span>{state.footerSigScale ?? 95}</span>%)
              </label>
              <input
                type="range"
                min="45"
                max="185"
                value={state.footerSigScale ?? 95}
                onChange={(e) => setField("footerSigScale", Number(e.target.value))}
              />
            </div>
            <div className="field-group flex-1">
              <label>
                موضع التوقيع العمودي (<span>{state.footerSigOffsetY ?? 0}</span>px)
              </label>
              <input
                type="range"
                min="-240"
                max="130"
                value={state.footerSigOffsetY ?? 0}
                onChange={(e) => setField("footerSigOffsetY", Number(e.target.value))}
              />
            </div>
          </div>
        )}

        <label className="switch-row">
          <div>
            <strong>سطر الحقوق السفلي (Footer Text)</strong>
            <small>يظهر في أسفل يسار التصميم (أو ضمن الفوتر الرباعي عند تفعيله)</small>
          </div>
          <input
            type="checkbox"
            checked={Boolean(state.showCopyrightFooter || state.showQuadFooter)}
            onChange={(e) => setField("showCopyrightFooter", e.target.checked)}
          />
        </label>

        {(state.showCopyrightFooter || state.showQuadFooter) && (
          <div className="field-group">
            <label>نص الحقوق السفلي</label>
            <input
              type="text"
              dir="ltr"
              value={state.copyrightText || ""}
              placeholder="ROLA STUDIO • ABDULGHANI"
              onChange={(e) => setField("copyrightText", e.target.value)}
            />
          </div>
        )}
      </div>
    </section>
  );
}
