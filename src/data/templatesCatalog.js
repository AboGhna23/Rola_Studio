export const TEMPLATES_CATALOG = [
  {
    id: "4",
    title: "قالب البطاقتين المتداخلتين («هوية رولا السماوية»)",
    shortLabel: "القالب ٤: البطاقتين («رولا × عبدالغني»)",
    badge: "هوية رولا وعبدالغني",
    activeBadge: true,
    description:
      "بطاقة علوية ملكية بخلفية مصمتة أو صورة، متداخلة مع بطاقة سفلية متناغمة، بترويسة «رولا | عبدالغني» وتوقيع مخطوط.",
    tag: "كروت ثنائية • رولا وعبدالغني",
    thumb: "./assets/images/template-4.jpg"
  },
  {
    id: "8",
    title: "قالب قصيدة الصدر والعجز («دع ما يضرك»)",
    shortLabel: "القالب ٨: قصيدة الصدر والعجز («دع ما يضرك»)",
    badge: "قصيدة عمودية • صدر وعجز",
    activeBadge: true,
    description:
      "لوحة شعرية كلاسيكية ذات شطرين متقابلين على ورق معتّق، مع ترويسة خطية وتوقيع رولا وعبدالغني وتحكم كامل بموازنة الشطور.",
    tag: "صدر وعجز • ورق معتّق",
    thumb: "./assets/images/template-8.jpg",
    thumbBg: "#F5EEDB",
    thumbContain: true
  },
  {
    id: "7",
    title: "قالب المقولة الوسطية الصافي («سحاب رولا»)",
    shortLabel: "القالب ٧: مقولة وسطية («رولا | عبدالغني»)",
    badge: "بسيط ومباشر • رولا وعبدالغني",
    activeBadge: true,
    description:
      "تصميم هادئ وصافٍ يركز على جمال العبارة في منتصف اللوحة مع ختم مخطوطة «رولا | عبدالغني» وخيارات مقاس (مربع، بورتريه، أو ستوري).",
    tag: "نص وسطي • هوية رولا",
    thumb: "./assets/images/template-7.jpg",
    thumbBg: "#F4F9FF",
    thumbContain: true
  },
  {
    id: "6",
    title: "قالب قصيدة البلاغة العمودية",
    shortLabel: "القالب ٦: قصيدة البلاغة العمودية («والمرء لا تشقيه»)",
    badge: "قصيدة عمودية • تلوين الكلمات",
    activeBadge: true,
    description:
      "«والمرء لا تشقيه إلا نفسه» — أبيات شعرية متراصة عمودياً على ورق عاجي معتّق مع تلوين كلمات مختارة وختم «رولا | عبدالغني» السفلي.",
    tag: "بلاغة وشعر • حبر كحلي وقرمزي",
    thumb: "./assets/images/template-6.jpg",
    thumbBg: "#F6F3EE",
    thumbContain: true
  },
  {
    id: "1",
    title: "قالب الكرت الكحلي المصمت",
    shortLabel: "القالب ١: الكحلي المصمت («ليس لشيء»)",
    badge: "جاهز ومفعّل بالكامل",
    activeBadge: true,
    description:
      "«ليس لشيء» — تباين عالٍ بلون كحلي ملكي عميق مع شعار «رولا | عبدالغني»، تركيز مطلق على جمالية النص والتايبوغرافي العربي.",
    tag: "تصميم مينيمل • تباين عميق",
    thumb: "./assets/images/template-1.jpg"
  },
  {
    id: "5",
    title: "قالب مقتبسات الكتب",
    shortLabel: "القالب ٥: مقتبسات الكتب («الداء والدواء»)",
    badge: "مقتبسات الكتب",
    activeBadge: true,
    description:
      "«الداء والدواء» — إخراج كلاسيكي لمقتبسات الكتب والفقرات التراثية مع مخطوطة عنوان الكتاب وبيانات المؤلف.",
    tag: "مقتبس كتاب • مخطوطة العنوان",
    thumb: "./assets/images/template-5.jpg",
    thumbBg: "#FFFFFF",
    thumbContain: true
  },
  {
    id: "2",
    title: "بطاقة الأبيات الشعرية والتصوير",
    shortLabel: "القالب ٢: صورة وأبيات («من نعيم الدنيا»)",
    badge: "أدبي وشعري",
    activeBadge: false,
    description:
      "«من نعيم الدنيا» — إطار صورة سينمائي أنيق مع عناصر هندسية متناسقة للأبيات الشعرية والمقولات القصيرة بهوية رولا.",
    tag: "شعر واقتباس • صورة كاملة",
    thumb: "./assets/images/template-2.jpg"
  },
  {
    id: "3",
    title: "قالب الافتتاحية والمقالات",
    shortLabel: "القالب ٣: مقالات وافتتاحية («ما وراء الخلق»)",
    badge: "مقالات ومطولات",
    activeBadge: false,
    description:
      "«ما وراء الخَلق» — تصميم مخصص للنصوص الطويلة والافتتاحيات الفلسفية والأدبية بتوزيع أسطر موزون وتوقيع عبدالغني.",
    tag: "فقرات متعددة • وزن تحريري",
    thumb: "./assets/images/template-3.jpg"
  }
];

export const TOPBAR_TEMPLATE_OPTIONS = [
  "4", "8", "7", "6", "1", "5", "2", "3"
].map((id) => {
  const item = TEMPLATES_CATALOG.find((t) => t.id === id);
  return { value: id, label: item ? item.shortLabel : `القالب ${id}` };
});
