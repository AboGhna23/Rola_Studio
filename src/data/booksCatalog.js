export const PRESET_BOOK_FILES = {
  "daa-wa-dawaa": "الداء والدواء - ابن قيم الجوزية.png",
  "zad-al-maad": "زاد المعاد في هدي خير العباد - ابن قيم الجوزية.png",
  "madarij-al-salikin": "مدارج السالكين - ابن قيم الجوزية.png",
  "al-fawaid": "الفوائد - ابن قيم الجوزية.png",
  "badai-al-fawaid": "بدائع الفوائد - ابن قيم الجوزية.png",
  "uddat-al-sabirin": "عدة الصابرين وذخيرة الشاكرين - ابن قيم الجوزية.png",
  "tariq-al-hijratayn": "طريق الهجرتين وباب السعادتين - ابن قيم الجوزية.png",
  "jala-al-afham": "جلاء الأفهام - ابن قيم الجوزية.png",
  "rawdat-al-muhibbin": "روضة المحبين ونزهة المشتاقين - ابن قيم الجوزية.png",
  "hadi-al-arwah": "حادي الأرواح إلى بلاد الأفراح - ابن قيم الجوزية.png",
  "ighathat-al-lahfan": "إغاثة اللهفان في مصايد الشيطان - ابن قيم الجوزية.png",
  "ilam-al-muwaqqiin": "إعلام الموقعين عن رب العالمين - ابن قيم الجوزية.png",
  "risalat-ibn-al-qayyim": "رسالة ابن القيم إلى أحد إخوانه - ابن قيم الجوزية.png",
  "al-ikseer": "الإكسير - خلاصة أعمال القلوب.png",
  "taysir-al-karim-al-rahman": "تيسير الكريم الرحمن في تفسير كلام المنان - السعدي.png",
  "al-tafsir-al-muyassar": "التفسير الميسر.png",
  "sharh-hilyat-talib-al-ilm": "شرح حلية طالب العلم - ابن عثيمين.png",
  "mukhtasar-minhaj": "مختصر منهاج القاصدين - ابن قدامة المقدسي.png",
  "mukhtasar-minhaj-title": "مختصر منهاج القاصدين (العنوان فقط).png",
  "sayd-al-khatir": "صيد الخاطر - ابن الجوزي.png",
  "talbis-iblis": "تلبيس إبليس - ابن الجوزي.png",
  "al-bidaya": "البداية والنهاية - ابن كثير.png",
  "al-kamil": "الكامل في التاريخ - ابن الأثير.png",
  "rijal-min-tarikh": "رجال من التاريخ - علي الطنطاوي.png",
  "qisas-min-tarikh": "قصص من التاريخ - علي الطنطاوي.png",
  "suwar-wa-khawatir": "صور وخواطر - علي الطنطاوي.png",
  "rihlat-al-istiqama": "رحلة الاستقامة - راكان المغربي.png"
};

export const BUILTIN_PRESET_BOOK_IDS = new Set([
  "daa-wa-dawaa",
  "zad-al-maad",
  "madarij-al-salikin",
  "al-fawaid",
  "badai-al-fawaid",
  "uddat-al-sabirin",
  "tariq-al-hijratayn",
  "jala-al-afham",
  "rawdat-al-muhibbin",
  "hadi-al-arwah",
  "ighathat-al-lahfan",
  "ilam-al-muwaqqiin",
  "risalat-ibn-al-qayyim",
  "al-ikseer",
  "taysir-al-karim-al-rahman",
  "al-tafsir-al-muyassar",
  "sharh-hilyat-talib-al-ilm",
  "mukhtasar-minhaj",
  "sayd-al-khatir",
  "talbis-iblis",
  "al-bidaya",
  "al-kamil",
  "rijal-min-tarikh",
  "qisas-min-tarikh",
  "suwar-wa-khawatir",
  "rihlat-al-istiqama"
]);

export const PRESET_BOOK_GROUPS = [
  {
    label: "✦ الإمام ابن قيم الجوزية",
    options: [
      { value: "daa-wa-dawaa", label: "الداء والدواء" },
      { value: "zad-al-maad", label: "زاد المعاد في هدي خير العباد" },
      { value: "madarij-al-salikin", label: "مدارج السالكين في منازل السائرين" },
      { value: "al-ikseer", label: "الإكسير (خلاصة أعمال القلوب من مدارج السالكين)" },
      { value: "al-fawaid", label: "الفوائد" },
      { value: "badai-al-fawaid", label: "بدائع الفوائد" },
      { value: "uddat-al-sabirin", label: "عدة الصابرين وذخيرة الشاكرين" },
      { value: "tariq-al-hijratayn", label: "طريق الهجرتين وباب السعادتين" },
      { value: "jala-al-afham", label: "جلاء الأفهام في فضل الصلاة والسلام" },
      { value: "rawdat-al-muhibbin", label: "روضة المحبين ونزهة المشتاقين" },
      { value: "hadi-al-arwah", label: "حادي الأرواح إلى بلاد الأفراح" },
      { value: "ighathat-al-lahfan", label: "إغاثة اللهفان في مصايد الشيطان" },
      { value: "ilam-al-muwaqqiin", label: "إعلام الموقعين عن رب العالمين" },
      { value: "risalat-ibn-al-qayyim", label: "رسالة ابن القيم إلى أحد إخوانه" }
    ]
  },
  {
    label: "✦ الإمام ابن الجوزي",
    options: [
      { value: "sayd-al-khatir", label: "صيد الخاطر" },
      { value: "talbis-iblis", label: "تلبيس إبليس" }
    ]
  },
  {
    label: "✦ الإمام ابن قدامة المقدسي",
    options: [{ value: "mukhtasar-minhaj", label: "مختصر منهاج القاصدين" }]
  },
  {
    label: "✦ الحافظ ابن كثير",
    options: [{ value: "al-bidaya", label: "البداية والنهاية" }]
  },
  {
    label: "✦ المؤرخ عز الدين ابن الأثير",
    options: [{ value: "al-kamil", label: "الكامل في التاريخ" }]
  },
  {
    label: "✦ العلامة عبد الرحمن بن ناصر السعدي",
    options: [{ value: "taysir-al-karim-al-rahman", label: "تيسير الكريم الرحمن في تفسير كلام المنان" }]
  },
  {
    label: "✦ الشيخ بكر أبو زيد والشيخ ابن عثيمين",
    options: [{ value: "sharh-hilyat-talib-al-ilm", label: "شرح حلية طالب العلم" }]
  },
  {
    label: "✦ الشيخ علي الطنطاوي",
    options: [
      { value: "rijal-min-tarikh", label: "رجال من التاريخ" },
      { value: "qisas-min-tarikh", label: "قصص من التاريخ" },
      { value: "suwar-wa-khawatir", label: "صور وخواطر" }
    ]
  },
  {
    label: "✦ نخبة من العلماء (مجمع الملك فهد)",
    options: [{ value: "al-tafsir-al-muyassar", label: "التفسير الميسر" }]
  },
  {
    label: "✦ أ. راكان بن عدنان المغربي",
    options: [{ value: "rihlat-al-istiqama", label: "رحلة الاستقامة" }]
  }
];
