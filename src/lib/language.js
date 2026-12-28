import { createContext, useContext } from "react";

export const languages = [
  { id: "fr", name: "Français", action: "Passer en français" },
  { id: "en", name: "English", action: "Switch to English" },
];

const storageKey = "sdv-language";

/* French, unless the visitor chose English before. */
export function savedLanguage() {
  try {
    return localStorage.getItem(storageKey) === "en" ? "en" : "fr";
  } catch {
    return "fr"; // storage blocked
  }
}

export function saveLanguage(id) {
  try {
    localStorage.setItem(storageKey, id);
  } catch { /* storage blocked: the choice holds until the page is closed */ }
}

export const LanguageContext = createContext(null);

/* { language, setLanguage, t }. `t("texte", "text")` returns the one to show. */
export const useLanguage = () => useContext(LanguageContext);
