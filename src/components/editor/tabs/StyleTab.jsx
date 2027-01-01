import React from "react";
import { useStudio } from "../../../state/StudioContext.jsx";
import { PALETTE_LIST } from "../../../data/palettes.js";
import CustomSelect from "../../ui/CustomSelect.jsx";
import ColorField from "../../ui/ColorField.jsx";

const CANVAS_ASPECT_OPTIONS = [
  { value: "square", label: "مربع (1080 × 1080)" },
  { value: "portrait", label: "بورتريه إنستغرام (1080 × 1350)" },
  { value: "parchment", label: "مخطوطة طولية (1080 × 1560)" },
  { value: "story", label: "ستوري وريلز (1080 × 1920)" }
];

const SURFACE_LAYOUT_OPTIONS = [
  { value: "single", label: "لوحة كاملة موحّدة (Single Surface)" },
  { value: "two-cards", label: "بطاقتان متداخلتان بإطار وظل" },
  { value: "full-bleed", label: "غلاف صورة علوي ممتد + بطاقة سفلية" }
];

export default function StyleTab() {
  const {
    state,
    setField,
    updateState,
    activePalette,
    applyPalette,
    hasTopCardBg,
    uploadTopCardBg,
    removeTopCardBg,
    resetTopImageAdjustments
  } = useStudio();

  const surfaceMode = state.surfaceLayoutMode || "single";
  const isSingleSurface = surfaceMode === "single";

  const topCardColorLabel = isSingleSurface ? "لون خلفية اللوحة" : "البطاقة العلوية";

  return (
    <section className="tab-panel">
      {/* ١. مقاس اللوحة ونمط السطح وتأثيرات الورق (متاح في جميع القوالب) */}
      <div className="control-card highlight-card">
        <div className="card-header">
          <span className="step-num">📐</span>
          <div>
            <h3>مقاس اللوحة ونمط السطح والتأثيرات</h3>
            <p>تغيير أبعاد التصميم أو التبديل بين اللوحة الموحّدة والبطاقتين وتعتيق الورق في أي قالب</p>
          </div>
        </div>

        <div className="field-row">
          <div className="field-group flex-1">
            <label>مقاس اللوحة (Aspect Ratio)</label>
            <CustomSelect
              value={state.canvasAspectRatio || "story"}
              onChange={(val) =>
                updateState({
                  canvasAspectRatio: val,
                  t7AspectRatio: val === "parchment" ? "portrait" : val,
                  t8AspectRatio: val
                })
              }
              options={CANVAS_ASPECT_OPTIONS}
            />
          </div>
          <div className="field-group flex-1">
            <label>نمط تقسيم السطح</label>
            <CustomSelect
              value={surfaceMode}
              onChange={(val) =>
                updateState({
                  surfaceLayoutMode: val,
                  topCardStyle: val === "full-bleed" ? "full-bleed" : "card"
                })
              }
              options={SURFACE_LAYOUT_OPTIONS}
            />
          </div>
        </div>

        {!isSingleSurface && (
          <>
            <div className="field-row">
              <div className="field-group flex-1">
                <label>
                  ارتفاع البطاقة العلوية (<span>{state.topCardHeight}</span>px)
                </label>
                <input
                  type="range"
                  min="340"
                  max="900"
                  value={state.topCardHeight}
                  onChange={(e) => setField("topCardHeight", Number(e.target.value))}
                />
              </div>
              <div className="field-group flex-1">
                <label>
                  استدارة الحواف (<span>{state.cardRadius}</span>px)
                </label>
                <input
                  type="range"
                  min="0"
                  max="120"
                  value={state.cardRadius}
                  onChange={(e) => setField("cardRadius", Number(e.target.value))}
                />
              </div>
            </div>

            <div className="field-group">
              <label>
                قوة ظل البطاقة العلوية (<span>{state.shadowStrength}</span>%)
              </label>
              <input
                type="range"
                min="0"
                max="95"
                value={state.shadowStrength}
                onChange={(e) => setField("shadowStrength", Number(e.target.value))}
              />
            </div>
          </>
        )}

        <div className="toggle-list">
          <label className="switch-row">
            <div>
              <strong>تأثير الورق العاجي المعتّق (Paper Texture)</strong>
              <small>يضيف ملمس الورق الطبيعي الناعم وتعتيق الحواف التراثي على اللوحة</small>
            </div>
            <input
              type="checkbox"
              checked={Boolean(state.paperTextureEnabled)}
              onChange={(e) =>
                updateState({
                  paperTextureEnabled: e.target.checked,
                  t6PaperTexture: e.target.checked,
                  t8PaperTexture: e.target.checked
                })
              }
            />
          </label>

          <label className="switch-row">
            <div>
              <strong>إطار داخلي ناعم حول اللوحة (Inner Frame)</strong>
              <small>خط رفيع أنيق يحيط بأطراف التصميم في أي قالب</small>
            </div>
            <input
              type="checkbox"
              checked={Boolean(state.showInnerFrame)}
              onChange={(e) =>
                updateState({
                  showInnerFrame: e.target.checked,
                  t7ShowFrame: e.target.checked
                })
              }
            />
          </label>
        </div>
      </div>

      {/* ٢. لوحات الألوان ومنتقيات الألوان */}
      <div className="control-card">
        <div className="card-header">
          <span className="step-num">🎨</span>
          <div>
            <h3>لوحات ألوان استوديو رولا (Palettes)</h3>
            <p>تناغمات سماوية وملكية وتراثية منتقاة بعناية</p>
          </div>
        </div>

        <div className="palette-grid">
          {PALETTE_LIST.map((pal) => (
            <button
              key={pal.id}
              type="button"
              className={`palette-chip${activePalette === pal.id ? " active" : ""}`}
              onClick={() => applyPalette(pal.id)}
            >
              <span className="pal-swatches">
                {pal.swatches.map((hex, idx) => (
                  <i key={idx} style={{ background: hex }} />
                ))}
              </span>
              <span>{pal.label}</span>
            </button>
          ))}
        </div>

        <div className="color-pickers-grid">
          {!isSingleSurface && (
            <ColorField
              label="خلفية التصميم الخارجية"
              value={state.bgColor}
              onChange={(val) => setField("bgColor", val)}
            />
          )}

          <ColorField
            label={topCardColorLabel}
            value={state.topCardColor}
            onChange={(val) => setField("topCardColor", val)}
          />

          {!isSingleSurface && (
            <ColorField
              label="البطاقة السفلية"
              value={state.bottomCardColor}
              onChange={(val) => setField("bottomCardColor", val)}
            />
          )}

          <ColorField
            label="لون نص العنوان / الأبيات"
            value={state.quoteTextColor}
            onChange={(val) => setField("quoteTextColor", val)}
          />

          <ColorField
            label="لون الترويسة والفواصل الزخرفية"
            value={state.t6HighlightColor || "#38BDF8"}
            onChange={(val) => setField("t6HighlightColor", val)}
          />

          <ColorField
            label="لون نص المتن ومخطوطة الكتاب"
            value={state.bodyTextColor}
            onChange={(val) => setField("bodyTextColor", val)}
          />

          <ColorField
            label="لون شعار الهوية (رولا / عبدالغني)"
            value={state.logoColor}
            onChange={(val) => setField("logoColor", val)}
          />
        </div>
      </div>

      {/* ٣. صورة الخلفية وتوزينها الكامل (متاحة في جميع القوالب) */}
      <div className="control-card highlight-card">
        <div className="card-header">
          <span className="step-num">🖼️</span>
          <div>
            <h3>{isSingleSurface ? "صورة خلفية اللوحة" : "صورة خلفية البطاقة العلوية"}</h3>
            <p>
              {isSingleSurface
                ? "أضف صورة خلفية لكامل التصميم مع تحكم بالتكبير والتعتيم والألوان"
                : "ضع صورة داخل البطاقة العلوية ويظهر النص فوقها بوضوح"}
            </p>
          </div>
        </div>

        <div className="field-row">
          <label
            htmlFor="inputStyleTopCardBg"
            className="btn btn-outline-full flex-2"
            style={{ margin: 0 }}
          >
            {isSingleSurface
              ? "+ اختر صورة خلفية للتصميم"
              : "+ اختر صورة لخلفية البطاقة العلوية"}
          </label>
          <input
            type="file"
            id="inputStyleTopCardBg"
            accept="image/*"
            hidden
            onChange={(e) => {
              const f = e.target.files && e.target.files[0];
              if (f) uploadTopCardBg(f);
              e.target.value = "";
            }}
          />

          {hasTopCardBg && (
            <button
              type="button"
              className="btn btn-ghost"
              style={{ color: "#f87171", borderColor: "rgba(248,113,113,0.3)" }}
              onClick={removeTopCardBg}
            >
              حذف الصورة ×
            </button>
          )}
        </div>

        {hasTopCardBg && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              paddingTop: "8px",
              borderTop: "1px solid var(--border-subtle)"
            }}
          >
            <div className="shaper-title">🎯 موضع الصورة وحجمها</div>
            <small style={{ color: "var(--text-muted)", marginTop: "-6px" }}>
              يمكنك أيضاً سحب الصورة بالماوس أو بعجلة الفأرة مباشرة على المعاينة
            </small>

            <div className="field-row">
              <div className="field-group flex-1">
                <label>
                  تكبير الصورة (<span>{state.topCardImgZoom}</span>%)
                </label>
                <input
                  type="range"
                  min="100"
                  max="300"
                  value={state.topCardImgZoom}
                  onChange={(e) => setField("topCardImgZoom", Number(e.target.value))}
                />
              </div>
              <div className="field-group flex-1">
                <label>
                  أفقياً (<span>{state.topCardImgX}</span>%)
                </label>
                <input
                  type="range"
                  min="-100"
                  max="100"
                  value={state.topCardImgX}
                  onChange={(e) => setField("topCardImgX", Number(e.target.value))}
                />
              </div>
              <div className="field-group flex-1">
                <label>
                  عمودياً (<span>{state.topCardImgY}</span>%)
                </label>
                <input
                  type="range"
                  min="-100"
                  max="100"
                  value={state.topCardImgY}
                  onChange={(e) => setField("topCardImgY", Number(e.target.value))}
                />
              </div>
            </div>

            <div className="shaper-title" style={{ marginTop: "4px" }}>
              ⚖️ توزين الصورة (الألوان والإضاءة)
            </div>
            <div className="field-row">
              <div className="field-group flex-1">
                <label>
                  السطوع (<span>{state.topCardImgBrightness}</span>%)
                </label>
                <input
                  type="range"
                  min="20"
                  max="180"
                  value={state.topCardImgBrightness}
                  onChange={(e) => setField("topCardImgBrightness", Number(e.target.value))}
                />
              </div>
              <div className="field-group flex-1">
                <label>
                  التباين (<span>{state.topCardImgContrast}</span>%)
                </label>
                <input
                  type="range"
                  min="30"
                  max="200"
                  value={state.topCardImgContrast}
                  onChange={(e) => setField("topCardImgContrast", Number(e.target.value))}
                />
              </div>
            </div>

            <div className="field-row">
              <div className="field-group flex-1">
                <label>
                  التشبع (<span>{state.topCardImgSaturation}</span>%)
                </label>
                <input
                  type="range"
                  min="0"
                  max="200"
                  value={state.topCardImgSaturation}
                  onChange={(e) => setField("topCardImgSaturation", Number(e.target.value))}
                />
              </div>
              <div className="field-group flex-1">
                <label>
                  الدفء / البرودة (<span>{state.topCardImgWarmth}</span>)
                </label>
                <input
                  type="range"
                  min="-60"
                  max="60"
                  value={state.topCardImgWarmth}
                  onChange={(e) => setField("topCardImgWarmth", Number(e.target.value))}
                />
              </div>
            </div>

            <div className="field-row">
              <div className="field-group flex-1">
                <label>
                  تمويه الصورة (<span>{state.topCardImgBlur}</span>px)
                </label>
                <input
                  type="range"
                  min="0"
                  max="24"
                  step="0.5"
                  value={state.topCardImgBlur}
                  onChange={(e) => setField("topCardImgBlur", Number(e.target.value))}
                />
              </div>
              <div className="field-group flex-1">
                <label>
                  تعتيم لوني لوضوح النص (<span>{state.topCardOverlay}</span>%)
                </label>
                <input
                  type="range"
                  min="0"
                  max="95"
                  value={state.topCardOverlay}
                  onChange={(e) => setField("topCardOverlay", Number(e.target.value))}
                />
              </div>
            </div>

            <label className="switch-row">
              <div>
                <strong>تعتيم متدرّج (أخف أعلى الصورة وأغمق عند النص)</strong>
                <small>مثالي للصور الفوتوغرافية والأغلفة الأدبية</small>
              </div>
              <input
                type="checkbox"
                checked={Boolean(state.topCardOverlayGradient)}
                onChange={(e) => setField("topCardOverlayGradient", e.target.checked)}
              />
            </label>

            <button
              type="button"
              className="btn btn-ghost"
              style={{ justifyContent: "center" }}
              onClick={resetTopImageAdjustments}
            >
              ↺ إعادة توزين الصورة للوضع الأصلي
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
