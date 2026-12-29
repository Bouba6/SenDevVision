import { useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/hooks";
import { useLanguage } from "@/lib/language";
import { Products, Wireframes } from "./heroScenes";

/* Order of the tour and of the keyboard slider. `at`: the center of the S over the drawing, which is 800 x 760. */
const scenes = [
  { at: [260, 268], fr: ["Site", "web"], en: ["Website"] },
  { at: [560, 240], fr: ["App", "mobile"], en: ["Mobile", "app"] },
  { at: [560, 520], fr: ["Modèle", "d'IA"], en: ["AI", "model"] },
  { at: [260, 520], fr: ["Logiciel", "métier"], en: ["Business", "tool"] },
];
const LAST = scenes.length - 1;
const under = (u, v) => (v < 0.5 ? (u < 0.5 ? 0 : 1) : u < 0.5 ? 3 : 2);

const SLIDE = 1000;
const STAY = 550;
const MOVE = 760;

const clamp = (value) => Math.min(1, Math.max(0, value));
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const land = (t) => 1 - (1 - clamp(t)) ** 4;

/* The two rounded pieces of the logo, as one path: `size` pixels wide, each at its own place. */
function pieces(size, [ax, ay], [bx, by]) {
  const k = size / 100;
  const at = (x, y, px, py) => `${(x + px * k).toFixed(2)} ${(y + py * k).toFixed(2)}`;
  const arc = `A${23 * k} ${23 * k} 0 0 1 `;
  return `M${at(ax, ay, 23, 0)}L${at(ax, ay, 45.056, 0)}L${at(ax, ay, 68.056, 46)}L${at(ax, ay, 23, 46)}${arc}${at(ax, ay, 23, 0)}Z`
    + `M${at(bx, by, 23, 54)}L${at(bx, by, 77, 54)}${arc}${at(bx, by, 77, 100)}L${at(bx, by, 0, 100)}Z`;
}

/* The tour is played once per visit. */
let toured = false;

/*
 * Wireframes with the logo as a window over them: inside, the same things are finished products.
 * Wireframes and products are two layers of the same size, in the same place. The products are seen through a window cut to
 * the pieces of the S: the window moves, and the layer inside moves back by as much. Only positions change, so nothing is
 * drawn again on the way, and nothing runs while the S stands still. Drawings: heroScenes.jsx. Styles: .hero-area in index.css.
 */
export function HeroWindow() {
  const { language, t } = useLanguage();
  const reduced = useReducedMotion();
  const area = useRef(null);
  const hole = useRef(null);
  const colour = useRef(null);
  const frame = useRef(null);
  const vee = useRef(null);
  const go = useRef(null);
  const [scene, setScene] = useState(toured ? LAST : 0);

  /* Before the first paint, so that the area never shows a full layer of products. */
  useLayoutEffect(() => {
    const element = area.current;
    const still = reduced || toured;
    const now = { u: 0, v: 0, tu: 0, tv: 0 }; // from 0 to 1, across the room left in the area; tu and tv: where it goes
    let stops = [];
    let stop = still ? LAST : 0; // where the S rests, until the visitor moves it
    let phase = still ? "free" : "waiting"; // waiting, touring, free
    let begun = still ? -Infinity : null;
    let request = 0;
    let before = 0;
    let shown;
    let cut;
    let [width, height, size] = [0, 0, 0];

    const draw = (time) => {
      const x = now.u * (width - size);
      const y = now.v * (height - size);
      const slid = begun === null ? 0 : time - begun;
      const [top, base, fall] = [land(slid / 760), land((slid - 90) / 760), land((slid - 260) / 740)].map((done) => 1 - done);
      const [ax, bx, cy] = [-top * size * 0.5, base * size * 0.5, -fall * size * 0.5];
      const inside = pieces(size, [ax, 0], [bx, 0]);
      const place = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      if (inside !== cut) {
        hole.current.style.clipPath = `path("${inside}")`;
        frame.current.firstChild.setAttribute("d", inside);
        vee.current.style.width = `${size}px`;
        colour.current.style.width = `${width}px`;
        colour.current.style.height = `${height}px`;
        cut = inside;
      }
      hole.current.style.transform = frame.current.style.transform = place;
      hole.current.style.visibility = "visible";
      colour.current.style.transform = `translate3d(${(-x).toFixed(2)}px, ${(-y).toFixed(2)}px, 0)`;
      vee.current.style.transform = `translate3d(${x.toFixed(2)}px, ${(y + cy).toFixed(2)}px, 0)`;
      vee.current.style.visibility = "visible";
      hole.current.style.opacity = frame.current.style.opacity = clamp(slid / 260);
      vee.current.style.opacity = clamp((slid - 260) / 260);
      const current = under(now.u, now.v);
      if (current !== shown) setScene((shown = current));
      return slid < SLIDE;
    };

    const tick = (time) => {
      request = 0;
      const step = Math.min(50, time - (before || time));
      before = time;
      if (begun === null) begun = time;
      let busy = false;
      if (phase === "touring") {
        const since = time - begun - SLIDE;
        const leg = Math.min(LAST - 1, Math.max(0, Math.floor(since / (STAY + MOVE))));
        const done = ease(clamp((since - leg * (STAY + MOVE) - STAY) / MOVE));
        const [from, to] = [stops[leg], stops[leg + 1]];
        now.u = now.tu = from[0] + (to[0] - from[0]) * done;
        now.v = now.tv = from[1] + (to[1] - from[1]) * done;
        busy = leg < LAST - 1 || done < 1;
        if (!busy) {
          phase = "free";
          stop = LAST;
          toured = true;
        }
      } else {
        const pull = reduced ? 1 : 1 - Math.exp(-step / 95);
        now.u += (now.tu - now.u) * pull;
        now.v += (now.tv - now.v) * pull;
        if (Math.hypot(now.tu - now.u, now.tv - now.v) < 0.0008) [now.u, now.v] = [now.tu, now.tv];
        else busy = true;
      }
      if (draw(time) || busy) run();
      else before = 0;
    };
    const run = () => {
      request ||= requestAnimationFrame(tick);
    };

    const aim = (tu, tv) => {
      if (phase === "waiting") return;
      phase = "free";
      stop = null;
      toured = true;
      now.tu = clamp(tu);
      now.tv = clamp(tv);
      run();
    };
    go.current = (index) => {
      phase = "free";
      aim(...stops[index]);
      stop = index;
    };

    const follow = (event) => {
      if (event.type === "pointermove" && !event.movementX && !event.movementY) return;
      const box = element.getBoundingClientRect();
      const x = ((event.clientX - box.left) / box.width) * width;
      const y = ((event.clientY - box.top) / box.height) * height;
      aim((x - size / 2) / (width - size), (y - size / 2) / (height - size));
    };
    element.addEventListener("pointermove", follow);
    element.addEventListener("pointerdown", follow);

    const measure = () => {
      [width, height] = [element.clientWidth, element.clientHeight];
      const scale = Math.min(width / 800, height / 760);
      size = 480 * scale;
      stops = scenes.map(({ at: [x, y] }) => [
        clamp(((x - 400) * scale + (width - size) / 2) / (width - size)),
        clamp(((y - 380) * scale + (height - size) / 2) / (height - size)),
      ]);
      if (stop !== null) [now.u, now.v] = [now.tu, now.tv] = stops[stop];
      draw(performance.now());
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(element);

    /* The tour waits for the area to be on screen, and for the end of a festive opening. */
    let visible = false;
    const start = () => {
      if (phase !== "waiting" || !visible || document.documentElement.hasAttribute("data-opening")) return;
      phase = "touring";
      run();
    };
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    }, { threshold: 0.35 });
    const opened = new MutationObserver(start);
    if (phase === "waiting") {
      seen.observe(element);
      opened.observe(document.documentElement, { attributeFilter: ["data-opening"] });
    }

    return () => {
      cancelAnimationFrame(request);
      element.removeEventListener("pointermove", follow);
      element.removeEventListener("pointerdown", follow);
      resize.disconnect();
      seen.disconnect();
      opened.disconnect();
    };
  }, [reduced]);

  const name = scenes[scene][language];
  return (
    <div ref={area} className="hero-area">
      <input
        type="range"
        min="0"
        max={LAST}
        step="1"
        value={scene}
        onChange={(event) => go.current(Number(event.target.value))}
        aria-label={t("Voir une maquette terminée", "See a wireframe finished")}
        aria-valuetext={name.join(" ")}
        className="sr-only"
      />
      <svg viewBox="0 0 800 760" aria-hidden="true" className="hero-layer"><Wireframes language={language} /></svg>
      <svg ref={frame} aria-hidden="true" className="hero-frame"><path /></svg>
      <div ref={hole} aria-hidden="true" className="hero-hole">
        <div ref={colour} className="hero-colour art">
          <svg viewBox="0 0 800 760" className="hero-layer"><Products language={language} /></svg>
        </div>
      </div>
      <svg ref={vee} viewBox="0 0 100 100" aria-hidden="true" className="hero-vee">
        <path d="M54 0H100L77 46Z" />
        {name.map((word, i) => <text key={word} x="77" y={(name.length > 1 ? 9.2 : 11) + i * 6.9}>{word}</text>)}
      </svg>
    </div>
  );
}
