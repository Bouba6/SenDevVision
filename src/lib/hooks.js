import { useEffect, useState } from "react";

export function useReducedMotion() {
  const query = "(prefers-reduced-motion: reduce)";
  const [reduced, setReduced] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setReduced(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced;
}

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

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | SenDevVision` : "SenDevVision";
  }, [title]);
}
