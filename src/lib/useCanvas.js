import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, } from "react";

/** Sizes a canvas for sharp pixels and draws it every frame, only while it is on screen. A lower `sharpness` saves graphics memory. */
export function useCanvas(canvas, draw, sharpness = 2) {
  const latest = useRef(draw);
  latest.current = draw;
  const still = useReducedMotion() ?? false;

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;
    let frame = 0;
    let visible = true;
    let resized = true;
    let previous = performance.now();
    let pointer = null;

    const paint = (now) => {
      const width = element.clientWidth;
      const height = element.clientHeight;
      if (!width || !height) return;
      context.clearRect(0, 0, width, height);
      latest.current({ context, width, height, delta: Math.min(0.05, (now - previous) / 1000), time: now / 1000, pointer, still, resized });
      context.globalAlpha = 1;
      previous = now;
      resized = false;
    };
    const loop = (now) => {
      if (visible) paint(now);
      frame = requestAnimationFrame(loop);
    };
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(devicePixelRatio, sharpness);
      element.width = element.clientWidth * ratio;
      element.height = element.clientHeight * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      resized = true;
      paint(performance.now());
    });
    const watch = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    const onMove = (event) => {
      const box = element.getBoundingClientRect();
      const x = ((event.clientX - box.left) * element.clientWidth) / box.width;
      const y = ((event.clientY - box.top) * element.clientHeight) / box.height;
      pointer = x > -60 && y > -60 && x < element.clientWidth + 60 && y < element.clientHeight + 60 ? { x, y } : null;
      // Without a running loop, follow the pointer directly.
      if (still && pointer) paint(performance.now());
    };
    const onLeave = () => (pointer = null);

    resize.observe(element);
    watch.observe(element);
    window.addEventListener("pointermove", onMove);
    document.addEventListener("pointerleave", onLeave);
    const slow = still ? window.setInterval(() => visible && paint(performance.now()), 500) : 0;
    if (!still) frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(slow);
      resize.disconnect();
      watch.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [canvas, still, sharpness]);
}
