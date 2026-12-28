import { useLayoutEffect, useMemo, useState } from "react";
import { ThemeContext, greetingFor, seasonOf, themeById } from "@/lib/theme";
import { useMedia, useReducedMotion } from "@/lib/hooks";
import { useLanguage } from "@/lib/language";

/* While developing, ?theme=lions in the address shows a theme before its date. Never in production. */
const preview = import.meta.env.DEV ? themeById(new URLSearchParams(window.location.search).get("theme")) : undefined;

/* The theme is automatic: the celebration of the day, else dark or light like the visitor's device. */
export function ThemeProvider({ children }) {
  const [today] = useState(() => new Date());
  const dark = useMedia("(prefers-color-scheme: dark)");
  const reduced = useReducedMotion();
  const { language } = useLanguage();
  const theme = preview ?? themeById(seasonOf(today) ?? (dark ? "noir" : "clair"));

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme.id;
    root.dataset.mode = theme.mode;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme.bar);
    /* Storage can be blocked by the browser. */
    try {
      localStorage.setItem("sdv-mode", theme.mode); // read by public/boot.js
      localStorage.removeItem("sdv-theme"); // choices saved by the former theme menu
      localStorage.removeItem("sdv-animations");
    } catch { /* not saved */ }
  }, [theme]);

  const value = useMemo(() => ({ theme, animated: !reduced, greeting: greetingFor(theme.id, today, language) }), [theme, reduced, today, language]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
