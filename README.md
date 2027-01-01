# Rola Studio — استوديو المقولات والتصاميم التحريرية (React + Vite)

تطبيق ويب مبني بـ **React + Vite + Canvas 2D** لتصميم بطاقات الاقتباسات، الأبيات الشعرية، والمقالات التحريرية بمحرك الكشيدة العربية الذكية وتصدير فوري بدقة **HD** و **Ultra 4K**.

---

## التشغيل السريع

```bash
# تثبيت الحزم
npm install

# تشغيل خادم التطوير المحلي
npm run dev

# بناء نسخة الإنتاج في مجلد dist/
npm run build

# معاينة نسخة الإنتاج محلياً
npm run preview
```

---

## هيكل المشروع الجديد

```text
Rola_Studio/
├── index.html                        # نقطة الدخول لتطبيق Vite
├── package.json                      # إعدادات الحزم وأوامر التشغيل
├── vite.config.js                    # إعدادات Vite
├── public/
│   └── assets/
│       ├── fonts/                    # عائلات خط ثمانية والخطوط العربية المحلية
│       └── images/
│           ├── masks/                # الأقنعة والشعارات المفرغة (PNG نظيفة بدون Base64)
│           ├── شعارات الكتب/المنجزة/  # مخطوطات عناوين الكتب
│           └── template-1..8.jpg     # صور معاينة القوالب
└── src/
    ├── main.jsx                      # تشغيل شجرة React وتحميل التنسيقات
    ├── App.jsx                       # التنقل بين المعرض الرئيسي والمحرر
    ├── styles/                       # ملفات CSS مقسمة (fonts, variables, home, studio, dropbox)
    ├── data/                         # كتالوجات البيانات (palettes, fontsCatalog, booksCatalog, templatesCatalog)
    ├── engine/                       # محرك الكشيدة والخطوط والـ Canvas ومسارات رسم القوالب
    │   └── renderers/                # ملف مستقل لكل قالب رسم (1..8)
    ├── state/                        # الحالة الافتراضية، الحفظ المحلي، و StudioContext
    └── components/                   # مكونات React المقسمة (HomePage, EditorPage, Topbar, PreviewStage, WordShaper, Tabs, Panels)
```
