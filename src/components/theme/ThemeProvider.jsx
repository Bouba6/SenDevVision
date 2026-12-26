import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { ThemeContext, greetingFor, seasonOf, themeById } from "@/lib/theme";
import { useReducedMotion } from "@/lib/hooks";

/* Storage can be blocked by the browser: the site then simply forgets the choice. */
const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key, value) => { try { localStorage.setItem(key, value); } catch { /* not saved */ } };

/* `choice` is a theme id, or "auto": the celebration of the moment, else the light theme. */
export function ThemeProvider({ children }) {
  const [today] = useState(() => new Date());
  const [choice, setChoice] = useState(() => (themeById(read("sdv-theme")) ? read("sdv-theme") : "auto"));
  const [animated, setAnimated] = useState(() => read("sdv-animations") !== "off");
  const reduced = useReducedMotion();
  const automatic = themeById(seasonOf(today) ?? "clair");
  const theme = choice === "auto" ? automatic : themeById(choice);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme.id;
    root.dataset.mode = theme.mode;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme.bar);
    write("sdv-mode", theme.mode);
  }, [theme]);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-still", !animated);
    write("sdv-animations", animated ? "on" : "off");
  }, [animated]);

  const value = useMemo(() => ({
    theme,
    automatic,
    choice,
    animated: animated && !reduced,
    animationsOn: animated,
    setAnimated,
    greeting: greetingFor(theme.id, today),
    choose(next) {
      write("sdv-theme", next);
      if (reduced || !document.startViewTransition) setChoice(next);
      else document.startViewTransition(() => flushSync(() => setChoice(next)));
    },
  }), [theme, automatic, choice, animated, reduced, today]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
