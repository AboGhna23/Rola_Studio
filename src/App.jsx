import React, { useState, useEffect, useCallback } from "react";
import HomePage from "./components/home/HomePage.jsx";
import EditorPage from "./components/editor/EditorPage.jsx";

function parseRouteFromLocation() {
  const params = new URLSearchParams(window.location.search);
  const tpl = params.get("template");
  const view = params.get("view");
  if (view === "editor" || tpl) {
    return { view: "editor", templateId: tpl || "4" };
  }
  return { view: "home", templateId: "4" };
}

export default function App() {
  const [route, setRoute] = useState(() => parseRouteFromLocation());

  useEffect(() => {
    const onPopState = () => setRoute(parseRouteFromLocation());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const openEditor = useCallback((templateId = "4") => {
    const tpl = String(templateId || "4");
    const url = `${window.location.pathname}?view=editor&template=${encodeURIComponent(tpl)}`;
    window.history.pushState({}, "", url);
    setRoute({ view: "editor", templateId: tpl });
  }, []);

  const updateTemplateInUrl = useCallback((templateId) => {
    const tpl = String(templateId || "4");
    const url = `${window.location.pathname}?view=editor&template=${encodeURIComponent(tpl)}`;
    window.history.replaceState({}, "", url);
    setRoute({ view: "editor", templateId: tpl });
  }, []);

  const goHome = useCallback(() => {
    window.history.pushState({}, "", window.location.pathname);
    setRoute((prev) => ({ ...prev, view: "home" }));
  }, []);

  if (route.view === "editor") {
    return (
      <EditorPage
        initialTemplateId={route.templateId}
        onBackHome={goHome}
        onChangeTemplateUrl={updateTemplateInUrl}
      />
    );
  }

  return <HomePage onOpenEditor={openEditor} />;
}
