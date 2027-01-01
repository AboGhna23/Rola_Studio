export const TOP_IMAGE_DEFAULTS = {
  topCardImgZoom: 100,
  topCardImgX: 0,
  topCardImgY: 0,
  topCardImgBrightness: 100,
  topCardImgContrast: 100,
  topCardImgSaturation: 100,
  topCardImgWarmth: 0,
  topCardImgBlur: 0,
  topCardOverlay: 42
};

export function getInitialState() {
  return {
    activeTemplateId: "4",

    // ١. إعدادات اللوحة والسطح الموحدة لجميع القوالب
    canvasAspectRatio: "story", // "square" (1080x1080) | "portrait" (1080x1350) | "parchment" (1080x1560) | "story" (1080x1920)
    surfaceLayoutMode: "two-cards", // "single" | "two-cards" | "full-bleed"
    paperTextureEnabled: false,
    showInnerFrame: false,

    // ٢. الترويسة العلوية الزخرفية (متاحة في جميع القوالب)
    t8HeaderMode: "none", // "none" | "custom-text" | "manuscript"
    t8HeaderText: "دَعْ مَا يَضُرُّكَ وَالتَمِسْ مَا يَنْفَعُ",
    t8HeaderFont: "A Suls",
    t8HeaderSize: 68,
    t8HeaderOffsetY: 0,

    // ٣. العنوان الرئيسي / الأبيات / نظام الشطرين (صدر وعجز)
    showQuoteSection: true,
    hemistichMode: false,
    quoteAlign: "justify", // "center" | "justify" | "right"
    quoteOffsetY: 0,
    quoteText: "وكيفَ أَغفى\nبليلٍ تسمَرينَ بهِ",
    quoteWordStyles: {
      "0_0": { swash: true, kashida: 0 },
      "0_1": { swash: true, kashida: 2 },
      "1_0": { swash: false, kashida: 0 },
      "1_1": { swash: true, kashida: 1 },
      "1_2": { swash: false, kashida: 0 }
    },
    poet: "-ابن خفاجة",
    poetLineLength: 340,

    // هندسة الشطرين (متاحة لأي قالب عند تفعيل hemistichMode)
    t8ColGap: 140,
    t8ColWidth: 400,
    t8LineSpacing: 78,
    t8JustifyLines: true,
    t8CenterDivider: "none", // "none" | "star" | "dot" | "asterism"

    // ٤. فقرة الشرح / المتن / المقتبس
    showBodySection: true,
    bodyEnableFootnotes: true,
    t5FirstLineIndent: false,
    bodyWordStyles: {},
    bodyText:
      "الاحتواءُ في هذا البيت ليس قولًا، بل حالٌ يسكن المعنى قبل اللفظ فأن لا يُغمِضَ عينه ما دامت تسهر، وأن لا يستسيغَ شرابًا لا يرويك، هو أن يُنزِلَ حاجته منزلةَ حاجتك ، ويجعل راحتك ميزان راحته هو احتواءٌ يرفض الاكتفاء بالنفس، ويؤمن أن الشبعَ ناقصٌ إن لم يتقاسمه قلبان، وأن السكينة لا تُؤخذ فرادى ، بل تُستعار من طمأنينة من نحب. في هذا البيت يتجلّى الزواجُ شركةَ شعور، لا يطيب فيها ليلٌ وفيه قلقٌ ، ولا تُطلب لذّةٌ إذا غاب عنها الآخر.",

    // ٥. مخطوطة اسم الكتاب والمؤلف (متاحة في جميع القوالب)
    showBookStamp: false,
    t5BookId: "daa-wa-dawaa",
    t5StampMode: "full",
    t5BookTitle: "الدَّاءُ وَالدَّوَاءُ",
    t5BookSubtitle: "تأليف",
    t5BookAuthor:
      "الإمَامِ أَبِي عَبْدِ اللهِ محَمَّدِ بْنِ أَبِي بَكْرِ بْنِ أَيُّوبَ ابْنِ قَيِّمِ الجَوْزِيَّةِ",
    t5BookYears: "( ٦٩١ - ٧٥١ )",
    t5CustomStampDataUrl: null,
    t5AutoCleanBg: true,
    t5StampScale: 100,
    t5StampX: 0,
    t5StampY: 0,

    // ٦. المعينات الثلاثة والنص الإنجليزي الموازي وشريط الفوتر الرباعي (متاحة في جميع القوالب)
    t1ShowDiamonds: false,
    t1DiamondSize: 22,
    t1DiamondsOffsetX: 0,
    t1DiamondsOffsetY: 0,
    t1ShowEnglish: false,
    t1EnglishText:
      ",For no reason, but if I were to enter Paradise\nI would love to see you there, so do not leave\nthis path that takes us to God. To see you\nin His gardens—that is my joy, O you whom I love",
    t1EnglishSize: 20,
    t1EnglishOffsetY: 0,
    showQuadFooter: false,
    quadFooterOffsetY: 0,
    t1RightTagMode: "mask",
    t1FooterRight: "محبة",
    t1FooterCenter: "Rola Studio",
    t1FooterLeftAr: "عبدالغني",
    t1ShowQr: false,

    // ٧. التوقيع والختم السفلي الموحّد والحقوق السفلية (متاحة في جميع القوالب)
    footerSigMode: "abdulghani-mask",
    footerSigScale: 92,
    footerSigOffsetY: 0,
    sigMode: "abdulghani-mask",
    signatureText: "عبدالغني",
    t6HighlightColor: "#38BDF8",
    t6JustifyLines: true,
    t6PaperTexture: false,
    t6PoemOffsetY: 0,
    t6FooterMode: "rola-abdulghani",
    t6FooterRight: "رولا",
    t6FooterLeft: "عبدالغني",
    t6CustomStampDataUrl: null,
    t6FooterScale: 100,
    t6FooterOffsetY: 0,
    t8PaperTexture: false,
    t8FooterMode: "rola-abdulghani-dual",
    t8FooterRight: "استوديو رولا • عبدالغني",
    t8FooterDate: "١٤٤٨ هـ",
    t8FooterScale: 95,
    t8FooterOffsetY: 0,
    t8AspectRatio: "parchment",

    showCopyrightFooter: true,
    copyrightText: "ROLA STUDIO • ABDULGHANI",

    // توافق الحقول السابقة للقالب السابع
    t7AspectRatio: "square",
    t7TextAlign: "center",
    t7LogoPos: "bottom-center",
    t7OffsetY: 0,
    t7ShowFrame: false,

    // ٨. إعدادات محرك الكشيدة
    autoKashida: true,
    bodySmartSwash: true,
    extendedFatha: true,
    kashidaIntensity: 85,
    maxKashidaPerWord: 3,
    bodyLastLineAlign: "justify",

    // ٩. الخطوط والأحجام
    quoteFont: "Thmanyah Serif Display",
    quoteWeight: "500",
    quoteSize: 100,
    quoteLineHeight: 1.42,
    poetSize: 38,
    quoteWidth: 720,

    bodyFont: "Thmanyah Sans",
    bodyWeight: "300",
    bodySize: 37,
    bodyLineHeight: 2.08,
    bodyWidth: 742,

    // ١٠. الألوان الافتراضية (سماوي رولا الملكي)
    bgColor: "#EAF3FF",
    topCardColor: "#142857",
    bottomCardColor: "#3D6596",
    quoteTextColor: "#F5FAFF",
    bodyTextColor: "#F5FAFF",
    logoColor: "#1A3673",

    // ١١. أبعاد البطاقتين وصورة الخلفية
    topCardStyle: "card",
    topCardBgDataUrl: null,
    topCardOverlayGradient: false,
    ...TOP_IMAGE_DEFAULTS,
    topCardHeight: 585,
    cardRadius: 64,
    shadowStrength: 45,
    bodyOffsetY: 0,

    // ١٢. الشعار وموضعه والزخارف الهندسية (متاحة في جميع القوالب)
    logoMode: "rola-abdulghani-dual",
    logoPosition: "top-right", // "top-right" | "top-center" | "top-left" | "bottom-center"
    logoOffsetX: 0,
    logoOffsetY: 0,
    logoScale: 95,
    logoText: "رولا",
    customLogoDataUrl: null,
    extraLogos: [],
    logoDividerLength: 48,
    logoDividerThickness: 2.5,
    logoDividerGap: 22,
    logoDividerColor: "#0284C7",
    logoBgEnabled: false,
    logoBgColor: "#142857",
    logoBgPadding: 22,
    logoBgRadius: 50,
    logoBgOpacity: 100,
    logoShadowTarget: "none",
    logoShadowColor: "#000000",
    logoShadowStrength: 38,
    logoShadowBlur: 18,
    logoShadowOffsetY: 8,
    showTopOrnament: true,
    showBottomOrnament: true
  };
}

