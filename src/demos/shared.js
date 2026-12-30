import { useEffect, useRef, useState } from "react";

/* "16 000 F", with spaces that never break. */
export const money = (amount) => `${Math.round(amount).toLocaleString("fr-FR").replace(/\s/g, "\u00a0")}\u00a0F`;
export const count = (value) => Math.round(value).toLocaleString("fr-FR").replace(/\s/g, "\u00a0");
export const hour = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(Math.round(minutes) % 60).padStart(2, "0")}`;
/* "lundi 28 décembre". French writes the first of the month "1er". */
export const dateText = (date, options, language) =>
  language === "en" ? date.toLocaleDateString("en-GB", options) : date.toLocaleDateString("fr-FR", options).replace(/(^|\s)1 /, "$11er ");

/* Plays a list of [delay, action], in a loop, while `running`. This is how a preview shows an app being used. */
export function useAutoplay(steps, running) {
  const latest = useRef(steps);
  latest.current = steps;
  useEffect(() => {
    if (!running) return;
    let index = 0;
    let timer;
    const next = () => {
      const [delay] = latest.current[index];
      timer = setTimeout(() => {
        latest.current[index][1]();
        index = (index + 1) % latest.current.length;
        next();
      }, delay);
    };
    next();
    return () => clearTimeout(timer);
  }, [running]);
}

/* State kept in this browser, so an order or a sale is still there after a reload. Previews never write. */
export function useStored(key, initial, active) {
  const [value, setValue] = useState(() => {
    if (active) {
      try {
        const saved = JSON.parse(localStorage.getItem(key));
        if (saved) return saved;
      } catch { /* storage blocked, or an old format */ }
    }
    return typeof initial === "function" ? initial() : initial;
  });
  useEffect(() => {
    if (!active) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch { /* storage blocked */ }
  }, [key, value, active]);
  return [value, setValue];
}
