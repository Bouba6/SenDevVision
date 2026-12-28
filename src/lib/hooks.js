import { useEffect, useState } from "react";

export function useMedia(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return matches;
}

export const useReducedMotion = () => useMedia("(prefers-reduced-motion: reduce)");

/* Cycles through `length` items. Stops for reduced motion or when `paused`. */
export function useCycle(length, delay, paused = false) {
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (paused || reduced) return;
    const timer = setTimeout(() => setIndex((current) => (current + 1) % length), delay);
    return () => clearTimeout(timer);
  }, [index, length, delay, paused, reduced]);
  return [index, setIndex];
}

/* For pages missing from src/data/pages.js. */
export function usePageTitle(title) {
  useEffect(() => {
    document.title = `${title} | SenDev Vision`;
  }, [title]);
}
