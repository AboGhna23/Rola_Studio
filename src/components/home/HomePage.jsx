import React from "react";
import { TEMPLATES_CATALOG } from "../../data/templatesCatalog.js";

export default function HomePage({ onOpenEditor }) {
  return (
    <div className="home-shell">
      <header className="topbar home-topbar">
        <div className="topbar-brand">
          <div className="brand-logo-wrap" onClick={() => onOpenEditor("4")}>
            <img
              src="./assets/images/rola-sky-logo.png"
              alt="شعار رولا السماوي"
              className="brand-sky-icon"
            />
            <div className="brand-title-box">
              <div className="brand-name-ar">استوديو رولا</div>
              <div className="brand-name-en">ROLA STUDIO</div>
            </div>
          </div>
          <div className="brand-info">
            <h1>منصة التصميم الأدبي والتايبوغرافي العربي الفاخر</h1>
          </div>
        </div>

        <div className="topbar-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onOpenEditor("4")}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
            <span>فتح استوديو رولا</span>
          </button>
        </div>
      </header>

      <section className="home-hero">
        <div className="rola-hero-identity">
          <img
            src="./assets/images/rola-sky-logo.png"
            alt="شعار استوديو رولا السماوي"
            className="rola-sky-emblem-lg"
          />
          <div className="rola-hero-titles">
            <span className="rola-hero-kicker">ROLA STUDIO • CREATIVE SUITE</span>
            <span className="rola-hero-ar-name">استوديو رولا للتصميم والتحرير</span>
          </div>
        </div>

        <div>
          <div className="rola-calligraphy-showcase" title="مخطوطات رولا وعبدالغني المعتمدة داخل القوالب">
            <img src="./assets/images/masks/rola-mask.png" alt="مخطوطة رولا" />
            <span className="rola-calligraphy-sep" />
            <img src="./assets/images/masks/abdulghani-mask.png" alt="مخطوطة عبدالغني" />
          </div>
        </div>

        <h1>صانع البطاقات الأدبية والمقولات السماوية الفاخرة</h1>
        <p>
          مساحة إبداعية متكاملة بهوية <strong>رولا وعبدالغني</strong> لتصميم بطاقات الاقتباسات، الأبيات
          الشعرية، والمقالات التحريرية بمحرك الكشيدة الذكية والأحرف المرسلة وتصدير فوري بدقة{" "}
          <strong>Ultra 4K</strong>.
        </p>

        <div className="hero-cta-row">
          <button
            type="button"
            className="btn btn-primary btn-hero-lg"
            onClick={() => onOpenEditor("4")}
          >
            <span>ابدأ التصميم الآن ←</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-hero-lg"
            onClick={() => onOpenEditor("7")}
          >
            <span>جرّب قالب المقولة الصافي</span>
          </button>
        </div>

        <div className="hero-features-bar">
          <div className="feature-pill">
            <span>✦</span> مخطوطتا &quot;رولا&quot; و&quot;عبدالغني&quot; مدمجتان
          </div>
          <div className="feature-pill">
            <span>✦</span> محرك الكشيدة الذكية والأحرف المرسلة (ss01)
          </div>
          <div className="feature-pill">
            <span>✦</span> عائلات خطوط عربية منتقاة + رفع خطوطك
          </div>
          <div className="feature-pill">
            <span>✦</span> تصدير فوري فائق الدقة Ultra 4K
          </div>
        </div>
      </section>

      <main className="templates-section">
        <div className="section-head">
          <div>
            <h2>اختر قالباً من استوديو رولا</h2>
            <p>مجهّزة مسبقاً بشعارات وتواقيع رولا وعبدالغني مع حرية التخصيص الكامل</p>
          </div>
          <div>
            <span className="templates-count-pill">
              {TEMPLATES_CATALOG.length} قوالب احترافية جاهزة
            </span>
          </div>
        </div>

        <div className="templates-grid">
          {TEMPLATES_CATALOG.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              className="template-card"
              onClick={() => onOpenEditor(tpl.id)}
            >
              <div
                className="template-card-thumb"
                style={tpl.thumbBg ? { background: tpl.thumbBg } : undefined}
              >
                <img
                  src={tpl.thumb}
                  alt={tpl.title}
                  style={
                    tpl.thumbContain
                      ? { objectFit: "contain", background: tpl.thumbBg }
                      : undefined
                  }
                />
                <div className={`template-badge${tpl.activeBadge ? " active-badge" : ""}`}>
                  {tpl.activeBadge && <span>●</span>} {tpl.badge}
                </div>
              </div>

              <div className="template-card-body">
                <div>
                  <h3 className="template-title">{tpl.title}</h3>
                  <p className="template-desc">{tpl.description}</p>
                </div>
                <div className="template-card-footer">
                  <span className="template-tag">{tpl.tag}</span>
                  <span className="btn-use-template">فتح في الاستوديو ←</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </main>

      <footer className="home-footer">
        استوديو رولا (ROLA STUDIO) • هوية رولا وعبدالغني التحريرية — جميع الحقوق محفوظة
      </footer>
    </div>
  );
}
