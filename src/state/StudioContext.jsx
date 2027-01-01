import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  useCallback
} from "react";
import {
  buildPresetStateById,
  normalizeUnifiedState,
  TOP_IMAGE_DEFAULTS
} from "./initialState.js";
import {
  loadSavedTemplates,
  persistSavedTemplates,
  loadSavedCustomBooks,
  persistSavedCustomBooks
} from "./storage.js";
import {
  COLOR_PALETTES,
  getDefaultPaletteForTemplate
} from "../data/palettes.js";
import { getAllCatalogFontFamilies } from "../data/fontsCatalog.js";
import { BUILTIN_PRESET_BOOK_IDS } from "../data/booksCatalog.js";
import { ensureFontLoaded } from "../engine/fontLoader.js";
import {
  createEmptyLoadedImages,
  loadCoreStudioAssets,
  loadImageFromSrc,
  createCleanBookStampMask,
  downscaleImageFile
} from "../engine/assetsManager.js";
import {
  getArtboardDimensions,
  renderDesignToCanvas
} from "../engine/renderers/index.js";

const StudioContext = createContext(null);

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) {
    throw new Error("useStudio must be used inside <StudioProvider>");
  }
  return ctx;
}

export function StudioProvider({ initialTemplateId = "4", onChangeTemplateUrl, children }) {
  const [state, setState] = useState(() => buildPresetStateById(initialTemplateId));
  const [activeTab, setActiveTab] = useState("tab-content");
  const [activePalette, setActivePalette] = useState(() =>
    getDefaultPaletteForTemplate(initialTemplateId)
  );
  const [selectedWordKey, setSelectedWordKey] = useState("0_0");
  const [selectedBodyWordKey, setSelectedBodyWordKey] = useState("0_0");
  const [zoom, setZoomState] = useState(0.42);
  const [exportScale, setExportScale] = useState("2");
  const [uploadedFonts, setUploadedFonts] = useState([]);
  const [savedTemplates, setSavedTemplates] = useState(() => loadSavedTemplates());
  const [savedBooks, setSavedBooks] = useState(() => loadSavedCustomBooks());
  const [renderTick, setRenderTick] = useState(0);
  const [hasTopCardBg, setHasTopCardBg] = useState(false);

  const loadedImagesRef = useRef(createEmptyLoadedImages());
  const canvasRef = useRef(null);
  const viewportRef = useRef(null);

  const bumpRender = useCallback(() => {
    setRenderTick((t) => t + 1);
  }, []);

  const setField = useCallback((key, value) => {
    setState((prev) => ({ ...prev, [key]: value }));
  }, []);

  const updateState = useCallback((patchOrFn) => {
    setState((prev) =>
      typeof patchOrFn === "function" ? patchOrFn(prev) : { ...prev, ...patchOrFn }
    );
  }, []);

  const setZoom = useCallback((nextZoom) => {
    const clamped = Math.min(1.2, Math.max(0.11, nextZoom));
    setZoomState(clamped);
  }, []);

  const fitToViewport = useCallback(
    (overrideState) => {
      const vp = viewportRef.current;
      if (!vp) return;
      const { W, H } = getArtboardDimensions(overrideState || state);
      const pad = window.innerWidth <= 960 ? 20 : 48;
      const availW = Math.max(140, vp.clientWidth - pad);
      const availH = Math.max(140, vp.clientHeight - pad);
      setZoom(Math.min(availW / W, availH / H));
    },
    [state, setZoom]
  );

  // تحميل الأصول والخطوط الأساسية عند تشغيل الاستوديو
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const coreAssets = await loadCoreStudioAssets();
      if (cancelled) return;
      Object.assign(loadedImagesRef.current, coreAssets);
      bumpRender();

      await Promise.all([
        ensureFontLoaded(state.quoteFont, state.quoteWeight),
        ensureFontLoaded(state.bodyFont, state.bodyWeight),
        ensureFontLoaded("Aref Ruqaa", "400"),
        ensureFontLoaded("Amiri", "400"),
        ensureFontLoaded("Amiri", "700"),
        ensureFontLoaded("Ali Moshref Thulth", "700"),
        ensureFontLoaded("A Suls", "700")
      ]);
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      if (!cancelled) bumpRender();

      // تحميل خلفي لبقية الخطوط في القائمة ليكون التبديل لحظياً
      getAllCatalogFontFamilies().forEach((fam) => {
        ensureFontLoaded(fam, "400");
      });
    })();

    const onFontsDone = () => bumpRender();
    if (document.fonts && document.fonts.addEventListener) {
      document.fonts.addEventListener("loadingdone", onFontsDone);
    }
    return () => {
      cancelled = true;
      if (document.fonts && document.fonts.removeEventListener) {
        document.fonts.removeEventListener("loadingdone", onFontsDone);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ضمان جاهزية الخط عند تغييره
  useEffect(() => {
    let active = true;
    Promise.all([
      ensureFontLoaded(state.quoteFont, state.quoteWeight),
      ensureFontLoaded(state.bodyFont, state.bodyWeight),
      ensureFontLoaded(state.t8HeaderFont, "700")
    ]).then(() => {
      if (active) bumpRender();
    });
    return () => {
      active = false;
    };
  }, [
    state.quoteFont,
    state.quoteWeight,
    state.bodyFont,
    state.bodyWeight,
    state.t8HeaderFont,
    bumpRender
  ]);

  // تطبيق قالب جاهز من الـ 8 قوالب
  const applyTemplatePreset = useCallback(
    (templateId) => {
      const tpl = String(templateId || "4");
      const nextState = buildPresetStateById(tpl);
      loadedImagesRef.current.topCardBg = null;
      loadedImagesRef.current.t5CustomStamp = null;
      loadedImagesRef.current.t5CustomStampMask = null;
      loadedImagesRef.current.t6CustomStamp = null;
      loadedImagesRef.current.t6CustomStampMask = null;
      loadedImagesRef.current.customLogo = null;
      loadedImagesRef.current.extraLogos = {};
      setHasTopCardBg(false);
      setSelectedWordKey("0_0");
      setSelectedBodyWordKey("0_0");
      setActivePalette(getDefaultPaletteForTemplate(tpl));
      setState(nextState);
      if (onChangeTemplateUrl) onChangeTemplateUrl(tpl);
      requestAnimationFrame(() => fitToViewport(nextState));
    },
    [fitToViewport, onChangeTemplateUrl]
  );

  // مزامنة القالب عند تغير initialTemplateId من الرابط
  useEffect(() => {
    if (initialTemplateId && String(initialTemplateId) !== String(state.activeTemplateId)) {
      applyTemplatePreset(initialTemplateId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTemplateId]);

  // تطبيق لوحة ألوان جاهزة
  const applyPalette = useCallback((paletteId) => {
    const pal = COLOR_PALETTES[paletteId];
    if (!pal) return;
    setActivePalette(paletteId);
    setState((prev) => ({
      ...prev,
      bgColor: pal.bg,
      topCardColor: pal.topCard,
      bottomCardColor: pal.bottomCard,
      quoteTextColor: pal.quoteText,
      bodyTextColor: prev.activeTemplateId === "1" ? pal.quoteText : pal.bodyText,
      logoColor: prev.activeTemplateId === "1" ? pal.quoteText : pal.logo,
      t6HighlightColor: pal.highlight || prev.t6HighlightColor
    }));
  }, []);

  // تحديث خصائص كلمة محددة (في العنوان/الأبيات أو في المتن/المقتبس) مع دعم الألوان المستقلة لكل كلمة
  const updateWordStyleForTarget = useCallback((target, wordKey, patchOrUpdater) => {
    if (!wordKey) return;
    const styleField = target === "body" ? "bodyWordStyles" : "quoteWordStyles";
    setState((prev) => {
      const map = prev[styleField] || {};
      const current = map[wordKey] || {
        swash: false,
        kashida: 0,
        highlight: false,
        color: null
      };
      const updated =
        typeof patchOrUpdater === "function"
          ? patchOrUpdater(current)
          : { ...current, ...patchOrUpdater };
      return {
        ...prev,
        [styleField]: {
          ...map,
          [wordKey]: updated
        }
      };
    });
  }, []);

  const updateWordStyle = useCallback(
    (wordKey, patchOrUpdater) => {
      updateWordStyleForTarget("quote", wordKey, patchOrUpdater);
    },
    [updateWordStyleForTarget]
  );

  // مسح ألوان الكلمات في قسم محدد مع الإبقاء على الكشيدة والأحرف المرسلة
  const clearTargetWordColors = useCallback((target = "quote") => {
    const styleField = target === "body" ? "bodyWordStyles" : "quoteWordStyles";
    setState((prev) => {
      const map = prev[styleField] || {};
      const cleaned = {};
      Object.keys(map).forEach((k) => {
        const entry = map[k];
        if (entry && (entry.swash || (entry.kashida && entry.kashida > 0))) {
          cleaned[k] = {
            swash: Boolean(entry.swash),
            kashida: entry.kashida || 0,
            highlight: false,
            color: null
          };
        }
      });
      return {
        ...prev,
        [styleField]: cleaned
      };
    });
  }, []);

  // رفع/حذف صورة الخلفية
  const uploadTopCardBg = useCallback(
    async (file) => {
      if (!file) return;
      try {
        const dataUrl = await downscaleImageFile(file);
        const img = await loadImageFromSrc(dataUrl);
        loadedImagesRef.current.topCardBg = img;
        setHasTopCardBg(Boolean(img));
        setState((prev) => ({
          ...prev,
          topCardBgDataUrl: dataUrl,
          topCardImgX: 0,
          topCardImgY: 0,
          topCardImgZoom: 100
        }));
        setActiveTab("tab-style");
        bumpRender();
      } catch {
        alert("تعذر قراءة الصورة. جرّب صورة JPG أو PNG.");
      }
    },
    [bumpRender]
  );

  const removeTopCardBg = useCallback(() => {
    loadedImagesRef.current.topCardBg = null;
    setHasTopCardBg(false);
    setField("topCardBgDataUrl", null);
    bumpRender();
  }, [setField, bumpRender]);

  const resetTopImageAdjustments = useCallback(() => {
    setState((prev) => ({
      ...prev,
      ...TOP_IMAGE_DEFAULTS,
      topCardOverlayGradient: false
    }));
  }, []);

  // رفع شعار مخصص
  const uploadCustomLogo = useCallback(
    async (file) => {
      if (!file) return;
      const dataUrl = await downscaleImageFile(file, 1200);
      const img = await loadImageFromSrc(dataUrl);
      loadedImagesRef.current.customLogo = img;
      setState((prev) => ({
        ...prev,
        customLogoDataUrl: dataUrl,
        logoMode: "custom-image"
      }));
      bumpRender();
    },
    [bumpRender]
  );

  const uploadExtraLogoImage = useCallback(
    async (logoId, file) => {
      if (!file || !logoId) return;
      const dataUrl = await downscaleImageFile(file, 1200);
      const img = await loadImageFromSrc(dataUrl);
      loadedImagesRef.current.extraLogos[logoId] = img;
      setState((prev) => ({
        ...prev,
        extraLogos: (prev.extraLogos || []).map((item) =>
          item.id === logoId ? { ...item, imageDataUrl: dataUrl } : item
        )
      }));
      bumpRender();
    },
    [bumpRender]
  );

  // القالب ٥: إدارة مخطوطات الكتب والكتب المحفوظة
  const loadT5StampDataUrl = useCallback(async (dataUrl) => {
    if (!dataUrl) {
      loadedImagesRef.current.t5CustomStamp = null;
      loadedImagesRef.current.t5CustomStampMask = null;
      return;
    }
    const img = await loadImageFromSrc(dataUrl);
    loadedImagesRef.current.t5CustomStamp = img;
    loadedImagesRef.current.t5CustomStampMask = img ? createCleanBookStampMask(img) : null;
  }, []);

  const selectT5Book = useCallback(
    async (bookId) => {
      if (BUILTIN_PRESET_BOOK_IDS.has(bookId) || bookId === "custom-text") {
        loadedImagesRef.current.t5CustomStamp = null;
        loadedImagesRef.current.t5CustomStampMask = null;
        setState((prev) => ({
          ...prev,
          t5BookId: bookId,
          t5CustomStampDataUrl: null,
          showBookStamp: true
        }));
        bumpRender();
        return;
      }
      if (bookId && bookId.startsWith("saved-book-")) {
        const found = savedBooks.find((b) => b.id === bookId);
        if (found) {
          await loadT5StampDataUrl(found.stampDataUrl || null);
          setState((prev) => ({
            ...prev,
            t5BookId: bookId,
            showBookStamp: true,
            t5BookTitle: found.title || "",
            t5BookSubtitle: found.subtitle || "تأليف",
            t5BookAuthor: found.author || "",
            t5BookYears: found.years || "",
            t5CustomStampDataUrl: found.stampDataUrl || null
          }));
          bumpRender();
          return;
        }
      }
      setField("t5BookId", bookId);
    },
    [savedBooks, loadT5StampDataUrl, setField, bumpRender]
  );

  const uploadT5BookStamp = useCallback(
    async (file) => {
      if (!file) return;
      try {
        const dataUrl = await downscaleImageFile(file, 1400);
        await loadT5StampDataUrl(dataUrl);
        const cleanFileName = file.name.replace(/\.(png|jpe?g|webp|svg)$/i, "").trim();
        setState((prev) => ({
          ...prev,
          showBookStamp: true,
          t5CustomStampDataUrl: dataUrl,
          t5BookId: "custom-image",
          t5BookTitle:
            cleanFileName && (!prev.t5BookTitle || prev.t5BookTitle === "الدَّاءُ وَالدَّوَاءُ")
              ? cleanFileName
              : prev.t5BookTitle
        }));
        bumpRender();
      } catch {
        alert("تعذر قراءة صورة اسم الكتاب. جرّب صورة PNG أو JPG.");
      }
    },
    [loadT5StampDataUrl, bumpRender]
  );

  const removeT5BookStamp = useCallback(() => {
    loadedImagesRef.current.t5CustomStamp = null;
    loadedImagesRef.current.t5CustomStampMask = null;
    setState((prev) => ({
      ...prev,
      t5CustomStampDataUrl: null,
      t5BookId: "daa-wa-dawaa"
    }));
    bumpRender();
  }, [bumpRender]);

  const saveCurrentBookToLibrary = useCallback(() => {
    const title = (state.t5BookTitle || "").trim();
    if (!title) {
      alert("اكتب اسم الكتاب أولاً لحفظه في القائمة.");
      return;
    }
    const shortAuthor = (state.t5BookAuthor || "").trim().slice(0, 32);
    const hasImg = Boolean(state.t5CustomStampDataUrl);
    const newBook = {
      id: "saved-book-" + Date.now(),
      label: (hasImg ? "🖼️ " : "") + (shortAuthor ? `${title} — ${shortAuthor}` : title),
      title,
      subtitle: state.t5BookSubtitle || "تأليف",
      author: state.t5BookAuthor || "",
      years: state.t5BookYears || "",
      stampDataUrl: state.t5CustomStampDataUrl || null
    };
    const updated = [...savedBooks, newBook];
    if (persistSavedCustomBooks(updated)) {
      setSavedBooks(updated);
      setField("t5BookId", newBook.id);
    }
  }, [state, savedBooks, setField]);

  // القالب ٦: ختم مخصص
  const loadT6StampDataUrl = useCallback(async (dataUrl) => {
    if (!dataUrl) {
      loadedImagesRef.current.t6CustomStamp = null;
      loadedImagesRef.current.t6CustomStampMask = null;
      return;
    }
    const img = await loadImageFromSrc(dataUrl);
    loadedImagesRef.current.t6CustomStamp = img;
    loadedImagesRef.current.t6CustomStampMask = img ? createCleanBookStampMask(img) : null;
  }, []);

  const uploadT6CustomStamp = useCallback(
    async (file) => {
      if (!file) return;
      try {
        const dataUrl = await downscaleImageFile(file, 1000);
        await loadT6StampDataUrl(dataUrl);
        setState((prev) => ({
          ...prev,
          t6CustomStampDataUrl: dataUrl,
          t6FooterMode: "custom-stamp",
          footerSigMode: "custom-stamp"
        }));
        bumpRender();
      } catch {
        alert("تعذر قراءة صورة الختم.");
      }
    },
    [loadT6StampDataUrl, bumpRender]
  );

  const removeT6CustomStamp = useCallback(() => {
    loadedImagesRef.current.t6CustomStamp = null;
    loadedImagesRef.current.t6CustomStampMask = null;
    setState((prev) => ({
      ...prev,
      t6CustomStampDataUrl: null,
      t6FooterMode: "rola-abdulghani",
      footerSigMode: "rola-abdulghani"
    }));
    bumpRender();
  }, [bumpRender]);

  // رفع ملف خط مخصص
  const uploadCustomFont = useCallback(
    async (file) => {
      if (!file) return;
      try {
        const cleanName = file.name.replace(/\.(ttf|otf|woff2?)$/i, "");
        const buffer = await file.arrayBuffer();
        const customFont = new FontFace(cleanName, buffer);
        await customFont.load();
        document.fonts.add(customFont);

        setUploadedFonts((prev) => {
          if (prev.some((f) => f.value === cleanName)) return prev;
          return [{ value: cleanName, label: `★ ${cleanName} (خط مرفوع)` }, ...prev];
        });
        setField("quoteFont", cleanName);
        bumpRender();
      } catch {
        alert("تعذر قراءة ملف الخط. تأكد أن الصيغة TTF أو OTF أو WOFF2.");
      }
    },
    [setField, bumpRender]
  );

  // حفظ واستعادة وتصدير القوالب المحفوظة
  const saveCurrentAsTemplate = useCallback(() => {
    const firstLine = (state.quoteText || "").split("\n")[0].slice(0, 28) || "قالب مخصص";
    const name = prompt("سمِّ هذا القالب لحفظه في قائمتك:", `قالب: ${firstLine}`);
    if (!name) return;
    const updated = [
      {
        id: "tpl-" + Date.now(),
        name: name.trim(),
        createdAt: new Date().toLocaleDateString("ar-SA"),
        state: JSON.parse(JSON.stringify(state))
      },
      ...savedTemplates
    ];
    if (persistSavedTemplates(updated)) {
      setSavedTemplates(updated);
    }
  }, [state, savedTemplates]);

  const applySavedTemplate = useCallback(
    async (item) => {
      if (!item || !item.state) return;
      const cloned = normalizeUnifiedState(JSON.parse(JSON.stringify(item.state)));

      loadedImagesRef.current.customLogo = cloned.customLogoDataUrl
        ? await loadImageFromSrc(cloned.customLogoDataUrl)
        : null;

      loadedImagesRef.current.extraLogos = {};
      if (Array.isArray(cloned.extraLogos)) {
        for (const ex of cloned.extraLogos) {
          if (ex && ex.imageDataUrl) {
            loadedImagesRef.current.extraLogos[ex.id] = await loadImageFromSrc(ex.imageDataUrl);
          }
        }
      }

      const bgImg = cloned.topCardBgDataUrl ? await loadImageFromSrc(cloned.topCardBgDataUrl) : null;
      loadedImagesRef.current.topCardBg = bgImg;
      setHasTopCardBg(Boolean(bgImg));

      await loadT5StampDataUrl(cloned.t5CustomStampDataUrl || null);
      await loadT6StampDataUrl(cloned.t6CustomStampDataUrl || null);
      await Promise.all([
        ensureFontLoaded(cloned.quoteFont, cloned.quoteWeight),
        ensureFontLoaded(cloned.bodyFont, cloned.bodyWeight)
      ]);

      cloned.quoteWordStyles = cloned.quoteWordStyles || {};
      cloned.bodyWordStyles = cloned.bodyWordStyles || {};
      setSelectedWordKey("0_0");
      setSelectedBodyWordKey("0_0");
      setState(cloned);
      bumpRender();
      requestAnimationFrame(() => fitToViewport(cloned));
    },
    [loadT5StampDataUrl, loadT6StampDataUrl, bumpRender, fitToViewport]
  );

  const deleteSavedTemplate = useCallback(
    (id) => {
      const updated = savedTemplates.filter((t) => t.id !== id);
      if (persistSavedTemplates(updated)) {
        setSavedTemplates(updated);
      }
    },
    [savedTemplates]
  );

  const exportTemplatesJson = useCallback(() => {
    const dataStr = JSON.stringify(savedTemplates, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rola-studio-templates.json";
    a.click();
    URL.revokeObjectURL(url);
  }, [savedTemplates]);

  const importTemplatesJson = useCallback((file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);
        if (Array.isArray(imported)) {
          if (persistSavedTemplates(imported)) {
            setSavedTemplates(imported);
            alert("تم استيراد القوالب بنجاح!");
          }
        }
      } catch {
        alert("ملف القوالب غير صالح.");
      }
    };
    reader.readAsText(file);
  }, []);

  // تصدير الصورة النهائية PNG بدقة HD أو Ultra 4K
  const exportPng = useCallback(async () => {
    const scale = Number(exportScale) || 2;
    const liveCanvas = canvasRef.current;
    if (!liveCanvas) return;

    await Promise.all([
      ensureFontLoaded(state.quoteFont, state.quoteWeight),
      ensureFontLoaded(state.bodyFont, state.bodyWeight)
    ]);

    renderDesignToCanvas(liveCanvas, state, loadedImagesRef.current, scale);

    liveCanvas.toBlob((blob) => {
      renderDesignToCanvas(liveCanvas, state, loadedImagesRef.current, 1);
      if (!blob) return;
      const { W, H } = getArtboardDimensions(state);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const slug = (state.quoteText || "").split(/\s+/).slice(0, 3).join("-") || "quote";
      a.href = url;
      a.download = `rola-studio-${slug}-${W * scale}x${H * scale}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    }, "image/png");
  }, [exportScale, state]);

  const value = {
    state,
    setState,
    setField,
    updateState,
    activeTab,
    setActiveTab,
    activePalette,
    applyPalette,
    selectedWordKey,
    setSelectedWordKey,
    selectedBodyWordKey,
    setSelectedBodyWordKey,
    updateWordStyle,
    updateWordStyleForTarget,
    clearTargetWordColors,
    zoom,
    setZoom,
    fitToViewport,
    exportScale,
    setExportScale,
    exportPng,
    uploadedFonts,
    uploadCustomFont,
    hasTopCardBg,
    uploadTopCardBg,
    removeTopCardBg,
    resetTopImageAdjustments,
    uploadCustomLogo,
    uploadExtraLogoImage,
    savedBooks,
    selectT5Book,
    uploadT5BookStamp,
    removeT5BookStamp,
    saveCurrentBookToLibrary,
    uploadT6CustomStamp,
    removeT6CustomStamp,
    savedTemplates,
    saveCurrentAsTemplate,
    applySavedTemplate,
    deleteSavedTemplate,
    exportTemplatesJson,
    importTemplatesJson,
    applyTemplatePreset,
    loadedImagesRef,
    canvasRef,
    viewportRef,
    renderTick,
    bumpRender
  };

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}
