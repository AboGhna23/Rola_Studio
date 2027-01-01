import React from "react";
import { StudioProvider, useStudio } from "../../state/StudioContext.jsx";
import Topbar from "./Topbar.jsx";
import PreviewStage from "./PreviewStage.jsx";
import ContentTab from "./tabs/ContentTab.jsx";
import TypographyTab from "./tabs/TypographyTab.jsx";
import StyleTab from "./tabs/StyleTab.jsx";
import BrandingTab from "./tabs/BrandingTab.jsx";

function EditorWorkspace({ onBackHome }) {
  const { state, activeTab, setActiveTab } = useStudio();
  const isSingleSurface = ["1", "5", "6", "7", "8"].includes(state.activeTemplateId);

  return (
    <div className="editor-shell">
      <Topbar onBackHome={onBackHome} />

      <main className="workspace">
        <aside className="sidebar">
          <nav className="sidebar-tabs" role="tablist">
            <button
              type="button"
              className={`tab-btn${activeTab === "tab-content" ? " active" : ""}`}
              onClick={() => setActiveTab("tab-content")}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 6.1H3" />
                <path d="M21 12.1H3" />
                <path d="M15.1 18H3" />
              </svg>
              <span>النصوص</span>
            </button>

            <button
              type="button"
              className={`tab-btn${activeTab === "tab-thmanyah" ? " active" : ""}`}
              onClick={() => setActiveTab("tab-thmanyah")}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
              </svg>
              <span>الكشيدة والخطوط</span>
            </button>

            <button
              type="button"
              className={`tab-btn${activeTab === "tab-style" ? " active" : ""}`}
              onClick={() => setActiveTab("tab-style")}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="13.5" cy="6.5" r=".5" />
                <circle cx="17.5" cy="10.5" r=".5" />
                <circle cx="8.5" cy="7.5" r=".5" />
                <circle cx="6.5" cy="12.5" r=".5" />
                <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
              </svg>
              <span>{isSingleSurface ? "الألوان والخلفية" : "الألوان والبطاقات"}</span>
            </button>

            <button
              type="button"
              className={`tab-btn${activeTab === "tab-templates" ? " active" : ""}`}
              onClick={() => setActiveTab("tab-templates")}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M3 9h18" />
                <path d="M9 21V9" />
              </svg>
              <span>القوالب والشعار</span>
            </button>
          </nav>

          <div className="sidebar-body">
            {activeTab === "tab-content" && <ContentTab />}
            {activeTab === "tab-thmanyah" && <TypographyTab />}
            {activeTab === "tab-style" && <StyleTab />}
            {activeTab === "tab-templates" && <BrandingTab />}
          </div>
        </aside>

        <PreviewStage />
      </main>
    </div>
  );
}

export default function EditorPage({ initialTemplateId, onBackHome, onChangeTemplateUrl }) {
  return (
    <StudioProvider
      initialTemplateId={initialTemplateId}
      onChangeTemplateUrl={onChangeTemplateUrl}
    >
      <EditorWorkspace onBackHome={onBackHome} />
    </StudioProvider>
  );
}
