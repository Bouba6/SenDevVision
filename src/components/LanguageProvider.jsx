import { useLayoutEffect, useMemo, useState } from "react";
import { LanguageContext, savedLanguage, saveLanguage } from "@/lib/language";

const descriptions = {
  fr: document.querySelector('meta[name="description"]')?.content,
  en: "SenDev Vision builds websites, mobile apps, custom solutions and AI models, deployed to the cloud, in Dakar, Senegal.",
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(savedLanguage);

  useLayoutEffect(() => {
    document.documentElement.lang = language;
    document.querySelector('meta[name="description"]')?.setAttribute("content", descriptions[language]);
  }, [language]);

  const value = useMemo(() => ({
    language,
    setLanguage: (id) => {
      saveLanguage(id);
      setLanguage(id);
    },
    t: (french, english) => (language === "en" ? english : french),
  }), [language]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
