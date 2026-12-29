import { useEffect, useRef } from "react";
import logo from "@/assets/brand/sdv-horizontal-reversed.svg?raw";
import { useReducedMotion } from "@/lib/hooks";
import { nameBox, nameLetters } from "@/lib/nameLetters";
import { cn } from "@/lib/utils";

/* The three forms of the symbol. */
const [upper, vee, lower] = [...logo.matchAll(/<path[^>]* d="([^"]+)"/g)].map(([, d]) => d);
/* The size of each part, in its own units. */
const boxes = {
  symbol: { left: 0, top: 0, width: 100, height: 100 },
  name: nameBox,
};

const clamp = (value) => Math.min(1, Math.max(0, value));
const easeOut = (value) => 1 - (1 - value) ** 4;
const TILT = -28; // degrees, at the start of the zoom
/* The widest circle inside the triangle: zoomed on it, the triangle fills the screen whatever its tilt. */
const HEART = { x: 77, y: 14.2, radius: 14.2 };

/* An empty box in the layout, where a part comes to rest: "symbol" or "name". */
export function LogoSlot({ part, className }) {
  const { width, height } = boxes[part];
  /* The bottom of the name goes past the edge of the page. */
  const past = part === "name" ? { marginBottom: `${(-22 * height) / width}%` } : undefined;
  return <div data-logo={part} className={className} style={{ aspectRatio: `${width} / ${height}`, ...past }} />;
}

/* The footer opens inside the triangle of the logo, and scrolling steps back until the whole symbol shows.
   Then the name rises, letter by letter. Both land in the two LogoSlot of `children`, which fade in at the end. */
export function LogoZoom({ children }) {
  const reduced = useReducedMotion();
  const track = useRef(null);
  const stage = useRef(null);
  const camera = useRef(null);
  const content = useRef(null);
  const name = useRef(null);

  useEffect(() => {
    const area = stage.current;
    const slots = [...content.current.querySelectorAll("[data-logo]")];
    let view = null;

    /* The app pages have no footer: a last scroll or resize can arrive while it is being removed. */
    const draw = () => {
      if (!track.current) return;
      const box = track.current.getBoundingClientRect();
      if (box.top > window.innerHeight) return;
      const length = box.height - Math.max(view.height, window.innerHeight);
      const progress = reduced ? 1 : clamp((view.hold - box.top) / Math.max(1, length) / 0.92);
      const eased = progress * progress * (3 - 2 * progress) * 0.35 + progress * 0.65;
      const zoom = view.zoom ** (1 - eased);
      const share = (zoom - 1) / (view.zoom - 1);
      const x = view.x + (view.width / 2 - view.x) * share;
      const y = view.y + (view.height / 2 - view.y) * share;
      camera.current.setAttribute("transform", `translate(${x} ${y}) rotate(${TILT * (1 - eased)}) scale(${zoom}) translate(${-view.x} ${-view.y})`);

      /* The letters rise one after the other from the bottom edge. */
      [...name.current.children].forEach((letter, index) => {
        const time = easeOut(clamp((progress - 0.55 - index * 0.018) / 0.25));
        letter.setAttribute("transform", `translate(0 ${(1 - time) * nameBox.height * 1.3})`);
      });

      const shown = clamp((progress - 0.8) / 0.2);
      content.current.style.opacity = shown;
      content.current.style.pointerEvents = shown > 0.5 ? "" : "none";
    };

    const measure = () => {
      if (!stage.current) return;
      const width = area.clientWidth;
      const height = area.clientHeight;
      const origin = area.getBoundingClientRect();
      for (const slot of slots) {
        const box = boxes[slot.dataset.logo];
        const { left, top } = slot.getBoundingClientRect();
        const scale = slot.offsetWidth / box.width;
        const x = left - origin.left - box.left * scale;
        const y = top - origin.top - box.top * scale;
        stage.current.querySelector(`[data-part="${slot.dataset.logo}"]`).setAttribute("transform", `translate(${x} ${y}) scale(${scale})`);
        if (slot.dataset.logo === "symbol") {
          view = {
            width, height,
            x: x + HEART.x * scale,
            y: y + HEART.y * scale,
            zoom: (Math.hypot(width, height) / 2 / (HEART.radius * scale)) * 1.06,
            /* Taller than the screen on phones: it is then held by its bottom edge, where the page ends. */
            hold: Math.min(0, window.innerHeight - height),
          };
        }
      }
      area.style.top = `${view.hold}px`;
      draw();
    };

    /* Reached with the keyboard before the end of the zoom: go to the end, where the links show. */
    const onFocus = () => {
      if (content.current.style.opacity < 1 && content.current.querySelector(":focus-visible")) {
        window.scrollBy({ top: track.current.getBoundingClientRect().bottom - window.innerHeight, behavior: "instant" });
      }
    };

    const resize = new ResizeObserver(measure);
    [area, ...slots].forEach((element) => resize.observe(element));
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", draw, { passive: true });
    area.addEventListener("focusin", onFocus);
    measure();
    return () => {
      resize.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", draw);
      area.removeEventListener("focusin", onFocus);
    };
  }, [reduced]);

  return (
    <div ref={track}>
      <div ref={stage} className={cn("isolate overflow-hidden bg-navy", reduced ? "relative" : "sticky top-0 min-h-svh")}>
        <svg role="img" aria-label="SenDev Vision" className="absolute inset-0 -z-10 size-full">
          <defs>
            <linearGradient id="name-fade" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={nameBox.top} y2={nameBox.top + nameBox.height * 0.85}>
              <stop stopColor="#fff" stopOpacity="0.3" />
              <stop offset="1" stopColor="#fff" stopOpacity="0.03" />
            </linearGradient>
          </defs>
          <g ref={name} data-part="name" fill="url(#name-fade)">
            {nameLetters.map((d, index) => <path key={index} d={d} />)}
          </g>
          <g ref={camera} fill="#fff">
            <g data-part="symbol">
              <path d={upper} />
              <path d={lower} />
              <path d={vee} fill="var(--vee, var(--color-emerald))" />
            </g>
          </g>
        </svg>
        <div ref={content} className={reduced ? undefined : "flex min-h-svh flex-col"}>{children}</div>
      </div>
      {/* The distance scrolled during the zoom. */}
      {!reduced && <div className="h-[90svh]" />}
    </div>
  );
}
