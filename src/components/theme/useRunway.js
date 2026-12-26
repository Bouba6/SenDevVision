import { useEffect, useRef } from "react";
import { animate, useMotionValueEvent, useScroll, useSpring } from "framer-motion";

/* Shared by the openings of the home page: a scene pinned under the header, and a stretch of scroll that leads into the page. */
export const HEADER = 72;
export const stage = "h-[calc(100svh-72px)] min-h-[32rem]";

/* 0 before `from`, 1 after `to`, eased in between. */
export const ease = (value, from, to) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/* Calls `render` with the smoothed scroll position. Returns a function that glides to the end of the runway. */
export function useRunway(runway, render) {
  const latest = useRef(render);
  latest.current = render;
  const glide = useRef(null);
  const { scrollY } = useScroll();
  const smooth = useSpring(scrollY, { stiffness: 170, damping: 30, mass: 0.35 });

  useMotionValueEvent(smooth, "change", (value) => latest.current(value));
  useEffect(() => {
    const update = () => latest.current(smooth.get());
    const stop = () => glide.current?.stop();
    update();
    window.addEventListener("resize", update);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    return () => {
      stop();
      document.documentElement.removeAttribute("data-opening");
      window.removeEventListener("resize", update);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
    };
  }, [smooth]);

  return (duration = 2.4) => {
    glide.current?.stop();
    glide.current = animate(window.scrollY, runway.current.offsetHeight, {
      duration,
      ease: [0.45, 0, 0.25, 1],
      onUpdate: (value) => window.scrollTo(0, value),
    });
  };
}