/**
 * ترقية وتطبيع أي حالة محفوظة قديماً لضمان عمل جميع المزايا الموحدة عليها
 */
export function normalizeUnifiedState(rawState) {
  const base = buildPresetStateById(rawState?.activeTemplateId || "4");
  const merged = { ...base, ...rawState };
  merged.quoteWordStyles = merged.quoteWordStyles || {};
  merged.bodyWordStyles = merged.bodyWordStyles || {};

  if (!rawState?.canvasAspectRatio) {
    if (merged.activeTemplateId === "8") {
      merged.canvasAspectRatio = rawState?.t8AspectRatio || "parchment";
    } else if (merged.activeTemplateId === "7") {
      merged.canvasAspectRatio = rawState?.t7AspectRatio || "square";
    } else if (merged.activeTemplateId === "1" || merged.activeTemplateId === "6") {
      merged.canvasAspectRatio = "portrait";
    } else if (merged.activeTemplateId === "5") {
      merged.canvasAspectRatio = "square";
    } else {
      merged.canvasAspectRatio = "story";
    }
  }

  if (!rawState?.surfaceLayoutMode) {
    const isLegacyTwoCards = ["2", "3", "4"].includes(String(merged.activeTemplateId));
    merged.surfaceLayoutMode = isLegacyTwoCards
      ? rawState?.topCardStyle === "full-bleed"
        ? "full-bleed"
        : "two-cards"
      : "single";
  }

  if (rawState?.paperTextureEnabled === undefined) {
    if (merged.activeTemplateId === "6") {
      merged.paperTextureEnabled = rawState?.t6PaperTexture !== false;
    } else if (merged.activeTemplateId === "8") {
      merged.paperTextureEnabled = rawState?.t8PaperTexture !== false;
    }
  }

  if (rawState?.quoteOffsetY === undefined) {
    if (merged.activeTemplateId === "7" && rawState?.t7OffsetY) {
      merged.quoteOffsetY = Number(rawState.t7OffsetY) || 0;
    } else if (rawState?.t6PoemOffsetY) {
      merged.quoteOffsetY = Number(rawState.t6PoemOffsetY) || 0;
    }
  }
  merged.t6PoemOffsetY = 0;
  merged.t7OffsetY = 0;

  if (!rawState?.logoPosition && merged.activeTemplateId === "7" && rawState?.t7LogoPos) {
    if (rawState.t7LogoPos === "none") {
      merged.logoMode = "none";
      merged.logoPosition = "bottom-center";
    } else {
      merged.logoPosition = rawState.t7LogoPos;
    }
  }

  if (!rawState?.footerSigMode) {
    if (merged.activeTemplateId === "6") {
      merged.footerSigMode = rawState?.t6FooterMode || "rola-abdulghani";
      merged.footerSigScale = rawState?.t6FooterScale ?? 100;
      merged.footerSigOffsetY = rawState?.t6FooterOffsetY ?? 0;
    } else if (merged.activeTemplateId === "8") {
      const m = rawState?.t8FooterMode || "rola-abdulghani-dual";
      merged.footerSigMode = m === "custom-text" ? "doc-text" : m;
      merged.footerSigScale = rawState?.t8FooterScale ?? 95;
      merged.footerSigOffsetY = rawState?.t8FooterOffsetY ?? 0;
    } else if (["2", "3", "4"].includes(String(merged.activeTemplateId))) {
      const s = rawState?.sigMode || "abdulghani-mask";
      merged.footerSigMode = s === "mask" ? "abdulghani-mask" : s;
    }
  }
  merged.t6FooterOffsetY = 0;
  merged.t8FooterOffsetY = 0;

  if (rawState?.showInnerFrame === undefined && rawState?.t7ShowFrame !== undefined) {
    merged.showInnerFrame = Boolean(rawState.t7ShowFrame);
  }

  return merged;
}

