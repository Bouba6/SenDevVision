import { useLayoutEffect, useMemo, useState } from "react";
import { LanguageContext, savedLanguage, saveLanguage } from "@/lib/language";

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(savedLanguage);

  useLayoutEffect(() => {
    document.documentElement.lang = language;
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
