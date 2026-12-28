import { useCallback, useEffect, useRef, useState } from "react";
import { CallToAction } from "@/components/sections/CallToAction";
import { useReducedMotion } from "@/lib/hooks";
import { useLanguage } from "@/lib/language";

/* Closing panel of the home page. The switch stands in for the "o" of "Travaillons" or "work" and sends the brand color
   across the panel. Left alone, it turns itself on once. The wave is one disc being scaled, so it stays cheap.
   Idea adapted from Provably (21st.dev/@clevision). */
export function LaunchCall({ children }) {
  const { t } = useLanguage();
  const reduced = useReducedMotion();
  const [on, setOn] = useState(reduced);
  const touched = useRef(false);
  const panel = useRef(null);
  const button = useRef(null);

  /* Centers the disc on the switch, large enough to reach the farthest corner. */
  const place = useCallback(() => {
    if (!panel.current || !button.current) return; // the page is being left
    const box = panel.current.getBoundingClientRect();
    const from = button.current.getBoundingClientRect();
    const x = from.left + from.width / 2 - box.left;
    const y = from.top + from.height / 2 - box.top;
    const reach = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
    panel.current.style.setProperty("--wave-x", `${x}px`);
    panel.current.style.setProperty("--wave-y", `${y}px`);
    panel.current.style.setProperty("--wave-size", `${Math.ceil(reach * 2) + 4}px`);
  }, []);

  useEffect(() => {
    const observer = new ResizeObserver(place);
    observer.observe(panel.current);
    return () => observer.disconnect();
  }, [place]);

  useEffect(() => {
    let timer;
    const observer = new IntersectionObserver(([entry]) => {
      clearTimeout(timer);
      if (!entry.isIntersecting) return;
      timer = setTimeout(() => {
        observer.disconnect();
        if (touched.current) return;
        place();
        setOn(true);
      }, 1400);
    }, { threshold: 0.6 });
    observer.observe(panel.current);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [place]);

  const toggle = () => {
    touched.current = true;
    place();
    setOn((current) => !current);
  };

  return (
    <CallToAction
      panelRef={panel}
      className="launch overflow-hidden bg-mint"
      backdrop={
        <span aria-hidden="true" data-on={on} className="launch-wave">
          <span className="bg-white" />
          <span className="bg-emerald" />
        </span>
      }
      titleProps={{ className: "text-display", "aria-labelledby": "launch-title" }}
      title={
        <>
          <span id="launch-title" className="sr-only">{t("Travaillons ensemble", "Let's work together")}</span>
          <span className="whitespace-nowrap">
            <span aria-hidden="true">{t("Travaill", "Let's w")}</span>
            <button
              ref={button}
              type="button"
              role="switch"
              aria-checked={on}
              aria-label={t("Allumer le panneau", "Light up the panel")}
              onClick={toggle}
              className="launch-switch"
            >
              <span className="launch-knob"><span className="launch-mark" /></span>
            </button>
            <span aria-hidden="true">{t("ns", "rk")}</span>
          </span>{" "}
          <span aria-hidden="true" className="block">{t("ensemble", "together")}</span>
        </>
      }
    >
      {children}
    </CallToAction>
  );
}
