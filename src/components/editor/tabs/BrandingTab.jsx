import React from "react";
import { useStudio } from "../../../state/StudioContext.jsx";
import CustomSelect from "../../ui/CustomSelect.jsx";
import ColorField from "../../ui/ColorField.jsx";

const PRIMARY_LOGO_OPTIONS = [
  { value: "rola-abdulghani-dual", label: "ثنائي المخطوطة: «رولا | عبدالغني» (المعتمد)" },
  { value: "rola-mask", label: "مخطوطة «رولا» المفرغة" },
  { value: "abdulghani-mask", label: "مخطوطة «عبدالغني» المفرغة" },
  { value: "rola-sky", label: "شعار «رولا» السماوي (أيقونة الموقع)" },
  { value: "custom-text", label: "نص مخصص بخط عربي" },
  { value: "custom-image", label: "شعار مخصص مرفوع (PNG / SVG)" },
  { value: "none", label: "إخفاء الشعار" }
];

const LOGO_POSITION_OPTIONS = [
  { value: "top-right", label: "أعلى اليمين" },
  { value: "top-center", label: "أعلى الوسط" },
  { value: "top-left", label: "أعلى اليسار" },
  { value: "bottom-center", label: "أسفل الوسط" }
];

const EXTRA_LOGO_OPTIONS = [
  { value: "abdulghani-mask", label: "مخطوطة «عبدالغني» المفرغة" },
  { value: "rola-mask", label: "مخطوطة «رولا» المفرغة" },
  { value: "rola-sky", label: "شعار «رولا» السماوي" },
  { value: "custom-text", label: "نص مكتوب بالخط" },
  { value: "custom-image", label: "صورة شعار (PNG/SVG)" }
];

const SHADOW_TARGET_OPTIONS = [
  { value: "none", label: "بدون ظل" },
  { value: "logo", label: "ظل على الشعار نفسه" },
  { value: "frame", label: "ظل على إطار/خلفية الشعار" },
  { value: "both", label: "ظل على الشعار والإطار معاً" }
];

