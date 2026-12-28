/* Idea adapted from X-Ray Lens Hero (21st.dev/@deliverwebsite). */
import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/hooks";
import { cn } from "@/lib/utils";

const FIRST_LOOK = 900; // ms before the lens crosses the title by itself, once
const STOP = 800; // ms spent on each word

/** A title with a second one behind it, word for word. The final full stop is a lens: it stretches over the word
    under the pointer and shows the one behind, then goes back to its place. Nothing runs while it rests. */
export function LensTitle({ words, hidden, className }) {
  const reduced = useReducedMotion();
  const box = useRef(null);
  const lens = useRef(null);
  const dot = useRef(null);

  useEffect(() => {
    const title = box.current;
    const layer = lens.current;
    const stops = [...title.querySelectorAll("[data-word]")];
    const behind = [...layer.querySelectorAll("[data-behind]")];
    const state = {};
    let target = null; // index of a word, or null = back to the full stop
    let frame = 0;
    let previous = 0;
    let timers = [];

    /* Center and size of an element, inside the title. */
    const measure = (element) => {
      const from = title.getBoundingClientRect();
      const { left, top, width, height } = element.getBoundingClientRect();
      return { x: left - from.left + width / 2, y: top - from.top + height / 2, w: width, h: height };
    };
    const goal = () => {
      if (target === null) return measure(dot.current);
      const word = measure(stops[target]);
      const width = Math.max(word.w, behind[target].offsetWidth) + word.h * 0.2;
      return { ...word, w: width };
    };
    const paint = () => {
      const edge = layer.offsetLeft; // the layer is larger than the title, so the lens is never cut
      const left = state.x - state.w / 2 - edge;
      const top = state.y - state.h / 2 - edge;
      const right = layer.offsetWidth - left - state.w;
      const bottom = layer.offsetHeight - top - state.h;
      layer.style.clipPath = `inset(${[top, right, bottom, left].map((side) => `${side.toFixed(1)}px`).join(" ")} round 999px)`;
    };
    const rest = () => {
      Object.assign(state, goal(), { vx: 0, vy: 0, vw: 0, vh: 0 });
      paint();
    };
    const step = (now) => {
      const delta = Math.min(0.032, (now - previous) / 1000);
      previous = now;
      const to = goal();
      let moving = 0;
      for (const [axis, speed] of [["x", "vx"], ["y", "vy"], ["w", "vw"], ["h", "vh"]]) {
        const gap = to[axis] - state[axis];
        state[speed] += (gap * 130 - state[speed] * 21) * delta;
        state[axis] += state[speed] * delta;
        moving = Math.max(moving, Math.abs(gap), Math.abs(state[speed]) / 20);
      }
      paint();
      if (moving < 0.1) {
        frame = 0;
        rest();
      } else frame = requestAnimationFrame(step);
    };
    const go = (next) => {
      target = next;
      if (reduced) return rest();
      if (frame) return;
      previous = performance.now();
      frame = requestAnimationFrame(step);
    };
    const cancelTour = () => {
      timers.forEach(clearTimeout);
      timers = [];
    };
    const follow = (event) => {
      cancelTour();
      const from = title.getBoundingClientRect();
      const x = event.clientX - from.left;
      const y = event.clientY - from.top;
      const words = stops.map(measure);
      const reach = words.map((word) => Math.max(0, Math.abs(x - word.x) - word.w / 2) + 3 * Math.max(0, Math.abs(y - word.y) - word.h / 2));
      go(reach.indexOf(Math.min(...reach)));
    };
    const leave = () => {
      cancelTour();
      go(null);
    };

    rest();
    if (!reduced) {
      timers = stops.map((_, index) => setTimeout(() => go(index), FIRST_LOOK + index * STOP));
      timers.push(setTimeout(() => go(null), FIRST_LOOK + stops.length * STOP));
    }
    const resize = new ResizeObserver(() => dot.current && !frame && target === null && rest());
    resize.observe(title);
    let mounted = true;
    document.fonts?.ready.then(() => mounted && !frame && target === null && rest());
    title.addEventListener("pointerdown", follow);
    title.addEventListener("pointermove", follow);
    title.addEventListener("pointerleave", leave);
    title.addEventListener("pointercancel", leave);
    return () => {
      mounted = false;
      cancelTour();
      cancelAnimationFrame(frame);
      resize.disconnect();
      title.removeEventListener("pointerdown", follow);
      title.removeEventListener("pointermove", follow);
      title.removeEventListener("pointerleave", leave);
      title.removeEventListener("pointercancel", leave);
    };
  }, [reduced]);

  /* Both layers wrap the same way: the hidden words sit on top of the visible ones, kept as invisible spacers. */
  const line = (behind) =>
    words.map((word, index) => {
      const last = index === words.length - 1;
      return (
        <span key={word}>
          <span className="relative inline-block" data-word={behind ? undefined : ""}>
            <span className={cn(behind && "invisible")}>{word}{!last && "."}</span>
            {last && <span ref={behind ? undefined : dot} className="ml-[0.05em] inline-block size-[0.2em]" />}
            {behind && <span data-behind="" className="absolute inset-y-0 left-1/2 flex -translate-x-1/2 items-center whitespace-nowrap text-[0.86em]">{hidden[index]}</span>}
          </span>
          {!last && " "}
        </span>
      );
    });

  return (
    <h1 ref={box} className={cn("relative w-fit touch-pan-y", className)}>
      <span className="sr-only">{words.join(". ")}.</span>
      <span aria-hidden="true">{line(false)}</span>
      <span
        ref={lens}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-10 z-10 bg-emerald p-10 text-on-accent"
        style={{ clipPath: "inset(50%)" }}
      >
        {line(true)}
      </span>
    </h1>
  );
}
