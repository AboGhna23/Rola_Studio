import React, { useMemo } from "react";
import { useStudio } from "../../../state/StudioContext.jsx";
import {
  PRESET_BOOK_GROUPS,
  BUILTIN_PRESET_BOOK_IDS
} from "../../../data/booksCatalog.js";
import CustomSelect from "../../ui/CustomSelect.jsx";

const STAMP_MODE_OPTIONS = [
  { value: "full", label: "المخطوطة كاملة" },
  { value: "title-only", label: "اسم الكتاب فقط" },
  { value: "custom-author", label: "+ كتابة المؤلف تحتها" }
];

export default function Template5Panel({ embedded = false }) {
  const {
    state,
    setField,
    savedBooks,
    selectT5Book,
    uploadT5BookStamp,
    removeT5BookStamp,
    saveCurrentBookToLibrary
  } = useStudio();

  const bookGroups = useMemo(() => {
    const groups = [...PRESET_BOOK_GROUPS];
    if (savedBooks.length > 0) {
      groups.push({
        label: "✦ كتب مخصصة محفوظة",
        options: savedBooks.map((bk) => ({
          value: bk.id,
          label: bk.label || bk.title
        }))
      });
    }
    groups.push({
      label: "✦ تخصيص أو رفع جديد",
      options: [
        { value: "custom-image", label: "🖼️ صورة اسم كتاب مرفوعة من جهازك" },
        { value: "custom-text", label: "✍️ كتابة عنوان كتاب ومؤلف بالخط" }
      ]
    });
    return groups;
  }, [savedBooks]);

  const bookId = state.t5BookId || "daa-wa-dawaa";
  const stampMode = state.t5StampMode || "full";
  const hasUploadedStamp = Boolean(state.t5CustomStampDataUrl);
  const isBuiltinBook = BUILTIN_PRESET_BOOK_IDS.has(bookId);

  let showCustomBox = false;
  let showTitleInput = false;
  let showAuthorFields = false;
  let showSaveBookBtn = false;

  if (isBuiltinBook && !hasUploadedStamp) {
    showCustomBox = stampMode === "custom-author";
    showTitleInput = false;
    showAuthorFields = stampMode === "custom-author";
    showSaveBookBtn = false;
  } else if (bookId === "custom-image" || hasUploadedStamp) {
    showCustomBox = true;
    showTitleInput = true;
    showAuthorFields = stampMode === "custom-author";
    showSaveBookBtn = !bookId.startsWith("saved-book-");
  } else {
    showCustomBox = true;
    showTitleInput = true;
    showAuthorFields = stampMode !== "title-only";
    showSaveBookBtn = bookId === "custom-text";
  }

  const innerControls = (
    <>
      <div className="field-row">
        <div className="field-group flex-2">
          <label>عنوان الكتاب المعتمد</label>
          <CustomSelect
            value={bookId}
            onChange={(val) => selectT5Book(val)}
            groups={bookGroups}
          />
        </div>
        <div className="field-group flex-1">
          <label>عرض المؤلف</label>
          <CustomSelect
            value={stampMode}
            onChange={(val) => setField("t5StampMode", val)}
            options={STAMP_MODE_OPTIONS}
          />
        </div>
      </div>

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
            🖼️ صورة اسم الكتاب / المخطوطة
          </label>
          {hasUploadedStamp && (
            <button
              type="button"
              className="mini-btn"
              style={{ color: "#f87171", borderColor: "rgba(248,113,113,0.3)" }}
              onClick={removeT5BookStamp}
            >
              ✕ حذف الصورة
            </button>
          )}
        </div>

        <label
          htmlFor="inputT5BookStampUpload"
          className="btn btn-outline-full"
          style={{ cursor: "pointer", marginBottom: "6px" }}
        >
          📤 + رفع صورة اسم الكتاب من جهازك (PNG / JPG)
        </label>
        <input
          type="file"
          id="inputT5BookStampUpload"
          accept="image/*"
          hidden
          onChange={(e) => {
            const f = e.target.files && e.target.files[0];
            if (f) uploadT5BookStamp(f);
            e.target.value = "";
          }}
        />

        {(hasUploadedStamp || bookId === "custom-image") && (
          <label
            className="toggle-chip"
            style={{
              justifyContent: "space-between",
              width: "100%",
              padding: "6px 10px",
              fontSize: "11.5px"
            }}
          >
            <span>تفريغ الخلفية البيضاء تلقائياً وتلوين المخطوطة بلون الحبر</span>
            <input
              type="checkbox"
              checked={state.t5AutoCleanBg !== false}
              onChange={(e) => setField("t5AutoCleanBg", e.target.checked)}
            />
          </label>
        )}
      </div>

      {showCustomBox && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            paddingTop: "8px",
            borderTop: "1px solid var(--border-subtle)"
          }}
        >
          {showTitleInput && (
            <div className="field-group">
              <label>اسم الكتاب (للعرض أو للحفظ في القائمة)</label>
              <input
                type="text"
                value={state.t5BookTitle || ""}
                placeholder="مثال: مدارج السالكين"
                onChange={(e) => setField("t5BookTitle", e.target.value)}
              />
            </div>
          )}

          {showAuthorFields && (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <div className="field-row">
                <div className="field-group flex-1">
                  <label>كلمة التقديم</label>
                  <input
                    type="text"
                    value={state.t5BookSubtitle ?? ""}
                    placeholder="تأليف"
                    onChange={(e) => setField("t5BookSubtitle", e.target.value)}
                  />
                </div>
                <div className="field-group flex-1">
                  <label>سنوات المؤلف</label>
                  <input
                    type="text"
                    value={state.t5BookYears ?? ""}
                    placeholder="( ٦٩١ - ٧٥١ )"
                    onChange={(e) => setField("t5BookYears", e.target.value)}
                  />
                </div>
              </div>

              <div className="field-group">
                <label>اسم المؤلف الكامل</label>
                <input
                  type="text"
                  value={state.t5BookAuthor ?? ""}
                  onChange={(e) => setField("t5BookAuthor", e.target.value)}
                />
              </div>
            </div>
          )}

          {showSaveBookBtn && (
            <button
              type="button"
              className="mini-btn"
              style={{ alignSelf: "flex-start", padding: "6px 12px" }}
              onClick={saveCurrentBookToLibrary}
            >
              + حفظ هذا الكتاب في قائمة الكتب المعتمدة
            </button>
          )}
        </div>
      )}

      <div className="field-row">
        <div className="field-group flex-1">
          <label>
            حجم اسم الكتاب (<span>{state.t5StampScale ?? 100}</span>%)
          </label>
          <input
            type="range"
            min="45"
            max="175"
            value={state.t5StampScale ?? 100}
            onChange={(e) => setField("t5StampScale", Number(e.target.value))}
          />
        </div>
        <div className="field-group flex-1">
          <label>
            موضع عمودي (<span>{state.t5StampY ?? 0}</span>px)
          </label>
          <input
            type="range"
            min="-320"
            max="320"
            value={state.t5StampY ?? 0}
            onChange={(e) => setField("t5StampY", Number(e.target.value))}
          />
        </div>
      </div>

      <div className="field-row">
        <div className="field-group flex-1">
          <label>
            موضع أفقي لاسم الكتاب (<span>{state.t5StampX ?? 0}</span>px)
          </label>
          <input
            type="range"
            min="-320"
            max="320"
            value={state.t5StampX ?? 0}
            onChange={(e) => setField("t5StampX", Number(e.target.value))}
          />
        </div>
      </div>
    </>
  );

  if (embedded) {
    return innerControls;
  }

  return (
    <div className="control-card highlight-card">
      <div className="card-header">
        <span className="step-num">📚</span>
        <div>
          <h3>عناوين الكتب وصورة اسم الكتاب</h3>
          <p>اختر الكتاب من القائمة أو ارفع صورة اسم الكتاب مباشرة</p>
        </div>
      </div>
      {innerControls}
    </div>
  );
}
