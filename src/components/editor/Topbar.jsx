import React, { useMemo } from "react";
import { useStudio } from "../../state/StudioContext.jsx";
import { TOPBAR_TEMPLATE_OPTIONS } from "../../data/templatesCatalog.js";
import { getArtboardDimensions } from "../../engine/renderers/index.js";
import CustomSelect from "../ui/CustomSelect.jsx";

export default function Topbar({ onBackHome }) {
  const {
    state,
    applyTemplatePreset,
    saveCurrentAsTemplate,
    exportScale,
    setExportScale,
    exportPng
  } = useStudio();

  const { W, H } = getArtboardDimensions(state);

  const exportOptions = useMemo(
    () => [
      { value: "1", label: `${W}×${H} (HD)` },
      { value: "2", label: `${W * 2}×${H * 2} (Ultra 4K)` }
    ],
    [W, H]
  );

  return (
    <header className="topbar">
      <div className="topbar-brand">
        <button
          type="button"
          className="btn-back-home"
          onClick={onBackHome}
          title="الرجوع إلى الصفحة الرئيسية ومعرض قوالب رولا"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          <span>الرئيسية</span>
        </button>

        <div
          className="brand-logo-wrap"
          onClick={onBackHome}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && onBackHome()}
          title="استوديو رولا — الصفحة الرئيسية"
        >
          <img
            src="./assets/images/rola-sky-logo.png"
            alt="شعار استوديو رولا السماوي"
            className="brand-sky-icon"
          />
          <div className="brand-title-box">
            <div className="brand-name-ar">استوديو رولا</div>
            <div className="brand-name-en">ROLA STUDIO</div>
          </div>
        </div>

        <div className="brand-info">
          <h1>استوديو رولا للتصميم والتحرير الفاخر</h1>
          <span className="badge-pill">
            هوية رولا وعبدالغني • محرك الكشيدة الذكية وقوالب المقولات
          </span>
        </div>
      </div>

      <div className="topbar-actions">
        <div className="field-group" style={{ margin: 0 }}>
          <CustomSelect
            value={state.activeTemplateId || "4"}
            onChange={(val) => applyTemplatePreset(val)}
            options={TOPBAR_TEMPLATE_OPTIONS}
            title="التبديل بين قوالب استوديو رولا الجاهزة"
          />
        </div>

        <button
          type="button"
          className="btn btn-ghost topbar-half-btn"
          onClick={() => applyTemplatePreset(state.activeTemplateId || "4")}
          title="استعادة النص والتصميم الأصلي للقالب الحالي"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          <span>استعادة الأصل</span>
        </button>

        <button
          type="button"
          className="btn btn-secondary topbar-half-btn"
          onClick={saveCurrentAsTemplate}
          title="حفظ الإعدادات الحالية كقالب جاهز"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
            <polyline points="17 21 17 13 7 13 7 21" />
            <polyline points="7 3 7 8 15 8" />
          </svg>
          <span>حفظ كقالب</span>
        </button>

        <div className="export-group">
          <CustomSelect
            value={exportScale}
            onChange={setExportScale}
            options={exportOptions}
            title="دقة التصدير"
          />
          <button type="button" className="btn btn-primary" onClick={exportPng}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span>تصدير PNG</span>
          </button>
        </div>
      </div>
    </header>
  );
}