/**
 * بناء حالة قالب جاهز حسب رقمه (1..8) بهوية استوديو رولا وعبدالغني مع تفعيل جميع المزايا الموحدة
 */
export function buildPresetStateById(templateId) {
  const tpl = String(templateId || "4");
  const next = getInitialState();

  if (tpl === "1") {
    next.activeTemplateId = "1";
    next.canvasAspectRatio = "portrait";
    next.surfaceLayoutMode = "single";
    next.bgColor = "#2F4159";
    next.topCardColor = "#2F4159";
    next.bottomCardColor = "#4A5D73";
    next.quoteTextColor = "#F6F9FB";
    next.bodyTextColor = "#F6F9FB";
    next.logoColor = "#F6F9FB";
    next.logoDividerColor = "#38BDF8";
    next.logoMode = "rola-abdulghani-dual";
    next.logoPosition = "top-right";
    next.logoScale = 82;

    next.quoteFont = "Thmanyah Serif Display";
    next.quoteWeight = "500";
    next.quoteSize = 188;
    next.quoteLineHeight = 1.25;
    next.quoteWidth = 755;
    next.quoteAlign = "center";
    next.quoteText = "ليس لشيء";
    next.quoteWordStyles = {
      "0_0": { swash: false, kashida: 0 },
      "0_1": { swash: true, kashida: 0 }
    };
    next.poet = "";

    next.showBodySection = true;
    next.bodyFont = "Thmanyah Sans";
    next.bodyWeight = "300";
    next.bodySize = 33;
    next.bodyLineHeight = 1.85;
    next.bodyWidth = 762;
    next.bodyOffsetY = 0;
    next.bodyLastLineAlign = "justify";
    next.bodyText = "ليس لشيء، لكنّي لو دخلتُ الجنّة، أُحبّ أن أراك هنــــــــاك.";
    next.t6HighlightColor = "#38BDF8";

    next.footerSigMode = "none";
    next.showCopyrightFooter = false;
    next.copyrightText = "ROLA STUDIO • ABDULGHANI";
    next.t1ShowDiamonds = true;
    next.t1DiamondSize = 20;
    next.t1ShowEnglish = true;
    next.t1EnglishText =
      ",For no reason, but if I were to enter Paradise\nI would love to see you there, so do not leave\nthis path that takes us to God. To see you\nin His gardens—that is my joy, O you whom I love";
    next.t1EnglishSize = 17;
    next.showQuadFooter = true;
    next.t1RightTagMode = "mask";
    next.t1FooterRight = "رولا";
    next.t1FooterCenter = "Rola Studio";
    next.t1FooterLeftAr = "عبدالغني";
  } else if (tpl === "2") {
    next.activeTemplateId = "2";
    next.canvasAspectRatio = "story";
    next.surfaceLayoutMode = "two-cards";
    next.quoteText = "مِنْ نَعِيمِ الدُّنْيَا";
    next.poet = "";
    next.bodyText = "ومن نعيمِ المرءِ في دنياه راحةُ بالِه، وأنسٌ بمن يُحبّه ويصطفيه.";
  } else if (tpl === "3") {
    next.activeTemplateId = "3";
    next.canvasAspectRatio = "story";
    next.surfaceLayoutMode = "two-cards";
    next.quoteText = "مَا وَرَاءَ الخَلْقِ";
    next.poet = "";
    next.bodyText =
      "في تأمّل المعنى وسكون النفس أمام عظمة البدايات، يتجلّى للإنسان جوهر ما كان يبحث عنه طويلاً في غمرة الحياة.";
  } else if (tpl === "5") {
    next.activeTemplateId = "5";
    next.canvasAspectRatio = "square";
    next.surfaceLayoutMode = "single";
    next.bgColor = "#FFFFFF";
    next.topCardColor = "#FFFFFF";
    next.bottomCardColor = "#F8F6F1";
    next.quoteTextColor = "#0F0F0F";
    next.bodyTextColor = "#0F0F0F";
    next.logoColor = "#0F0F0F";
    next.t6HighlightColor = "#991B1B";
    next.logoMode = "rola-abdulghani-dual";
    next.logoPosition = "top-right";
    next.logoScale = 75;
    next.logoDividerColor = "#991B1B";
    next.showTopOrnament = false;
    next.showBottomOrnament = false;

    next.showQuoteSection = false;
    next.quoteFont = "Amiri";
    next.quoteWeight = "700";
    next.quoteSize = 58;
    next.quoteLineHeight = 1.45;
    next.quoteWidth = 860;
    next.quoteAlign = "center";
    next.quoteText = "مِنْ رَوَائِعِ ابْنِ القَيِّمِ";
    next.poet = "";

    next.showBodySection = true;
    next.bodyEnableFootnotes = true;
    next.t5FirstLineIndent = true;
    next.bodyFont = "Amiri";
    next.bodyWeight = "400";
    next.bodySize = 37;
    next.bodyLineHeight = 1.62;
    next.bodyWidth = 930;
    next.bodyOffsetY = 0;
    next.autoKashida = false;
    next.bodySmartSwash = false;
    next.extendedFatha = false;
    next.bodyLastLineAlign = "right";
    next.bodyText =
      "قال يحيى بن معاذ: القلوب كالقدور تغلي بما فيها، وألسنتها مغارفها. فانظر الرجل(٢) حين يتكلّم، فإنّ لسانه يغترف(٣) لك مما في قلبه(٤): حلو وحامض، وعذب وأجاج، وغير ذلك. ويبين لك طعم قلبه اغترافُ لسانه(٥) .";

    next.showBookStamp = true;
    next.t5BookId = "daa-wa-dawaa";
    next.t5StampMode = "full";
    next.t5BookTitle = "الدَّاءُ وَالدَّوَاءُ";
    next.t5BookSubtitle = "تأليف";
    next.t5BookAuthor =
      "الإِمَامِ أَبِي عَبْدِ اللهِ مُحَمَّدِ بْنِ أَبِي بَكْرِ بْنِ أَيُّوبَ ابْنِ قَيِّمِ الجَوْزِيَّةِ";
    next.t5BookYears = "( ٦٩١ - ٧٥١ )";
    next.t5StampScale = 100;
    next.t5StampY = 0;
    next.footerSigMode = "none";
    next.showCopyrightFooter = false;
  } else if (tpl === "6") {
    next.activeTemplateId = "6";
    next.canvasAspectRatio = "portrait";
    next.surfaceLayoutMode = "single";
    next.paperTextureEnabled = true;
    next.t6PaperTexture = true;
    next.bgColor = "#F6F3EE";
    next.topCardColor = "#F6F3EE";
    next.bottomCardColor = "#EDE8DF";
    next.quoteTextColor = "#233452";
    next.bodyTextColor = "#233452";
    next.logoColor = "#233452";
    next.t6HighlightColor = "#882226";
    next.logoMode = "none";
    next.showTopOrnament = false;
    next.showBottomOrnament = false;

    next.showQuoteSection = true;
    next.quoteAlign = "justify";
    next.quoteFont = "Amiri";
    next.quoteWeight = "700";
    next.quoteSize = 74;
    next.quoteLineHeight = 2.02;
    next.quoteWidth = 595;
    next.poet = "";
    next.quoteText =
      "وَالْمَرْءُ لَا تُشْقِيهِ إِلَّا نَفْسُهُ\n" +
      "حَاشَى الْحَيَاةَ بِأَنَّهَا تُشْقِيهْ\n" +
      "مَا أَجْهَلَ الْإِنْسَانَ يُضْنِي بَعْضُهُ\n" +
      "بَعْضًا وَيَشْكُو كُلَّ مَا يُضْنِيهْ\n" +
      "وَيَظُنُّ أَنَّ عَدُوَّهُ فِي غَيْرِهِ\n" +
      "وَعَدُوُّهُ يُمْسِي وَيُضْحِي فِيهْ";

    next.quoteWordStyles = {
      "0_3": { swash: false, kashida: 0, highlight: true, color: "#882226" },
      "0_4": { swash: true, kashida: 0, highlight: true, color: "#882226" },
      "1_0": { swash: true, kashida: 0, highlight: false },
      "2_2": { swash: false, kashida: 0, highlight: true, color: "#882226" },
      "2_4": { swash: true, kashida: 0, highlight: false },
      "4_2": { swash: false, kashida: 1, highlight: false }
    };

    next.showBodySection = false;
    next.bodyFont = "Amiri";
    next.bodyWeight = "400";
    next.bodySize = 32;
    next.bodyLineHeight = 1.75;
    next.bodyWidth = 760;
    next.bodyText =
      "أبيات في تأمّل النفس البشرية، وكيف يكون صلاح الباطن وطمأنينة القلب هما مفتاح السعادة الحقيقية.";

    next.t6JustifyLines = true;
    next.t6PoemOffsetY = 0;
    next.footerSigMode = "rola-abdulghani";
    next.footerSigScale = 100;
    next.footerSigOffsetY = 0;
    next.t6FooterMode = "rola-abdulghani";
    next.t6FooterRight = "رولا";
    next.t6FooterLeft = "عبدالغني";
    next.showCopyrightFooter = false;
  } else if (tpl === "7") {
    next.activeTemplateId = "7";
    next.canvasAspectRatio = "square";
    next.surfaceLayoutMode = "single";
    next.bgColor = "#F4F9FF";
    next.topCardColor = "#F4F9FF";
    next.bottomCardColor = "#E3EFFC";
    next.quoteTextColor = "#12264F";
    next.bodyTextColor = "#12264F";
    next.logoColor = "#12264F";
    next.t6HighlightColor = "#0284C7";
    next.logoMode = "rola-abdulghani-dual";
    next.logoPosition = "bottom-center";
    next.logoScale = 100;
    next.showTopOrnament = false;
    next.showBottomOrnament = false;

    next.showQuoteSection = true;
    next.quoteAlign = "center";
    next.quoteFont = "Thmanyah Serif Display";
    next.quoteWeight = "500";
    next.quoteSize = 72;
    next.quoteLineHeight = 1.62;
    next.quoteWidth = 820;
    next.poet = "";
    next.poetSize = 34;
    next.quoteText = "خَيْرُ الكَلَامِ مَا قَلَّ وَدَلَّ\nوَلَمْ يَطُلْ فَيُمَلَّ";
    next.quoteWordStyles = {
      "0_0": { swash: false, kashida: 0, highlight: true, color: "#0284C7" },
      "1_2": { swash: true, kashida: 0, highlight: false }
    };

    next.showBodySection = false;
    next.bodySize = 32;
    next.bodyLineHeight = 1.85;
    next.bodyWidth = 760;
    next.bodyLastLineAlign = "center";
    next.bodyText = "البلاغة إيجازٌ يصيب المعنى في الصميم دون إطالة تُثقل القارئ.";

    next.t7AspectRatio = "square";
    next.t7TextAlign = "center";
    next.t7LogoPos = "bottom-center";
    next.t7OffsetY = 0;
    next.showInnerFrame = false;
    next.footerSigMode = "none";
    next.showCopyrightFooter = false;
  } else if (tpl === "8") {
    next.activeTemplateId = "8";
    next.canvasAspectRatio = "parchment";
    next.surfaceLayoutMode = "single";
    next.paperTextureEnabled = true;
    next.t8PaperTexture = true;
    next.bgColor = "#F5EEDB";
    next.topCardColor = "#F5EEDB";
    next.bottomCardColor = "#EBE2CD";
    next.quoteTextColor = "#1E1F24";
    next.bodyTextColor = "#1E1F24";
    next.logoColor = "#1E1F24";
    next.t6HighlightColor = "#9B2226";
    next.logoMode = "none";
    next.showTopOrnament = false;
    next.showBottomOrnament = false;

    next.showQuoteSection = true;
    next.hemistichMode = true;
    next.quoteAlign = "justify";
    next.quoteFont = "Amiri";
    next.quoteWeight = "700";
    next.quoteSize = 46;
    next.quoteLineHeight = 1.8;
    next.poet = "";

    next.quoteText =
      "دَعْ مَا يَضُرُّكَ وَالْتَمِسْ مَا يَنْفَعُ ... وَاخْتَرْ لِنَفْسِكَ مَا يَزِينُ وَيَنْفَعُ\n" +
      "وَاسْمَعْ لِقَوْلِ الْعَقْلِ لَا قَوْلِ الْهَوَى ... إِنَّ الْهَوَى لَضَلَالَةٌ لَا تُتْبَعُ\n" +
      "وَاعْلَمْ فَفَتِّحْ مَا لِلْمَمَالِكِ فُتِّحَتْ ... بِالْعِلْمِ أَبْوَابُ السَّعَادَةِ أَجْمَعُ\n" +
      "إِنَّ الشُّعُوبَ إِذَا أَرَادُوا نَهْضَةً ... بِذَرَائِعِ الْعِلْمِ الصَّحِيحِ تَدَرَّعُوا\n" +
      "وَانْظُرْ بِعَيْنٍ فِي الْأُمُورِ جَلِيَّةٍ ... لَا تُثْبِتُ الْأَشْيَاءَ عَيْنٌ تَدْمَعُ\n" +
      "مِمَّا أَحَبَّ بِهِ الرِّجَالُ بِلَادَهُمْ ... أَنْ يُحْسِنَ الْإِنْسَانُ فِيمَا يَصْنَعُ\n" +
      "وَصُنِ الْيَدَيْنِ عَنِ الدِّمَاءِ فَإِنَّهَا ... فِي الْبَغْيِ أَوْخَمُ مَا يَكُونُ الْمَرْتَعُ\n" +
      "الْخَيْلُ مِنْ خَلْوِ الذِّئَابِ وَشِبْهِةٍ ... فِي الرَّأْسِ يَرْكَبُهَا الْجَبَانُ فَيُشْجَعُ\n" +
      "بَرِئَ الْعِبَادُ مِنَ الشَّرَائِعِ كُلِّهَا ... إِنْ كَانَ قَتْلُ النَّفْسِ مِمَّا يَنْفَعُ\n" +
      "وَاذْرِفْ عَلَى الْقَلْبِ الدُّمُوعَ فَكُلُّ ... كَمْ فِي آدَمَ أَهْلُ وَآدَمَ مَجْمَعُ";

    next.quoteWordStyles = {
      "9_4": { swash: false, kashida: 0, highlight: true, color: "#9B2226" },
      "9_6": { swash: false, kashida: 2, highlight: true, color: "#9B2226" },
      "9_10": { swash: false, kashida: 2, highlight: true, color: "#9B2226" },
      "9_11": { swash: false, kashida: 0, highlight: true, color: "#9B2226" }
    };

    next.showBodySection = false;
    next.bodyFont = "Amiri";
    next.bodyWeight = "400";
    next.bodySize = 30;
    next.bodyLineHeight = 1.7;
    next.bodyWidth = 840;
    next.bodyText = "قصيدة في الحكمة وإعلاء شأن العقل والعلم وحفظ الدماء.";

    next.t8HeaderMode = "custom-text";
    next.t8HeaderText = "دَعْ مَا يَضُرُّكَ وَالتَمِسْ مَا يَنْفَعُ";
    next.t8HeaderFont = "A Suls";
    next.t8HeaderSize = 68;
    next.t8HeaderOffsetY = 0;
    next.t8ColGap = 140;
    next.t8ColWidth = 400;
    next.t8LineSpacing = 78;
    next.t8JustifyLines = true;
    next.t8CenterDivider = "none";

    next.footerSigMode = "rola-abdulghani-dual";
    next.footerSigScale = 95;
    next.footerSigOffsetY = 0;
    next.t8FooterMode = "rola-abdulghani-dual";
    next.t8FooterRight = "استوديو رولا • عبدالغني";
    next.t8FooterDate = "١٤٤٨ هـ";
    next.t8AspectRatio = "parchment";
    next.showCopyrightFooter = false;
  } else {
    next.activeTemplateId = "4";
    next.canvasAspectRatio = "story";
    next.surfaceLayoutMode = "two-cards";
    next.t6HighlightColor = "#38BDF8";
  }

  return next;
}
