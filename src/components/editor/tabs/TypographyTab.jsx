import React, { useMemo } from "react";
import { useStudio } from "../../../state/StudioContext.jsx";
import {
  QUOTE_FONT_GROUPS,
  BODY_FONT_GROUPS,
  QUOTE_WEIGHT_OPTIONS,
  BODY_WEIGHT_OPTIONS
} from "../../../data/fontsCatalog.js";
import CustomSelect from "../../ui/CustomSelect.jsx";

const MAX_KASHIDA_OPTIONS = [
  { value: "1", label: "قصير (١ كشيدة)" },
  { value: "2", label: "متوسط (٢ كشيدة)" },
  { value: "3", label: "أصيل ومتوازن (٣ كشيدات)" },
  { value: "4", label: "طويل (٤ كشيدات)" }
];

const BODY_ALIGN_OPTIONS = [
  { value: "right", label: "محاذاة لليمين (طبيعي)" },
  { value: "justify", label: "مشدود بالكامل (Justify)" },
  { value: "center", label: "توسيط" }
];

export default function TypographyTab() {
  const { state, setField, uploadedFonts, uploadCustomFont } = useStudio();

  const quoteGroups = useMemo(() => {
    if (uploadedFonts.length === 0) return QUOTE_FONT_GROUPS;
    return [
      { label: "★ خطوط مرفوعة من جهازك", options: uploadedFonts },
      ...QUOTE_FONT_GROUPS
    ];
  }, [uploadedFonts]);

  const bodyGroups = useMemo(() => {
    if (uploadedFonts.length === 0) return BODY_FONT_GROUPS;
    return [
      { label: "★ خطوط مرفوعة من جهازك", options: uploadedFonts },
      ...BODY_FONT_GROUPS
    ];
  }, [uploadedFonts]);

  return (
    <section className="tab-panel">
      {/* إعدادات الكشيدة الذكية وطباعة المتون الموحدة لكل القوالب */}
      <div className="control-card highlight-card">
        <div className="card-header">
          <span className="step-num">✨</span>
          <div>
            <h3>محرك الكشيدة وطباعة الكتب (متاح لكل القوالب)</h3>
            <p>ضبط الأسطر بالكشيدة والأحرف المرسلة والمسافة البادئة وأرقام الحواشي</p>
          </div>
        </div>

        <div className="toggle-list">
          <label className="switch-row">
            <div>
              <strong>ضبط وموازنة الأسطر بالكشيدة المائلة تلقائياً</strong>
              <small>يمد الحرف قبل الأخير في الكلمات المناسبة ليتساوى طول كل سطر</small>
            </div>
            <input
              type="checkbox"
              checked={Boolean(state.autoKashida)}
              onChange={(e) => setField("autoKashida", e.target.checked)}
            />
          </label>

          <label className="switch-row">
            <div>
              <strong>تفعيل الأحرف المرسلة الذكية في المتن (ss01)</strong>
              <small>يمد نهايات بعض الكلمات غير المتجاورة (مثل: في، ناقصٌ، يُنزل) لموازنة السطر</small>
            </div>
            <input
              type="checkbox"
              checked={Boolean(state.bodySmartSwash)}
              onChange={(e) => setField("bodySmartSwash", e.target.checked)}
            />
          </label>

          <label className="switch-row">
            <div>
              <strong>تفعيل الفتحة الممتدة فوق الكشيدة (ss03-ss07)</strong>
              <small>يمد علامة الفتحة تلقائياً عندما توضع الكشيدة بعد حرف مفتوح</small>
            </div>
            <input
              type="checkbox"
              checked={Boolean(state.extendedFatha)}
              onChange={(e) => setField("extendedFatha", e.target.checked)}
            />
          </label>

          <label className="switch-row">
            <div>
              <strong>مسافة بادئة في أول سطر (نظام طباعة الكتب)</strong>
              <small>إزاحة بداية السطر الأول من الفقرة لليسار كما في المطبوعات التراثية</small>
            </div>
            <input
              type="checkbox"
              checked={Boolean(state.t5FirstLineIndent)}
              onChange={(e) => setField("t5FirstLineIndent", e.target.checked)}
            />
          </label>

          <label className="switch-row">
            <div>
              <strong>رفع أرقام الحواشي تلقائياً مثل (١) و(٢)</strong>
              <small>يحوّل الأرقام الملتصقة بالكلمة بين قوسين إلى حاشية علوية أنيقة</small>
            </div>
            <input
              type="checkbox"
              checked={state.bodyEnableFootnotes !== false}
              onChange={(e) => setField("bodyEnableFootnotes", e.target.checked)}
            />
          </label>
        </div>

        <div className="field-group" style={{ marginTop: "12px" }}>
          <label>
            كثافة التطويل والكشيدة في المتن (<span>{state.kashidaIntensity}</span>%)
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={state.kashidaIntensity}
            onChange={(e) => setField("kashidaIntensity", Number(e.target.value))}
          />
        </div>

        <div className="field-row">
          <div className="field-group flex-1">
            <label>أقصى مد في الكلمة الواحدة</label>
            <CustomSelect
              value={String(state.maxKashidaPerWord)}
              onChange={(val) => setField("maxKashidaPerWord", Number(val))}
              options={MAX_KASHIDA_OPTIONS}
            />
          </div>
          <div className="field-group flex-1">
            <label>محاذاة السطر الأخير</label>
            <CustomSelect
              value={state.bodyLastLineAlign}
              onChange={(val) => setField("bodyLastLineAlign", val)}
              options={BODY_ALIGN_OPTIONS}
            />
          </div>
        </div>
      </div>

      {/* خط وأبعاد العنوان والأبيات (متاح في جميع القوالب) */}
      <div className="control-card">
        <div className="card-header" style={{ alignItems: "center" }}>
          <span className="step-num">أ</span>
          <div style={{ flex: 1 }}>
            <h3>خط وأبعاد العنوان / الأبيات الشعرية</h3>
            <p>عائلات خط ثمانية والخطوط الأدبية والتراثية المختارة</p>
          </div>
          {state.showQuoteSection === false && (
            <button
              type="button"
              className="mini-btn"
              onClick={() => setField("showQuoteSection", true)}
            >
              + إظهار العنوان في اللوحة
            </button>
          )}
        </div>

        <div className="field-row">
          <div className="field-group flex-2">
            <label>خط بيت الشعر / العنوان</label>
            <CustomSelect
              value={state.quoteFont}
              onChange={(val) => setField("quoteFont", val)}
              groups={quoteGroups}
              isFontSelect
            />
          </div>
          <div className="field-group flex-1">
            <label>وزن الخط</label>
            <CustomSelect
              value={String(state.quoteWeight)}
              onChange={(val) => setField("quoteWeight", val)}
              options={QUOTE_WEIGHT_OPTIONS}
            />
          </div>
        </div>

        <div className="field-row">
          <div className="field-group flex-1">
            <label>
              حجم خط العنوان / البيت (<span>{state.quoteSize}</span>px)
            </label>
            <input
              type="range"
              min="28"
              max="260"
              value={state.quoteSize}
              onChange={(e) => setField("quoteSize", Number(e.target.value))}
            />
          </div>
          <div className="field-group flex-1">
            <label>
              تباعد أسطر العنوان (<span>{state.quoteLineHeight}</span>)
            </label>
            <input
              type="range"
              min="1.0"
              max="2.4"
              step="0.02"
              value={state.quoteLineHeight}
              onChange={(e) => setField("quoteLineHeight", Number(e.target.value))}
            />
          </div>
        </div>

        <div className="field-row">
          <div className="field-group flex-1">
            <label>
              حجم خط القائل / الشاعر (<span>{state.poetSize}</span>px)
            </label>
            <input
              type="range"
              min="20"
              max="68"
              value={state.poetSize}
              onChange={(e) => setField("poetSize", Number(e.target.value))}
            />
          </div>
          <div className="field-group flex-1">
            <label>
              عرض كتلة العنوان (<span>{state.quoteWidth}</span>px)
            </label>
            <input
              type="range"
              min="380"
              max="960"
              value={state.quoteWidth}
              onChange={(e) => setField("quoteWidth", Number(e.target.value))}
            />
          </div>
        </div>
      </div>

      {/* خط وأبعاد الشرح والمتن والمقتبس (متاح في جميع القوالب) */}
      <div className="control-card">
        <div className="card-header" style={{ alignItems: "center" }}>
          <span className="step-num">ب</span>
          <div style={{ flex: 1 }}>
            <h3>خط وأبعاد المتن / الشرح / المقتبس</h3>
            <p>التحكم الدقيق بحجم النص وتباعد الأسطر وعرض العمود في أي قالب</p>
          </div>
          {state.showBodySection === false && (
            <button
              type="button"
              className="mini-btn"
              onClick={() => setField("showBodySection", true)}
            >
              + إظهار المتن في اللوحة
            </button>
          )}
        </div>

        <div className="field-row">
          <div className="field-group flex-2">
            <label>خط فقرة المتن / الشرح</label>
            <CustomSelect
              value={state.bodyFont}
              onChange={(val) => setField("bodyFont", val)}
              groups={bodyGroups}
              isFontSelect
            />
          </div>
          <div className="field-group flex-1">
            <label>وزن الخط</label>
            <CustomSelect
              value={String(state.bodyWeight)}
              onChange={(val) => setField("bodyWeight", val)}
              options={BODY_WEIGHT_OPTIONS}
            />
          </div>
        </div>

        <div className="field-row">
          <div className="field-group flex-1">
            <label>
              حجم خط المتن (<span>{state.bodySize}</span>px)
            </label>
            <input
              type="range"
              min="22"
              max="64"
              step="0.5"
              value={state.bodySize}
              onChange={(e) => setField("bodySize", Number(e.target.value))}
            />
          </div>
          <div className="field-group flex-1">
            <label>
              تباعد الأسطر (<span>{state.bodyLineHeight}</span>)
            </label>
            <input
              type="range"
              min="1.3"
              max="2.6"
              step="0.02"
              value={state.bodyLineHeight}
              onChange={(e) => setField("bodyLineHeight", Number(e.target.value))}
            />
          </div>
        </div>

        <div className="field-group">
          <label>
            عرض عمود الفقرة (<span>{state.bodyWidth}</span>px)
          </label>
          <input
            type="range"
            min="460"
            max="960"
            value={state.bodyWidth}
            onChange={(e) => setField("bodyWidth", Number(e.target.value))}
          />
        </div>
      </div>

      {/* رفع خط مخصص */}
      <div className="upload-font-bar">
        <label htmlFor="inputCustomFontUpload" className="btn btn-outline-full">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          <span>+ رفع ملف خط إضافي من جهازك (TTF / OTF / WOFF2)</span>
        </label>
        <input
          type="file"
          id="inputCustomFontUpload"
          accept=".ttf,.otf,.woff,.woff2"
          hidden
          onChange={(e) => {
            const f = e.target.files && e.target.files[0];
            if (f) uploadCustomFont(f);
            e.target.value = "";
          }}
        />
      </div>
    </section>
  );
}