export default function BrandingTab() {
  const {
    state,
    setField,
    updateState,
    uploadCustomLogo,
    uploadExtraLogoImage,
    savedTemplates,
    applySavedTemplate,
    deleteSavedTemplate,
    exportTemplatesJson,
    importTemplatesJson
  } = useStudio();

  const extraLogos = Array.isArray(state.extraLogos) ? state.extraLogos : [];
  const showDividerControls =
    state.logoMode === "rola-abdulghani-dual" || extraLogos.length > 0;

  const handleAddExtraLogo = () => {
    const defaultExtraMode =
      state.logoMode === "abdulghani-mask" ? "rola-mask" : "abdulghani-mask";
    const newLogo = {
      id: `exlogo-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      mode: defaultExtraMode,
      text: "عبدالغني",
      scale: 95,
      color: state.logoColor || "#1A3673",
      imageDataUrl: null
    };
    setField("extraLogos", [...extraLogos, newLogo]);
  };

  const updateExtraLogo = (id, patch) => {
    updateState((prev) => ({
      ...prev,
      extraLogos: (prev.extraLogos || []).map((item) =>
        item.id === id ? { ...item, ...patch } : item
      )
    }));
  };

  const removeExtraLogo = (id) => {
    updateState((prev) => ({
      ...prev,
      extraLogos: (prev.extraLogos || []).filter((item) => item.id !== id)
    }));
  };

  return (
    <section className="tab-panel">
      <div className="control-card">
        <div className="card-header">
          <span className="step-num">🏷️</span>
          <div>
            <h3>شعارات رولا وعبدالغني والزخارف الهندسية</h3>
            <p>تحكم بمخطوطتي &quot;رولا&quot; و&quot;عبدالغني&quot; والشعار السماوي والأيقونات الهندسية</p>
          </div>
        </div>

        <div className="field-row">
          <div className="field-group flex-1">
            <label>نوع الشعار الأساسي</label>
            <CustomSelect
              value={state.logoMode}
              onChange={(val) => setField("logoMode", val)}
              options={PRIMARY_LOGO_OPTIONS}
            />
          </div>
          <div className="field-group flex-1">
            <label>موضع الشعار في اللوحة</label>
            <CustomSelect
              value={state.logoPosition || "top-right"}
              onChange={(val) =>
                updateState({
                  logoPosition: val,
                  t7LogoPos: val
                })
              }
              options={LOGO_POSITION_OPTIONS}
            />
          </div>
        </div>

        <div className="field-row">
          <div className="field-group flex-1">
            <label>
              حجم الشعار (<span>{state.logoScale}</span>%)
            </label>
            <input
              type="range"
              min="50"
              max="180"
              value={state.logoScale}
              onChange={(e) => setField("logoScale", Number(e.target.value))}
            />
          </div>
          <div className="field-group flex-1">
            <label>
              إزاحة أفقية (<span>{state.logoOffsetX ?? 0}</span>px)
            </label>
            <input
              type="range"
              min="-320"
              max="320"
              value={state.logoOffsetX ?? 0}
              onChange={(e) => setField("logoOffsetX", Number(e.target.value))}
            />
          </div>
          <div className="field-group flex-1">
            <label>
              إزاحة عمودية (<span>{state.logoOffsetY ?? 0}</span>px)
            </label>
            <input
              type="range"
              min="-220"
              max="260"
              value={state.logoOffsetY ?? 0}
              onChange={(e) => setField("logoOffsetY", Number(e.target.value))}
            />
          </div>
        </div>

        {state.logoMode === "custom-text" && (
          <div className="field-group">
            <label>نص الشعار</label>
            <input
              type="text"
              value={state.logoText || ""}
              placeholder="رولا"
              onChange={(e) => setField("logoText", e.target.value)}
            />
          </div>
        )}

        {state.logoMode === "custom-image" && (
          <div className="field-group">
            <label htmlFor="inputPrimaryLogoUpload" className="btn btn-outline-full">
              + اختر صورة الشعار الأول (PNG / SVG)
            </label>
            <input
              type="file"
              id="inputPrimaryLogoUpload"
              accept="image/*"
              hidden
              onChange={(e) => {
                const f = e.target.files && e.target.files[0];
                if (f) uploadCustomLogo(f);
                e.target.value = "";
              }}
            />
          </div>
        )}

        {/* الشعارات الإضافية والخط الفاصل */}
        <div className="word-shaper-box" style={{ marginTop: "6px" }}>
          <div className="label-with-action">
            <span className="shaper-title">➕ شعارات إضافية وفواصل الهوية</span>
            <button type="button" className="mini-btn" onClick={handleAddExtraLogo}>
              + إضافة شعار آخر
            </button>
          </div>

          {extraLogos.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {extraLogos.map((item, index) => {
                const fileInputId = `extraLogoFile_${item.id}`;
                return (
                  <div
                    key={item.id}
                    style={{
                      background: "var(--bg-card)",
                      border: "1px solid var(--border-subtle)",
                      borderRadius: "8px",
                      padding: "10px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px"
                    }}
                  >
                    <div className="label-with-action">
                      <strong style={{ fontSize: "12.5px", color: "var(--accent-bright)" }}>
                        الشعار الإضافي ({index + 2})
                      </strong>
                      <button
                        type="button"
                        className="mini-btn"
                        style={{ color: "#f87171", borderColor: "rgba(248,113,113,0.3)" }}
                        onClick={() => removeExtraLogo(item.id)}
                      >
                        حذف ×
                      </button>
                    </div>

                    <div className="field-row">
                      <div className="field-group flex-1">
                        <label>نوع الشعار</label>
                        <CustomSelect
                          value={item.mode}
                          onChange={(val) => updateExtraLogo(item.id, { mode: val })}
                          options={EXTRA_LOGO_OPTIONS}
                        />
                      </div>
                      <div className="field-group flex-1">
                        <label>
                          الحجم (<span>{item.scale || 95}</span>%)
                        </label>
                        <input
                          type="range"
                          min="40"
                          max="180"
                          value={item.scale || 95}
                          onChange={(e) =>
                            updateExtraLogo(item.id, { scale: Number(e.target.value) })
                          }
                        />
                      </div>
                    </div>

                    <div className="field-row">
                      <div className="field-group flex-1">
                        {item.mode === "custom-text" ? (
                          <>
                            <label>نص الشعار</label>
                            <input
                              type="text"
                              value={item.text || ""}
                              placeholder="مثال: عبدالغني"
                              onChange={(e) => updateExtraLogo(item.id, { text: e.target.value })}
                            />
                          </>
                        ) : item.mode === "custom-image" ? (
                          <>
                            <label
                              htmlFor={fileInputId}
                              className="btn btn-outline-full"
                              style={{ padding: "7px", fontSize: "12px" }}
                            >
                              + اختر صورة الشعار
                            </label>
                            <input
                              type="file"
                              id={fileInputId}
                              accept="image/*"
                              hidden
                              onChange={(e) => {
                                const f = e.target.files && e.target.files[0];
                                if (f) uploadExtraLogoImage(item.id, f);
                                e.target.value = "";
                              }}
                            />
                          </>
                        ) : item.mode === "abdulghani-mask" ? (
                          <small style={{ color: "var(--text-muted)" }}>
                            يستخدم مخطوطة «عبدالغني» المعتمدة
                          </small>
                        ) : item.mode === "rola-sky" ? (
                          <small style={{ color: "var(--text-muted)" }}>
                            يستخدم أيقونة «رولا» السماوية
                          </small>
                        ) : (
                          <small style={{ color: "var(--text-muted)" }}>
                            يستخدم مخطوطة «رولا» المعتمدة
                          </small>
                        )}
                      </div>

                      <ColorField
                        label="لون الشعار"
                        value={item.color || state.logoColor || "#1A3673"}
                        onChange={(val) => updateExtraLogo(item.id, { color: val })}
                        className="flex-1"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {showDividerControls && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                paddingTop: "10px",
                borderTop: "1px solid var(--border-subtle)"
              }}
            >
              <div className="shaper-title" style={{ color: "var(--text-main)" }}>
                📏 إعدادات الخط الفاصل بين الشعارات (رولا | عبدالغني)
              </div>
              <div className="field-row">
                <div className="field-group flex-1">
                  <label>
                    طول الخط الفاصل (<span>{state.logoDividerLength ?? 48}</span>px)
                  </label>
                  <input
                    type="range"
                    min="10"
                    max="130"
                    value={state.logoDividerLength ?? 48}
                    onChange={(e) => setField("logoDividerLength", Number(e.target.value))}
                  />
                </div>
                <div className="field-group flex-1">
                  <label>
                    عرض / سماكة الخط (<span>{state.logoDividerThickness ?? 2.5}</span>px)
                  </label>
                  <input
                    type="range"
                    min="0.5"
                    max="14"
                    step="0.5"
                    value={state.logoDividerThickness ?? 2.5}
                    onChange={(e) => setField("logoDividerThickness", Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="field-row">
                <div className="field-group flex-1">
                  <label>
                    المسافة حول الخط (<span>{state.logoDividerGap ?? 22}</span>px)
                  </label>
                  <input
                    type="range"
                    min="6"
                    max="70"
                    value={state.logoDividerGap ?? 22}
                    onChange={(e) => setField("logoDividerGap", Number(e.target.value))}
                  />
                </div>
                <ColorField
                  label="لون الخط الفاصل"
                  value={state.logoDividerColor || state.logoColor || "#0284C7"}
                  onChange={(val) => setField("logoDividerColor", val)}
                  className="flex-1"
                />
              </div>
            </div>
          )}
        </div>

        {/* خلفية الشعار */}
        <div className="word-shaper-box" style={{ marginTop: "6px" }}>
          <label
            className="switch-row"
            style={{ background: "transparent", border: "none", padding: "2px 0" }}
          >
            <div>
              <strong>إضافة كبسولة / خلفية ملونة للشعار</strong>
              <small>إطار أنيق خلف مجموعة الشعارات مع تحكم باللون والاستدارة</small>
            </div>
            <input
              type="checkbox"
              checked={Boolean(state.logoBgEnabled)}
              onChange={(e) => setField("logoBgEnabled", e.target.checked)}
            />
          </label>

          {state.logoBgEnabled && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                paddingTop: "8px",
                borderTop: "1px solid var(--border-subtle)"
              }}
            >
              <div className="field-row">
                <ColorField
                  label="لون خلفية الشعار"
                  value={state.logoBgColor || "#142857"}
                  onChange={(val) => setField("logoBgColor", val)}
                  className="flex-1"
                />
                <div className="field-group flex-1">
                  <label>
                    حجم الخلفية حول الشعار (<span>{state.logoBgPadding ?? 22}</span>px)
                  </label>
                  <input
                    type="range"
                    min="6"
                    max="60"
                    value={state.logoBgPadding ?? 22}
                    onChange={(e) => setField("logoBgPadding", Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="field-row">
                <div className="field-group flex-1">
                  <label>
                    حدة / دائرية الإطار (<span>{state.logoBgRadius ?? 50}</span>%)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={state.logoBgRadius ?? 50}
                    onChange={(e) => setField("logoBgRadius", Number(e.target.value))}
                  />
                </div>
                <div className="field-group flex-1">
                  <label>
                    شفافية الإطار (<span>{state.logoBgOpacity ?? 100}</span>%)
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={state.logoBgOpacity ?? 100}
                    onChange={(e) => setField("logoBgOpacity", Number(e.target.value))}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ظل الشعار */}
        <div className="word-shaper-box" style={{ marginTop: "6px" }}>
          <div className="field-row">
            <div className="field-group flex-2">
              <label>إضافة ظل للشعار أو للإطار</label>
              <CustomSelect
                value={state.logoShadowTarget || "none"}
                onChange={(val) => setField("logoShadowTarget", val)}
                options={SHADOW_TARGET_OPTIONS}
              />
            </div>
            <ColorField
              label="لون الظل"
              value={state.logoShadowColor || "#000000"}
              onChange={(val) => setField("logoShadowColor", val)}
              className="flex-1"
            />
          </div>

          {state.logoShadowTarget && state.logoShadowTarget !== "none" && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                paddingTop: "8px",
                borderTop: "1px solid var(--border-subtle)"
              }}
            >
              <div className="field-row">
                <div className="field-group flex-1">
                  <label>
                    قوة الظل (<span>{state.logoShadowStrength ?? 38}</span>%)
                  </label>
                  <input
                    type="range"
                    min="5"
                    max="100"
                    value={state.logoShadowStrength ?? 38}
                    onChange={(e) => setField("logoShadowStrength", Number(e.target.value))}
                  />
                </div>
                <div className="field-group flex-1">
                  <label>
                    نعومة الظل (<span>{state.logoShadowBlur ?? 18}</span>px)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="50"
                    value={state.logoShadowBlur ?? 18}
                    onChange={(e) => setField("logoShadowBlur", Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="field-group">
                <label>
                  بُعد الظل العمودي (<span>{state.logoShadowOffsetY ?? 8}</span>px)
                </label>
                <input
                  type="range"
                  min="-20"
                  max="30"
                  value={state.logoShadowOffsetY ?? 8}
                  onChange={(e) => setField("logoShadowOffsetY", Number(e.target.value))}
                />
              </div>
            </div>
          )}
        </div>

        {/* الزخارف الهندسية */}
        <div className="toggle-list" style={{ marginTop: "10px" }}>
          <label className="switch-row">
            <div>
              <strong>أيقونة المعين الهندسية العلوية (⊡)</strong>
              <small>المربع الصغير بداخله معين في أعلى يسار البطاقة العلوية</small>
            </div>
            <input
              type="checkbox"
              checked={Boolean(state.showTopOrnament)}
              onChange={(e) => setField("showTopOrnament", e.target.checked)}
            />
          </label>

          <label className="switch-row">
            <div>
              <strong>أيقونة المثلثين المتقابلين السفلية (⋈)</strong>
              <small>العلامة الهندسية في أسفل يمين البطاقة السفلية</small>
            </div>
            <input
              type="checkbox"
              checked={Boolean(state.showBottomOrnament)}
              onChange={(e) => setField("showBottomOrnament", e.target.checked)}
            />
          </label>
        </div>
      </div>

      {/* القوالب المحفوظة */}
      <div className="control-card">
        <div className="card-header">
          <span className="step-num">💾</span>
          <div>
            <h3>قوالبي المحفوظة في استوديو رولا</h3>
            <p>احفظ إعداداتك المفضلة واستعدها بضغطة واحدة، أو انقلها لجوالك</p>
          </div>
        </div>

        <div className="saved-templates-list">
          {savedTemplates.map((item) => (
            <div key={item.id} className="saved-template-item">
              <div className="saved-template-info">
                <strong>{item.name}</strong>
                <small>{item.createdAt}</small>
              </div>
              <div className="saved-template-actions">
                <button
                  type="button"
                  className="mini-btn"
                  onClick={() => applySavedTemplate(item)}
                >
                  تطبيق
                </button>
                {item.id !== "default-4" && (
                  <button
                    type="button"
                    className="mini-btn"
                    style={{ color: "#f87171", borderColor: "rgba(248,113,113,0.3)" }}
                    onClick={() => deleteSavedTemplate(item.id)}
                  >
                    حذف
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="template-io-row">
          <button
            type="button"
            className="btn btn-secondary flex-1"
            onClick={exportTemplatesJson}
          >
            تصدير القوالب (ملف JSON)
          </button>
          <label
            htmlFor="inputImportTemplatesJson"
            className="btn btn-ghost flex-1"
            style={{ justifyContent: "center", cursor: "pointer" }}
          >
            استيراد قوالب
          </label>
          <input
            type="file"
            id="inputImportTemplatesJson"
            accept=".json"
            hidden
            onChange={(e) => {
              const f = e.target.files && e.target.files[0];
              if (f) importTemplatesJson(f);
              e.target.value = "";
            }}
          />
        </div>
      </div>
    </section>
  );
}
