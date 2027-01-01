import { getInitialState } from "./initialState.js";

const TEMPLATES_STORAGE_KEY = "rola_saved_templates_v1";
const SAVED_BOOKS_STORAGE_KEY = "rola_saved_books_v1";

export function getDefaultTemplatesList() {
  return [
    {
      id: "default-4",
      name: "قالب (رولا × عبدالغني) — السماوي الملكي",
      createdAt: "القالب الأساسي في استوديو رولا",
      state: getInitialState()
    }
  ];
}

export function loadSavedTemplates() {
  try {
    const raw = localStorage.getItem(TEMPLATES_STORAGE_KEY);
    if (!raw) return getDefaultTemplatesList();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : getDefaultTemplatesList();
  } catch {
    return getDefaultTemplatesList();
  }
}

export function persistSavedTemplates(list) {
  try {
    localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(list));
    return true;
  } catch {
    alert(
      "مساحة الحفظ في المتصفح امتلأت (الصور الكبيرة تأخذ مساحة). احذف بعض القوالب القديمة أو صدّرها كملف JSON ثم احذفها."
    );
    return false;
  }
}

export function loadSavedCustomBooks() {
  try {
    const raw =
      localStorage.getItem(SAVED_BOOKS_STORAGE_KEY) ||
      localStorage.getItem("asheer_saved_books_v1");
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistSavedCustomBooks(list) {
  try {
    localStorage.setItem(SAVED_BOOKS_STORAGE_KEY, JSON.stringify(list));
    return true;
  } catch {
    alert("تعذر حفظ الكتاب في ذاكرة المتصفح.");
    return false;
  }
}
