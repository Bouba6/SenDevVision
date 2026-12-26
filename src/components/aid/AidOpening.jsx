import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import "@fontsource-variable/cormorant/wght.css";
import poster from "@/assets/aid/poster.webp";
import posterTall from "@/assets/aid/poster-tall.webp";
import color from "@/assets/aid/ram-color.webp";
import normal from "@/assets/aid/ram-normal.webp";
import shape from "@/assets/aid/ram.bin?url";
import smallColor from "@/assets/aid/ram-small-color.webp";
import smallNormal from "@/assets/aid/ram-small-normal.webp";
import smallShape from "@/assets/aid/ram-small.bin?url";
import backdrop from "@/assets/aid/set.webp?inline";
import backdropTall from "@/assets/aid/set-tall.webp?inline";
import { ease, HEADER, useRunway } from "@/components/theme/useRunway";
import { useMedia } from "@/lib/hooks";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

/* On a phone held sideways, the words stand on the left and the ram on the right (`low:`, see index.css and stage.js). */
const stage = "h-[calc(100svh-72px)] min-h-[32rem] low:min-h-0";

const WAIT = 60000; // beyond that a picture of the ram replaces the film

/* The page first: resolves once it is loaded and has nothing left to do. */
const pageReady = async () => {
  if (document.readyState !== "complete") await new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));
  await new Promise((resolve) => (window.requestIdleCallback ? requestIdleCallback(resolve, { timeout: 1500 }) : setTimeout(resolve, 200)));
};

/* Data saving, slow connection, small device, or no 3D graphics: the picture is enough, the site stays quick. */
const canPlay = () => {
  const { connection, deviceMemory = 8, hardwareConcurrency = 8 } = navigator;
  if (connection?.saveData || /2g|3g/.test(connection?.effectiveType) || deviceMemory <= 4 || hardwareConcurrency <= 2) return false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    /* Without a graphics chip, the processor draws everything and the page freezes. */
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const drawnBy = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|basic render|software/i.test(drawnBy);
  } catch {
    return false;
  }
};

const isSmall = () => matchMedia("(max-width: 767px), (pointer: coarse)").matches;
const ramFiles = (small) => (small ? { shape: smallShape, color: smallColor, normal: smallNormal } : { shape, color, normal });

function Greeting({ shown, still, waiting, onCelebrate, onEnter }) {
  const touch = useMedia("(hover: none)");
  const part = (delay) => ({ className: cn("transition-[opacity,translate] duration-700 ease-out", !shown && "translate-y-3 opacity-0"), style: { transitionDelay: shown ? `${delay}ms` : "0ms" } });
  return (
    <div data-words className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center px-6 pb-[clamp(1rem,3.2svh,2rem)] low:inset-y-0 low:right-1/2 low:justify-center low:pb-0 text-center text-[#f3ead8]">
      <div {...part(0)}>
        <h2 lang="ar-Latn" className="font-[Cormorant_Variable] text-[clamp(2.6rem,min(6.4vw,11svh),6rem)] font-normal leading-none tracking-[0.12em] uppercase [margin-right:-0.12em]">Eid Mubarak</h2>
      </div>
      <div {...part(150)}>
        <p lang="en" className="mt-[clamp(0.6rem,1.8svh,1.1rem)] max-w-[34rem] text-[clamp(0.95rem,1.25vw,1.125rem)] text-balance text-[#c9cfc4]">
          May this blessed occasion bring peace, happiness and prosperity.
        </p>
      </div>
      <div {...part(300)}>
        <div className={cn("mt-[clamp(0.8rem,2.6svh,1.75rem)] flex flex-col items-center gap-3", shown && "pointer-events-auto")}>
          {!still && (
            <button type="button" lang="en" onClick={onCelebrate} className={cn("min-h-11 px-3 text-sm text-[#d9b978] transition-[color,opacity,visibility] duration-200 hover:text-[#f1d9a4]", waiting && "invisible opacity-0")}>
              {touch ? "Tap to celebrate" : "Hover to say hello · Click to celebrate"}
            </button>
          )}
          <button
            type="button"
            onClick={onEnter}
            aria-label="Entrer dans le site"
            className="grid size-12 place-items-center rounded-full border border-[#d9b978]/70 transition-colors duration-200 hover:border-[#f1d9a4]"
          >
            <span aria-hidden="true" className="scroll-dot size-1.5 rounded-full bg-[#f1d9a4]" />
          </button>
        </div>
      </div>
    </div>
  );
}

const Skip = ({ onClick }) => (
  <button type="button" lang="en" onClick={onClick} className="absolute right-3 top-3 z-10 min-h-11 px-4 text-sm font-medium text-[#e6dcc6] underline-offset-4 hover:underline sm:right-6 sm:top-5">
    Skip
  </button>
);

/* The same scene as a picture: without motion, without 3D, or if the film cannot be loaded. */
const Poster = ({ className }) => (
  <picture>
    <source media="(max-aspect-ratio: 17/20)" srcSet={posterTall} />
    <img src={poster} fetchPriority="high" alt="Un bélier blanc devant un croissant de lune doré" className={cn("absolute inset-0 size-full object-cover low:left-[22%] low:object-[50%_28%] low:mask-l-from-70%", className)} />
  </picture>
);

function StillOpening({ children }) {
  const section = useRef(null);
  const enter = () => window.scrollTo(0, section.current.offsetTop + section.current.offsetHeight - HEADER);
  return (
    <>
      <section ref={section} aria-label="Eid Mubarak" className={cn("relative isolate overflow-hidden bg-[#040c09]", stage)}>
        <Poster />
        <Skip onClick={enter} />
        <Greeting shown still onEnter={enter} />
      </section>
      {children}
    </>
  );
}

/* The empty scene, the first image of the film: carried by the code itself (about 10 KB each) to be visible at once. */
const Backdrop = () => (
  <picture>
    <source media="(max-aspect-ratio: 17/20)" srcSet={backdropTall} />
    <img src={backdrop} fetchPriority="high" alt="" className="absolute inset-0 size-full object-cover low:left-[22%] low:mask-l-from-70%" />
  </picture>
);

/* The film. Scrolling moves towards the ram while the gold dust leaves and the page appears. */
function MovingOpening({ onFail, children }) {
  const opening = useRef(null);
  const page = useRef(null);
  const runway = useRef(null);
  const scene = useRef(null);
  const canvas = useRef(null);
  const film = useRef(null);
  const away = useRef(false);
  const [ready, setReady] = useState(false);
  const [shown, setShown] = useState(false);
  const [arrived, setArrived] = useState(false);

  /* Everything starts downloading with the first render, without delaying the page itself. */
  const [small] = useState(isSmall);
  const files = ramFiles(small);
  preload(files.shape, { as: "fetch", crossOrigin: "anonymous", fetchPriority: "low" });
  preload(files.color, { as: "fetch", crossOrigin: "anonymous", fetchPriority: "low" });
  preload(files.normal, { as: "fetch", crossOrigin: "anonymous", fetchPriority: "low" });

  const fail = useRef(onFail);
  fail.current = onFail;

  const enter = useRunway(runway, (scroll) => {
    const [section, inside] = [opening.current, page.current];
    if (!section || !inside) return;
    const progress = Math.min(1, Math.max(0, scroll / runway.current.offsetHeight));
    const done = progress >= 0.9;
    away.current = done;
    section.style.visibility = done ? "hidden" : "";
    document.documentElement.toggleAttribute("data-opening", !done);
    film.current?.play(!done);
    film.current?.leave(progress);
    const words = section.querySelector("[data-words]");
    const gone = ease(progress, 0.02, 0.3);
    words.style.opacity = 1 - gone;
    words.style.translate = `0 ${gone * -28}px`;
    words.style.visibility = gone === 1 ? "hidden" : "";
    scene.current.style.opacity = 1 - ease(progress, 0.45, 0.88);
    const arrived = ease(progress, 0.55, 0.96);
    inside.style.opacity = arrived;
    inside.style.translate = arrived < 1 ? `0 ${(1 - arrived) * 32}px` : "";
    inside.style.pointerEvents = arrived > 0.6 ? "" : "none";
  });

  useEffect(() => {
    const element = canvas.current;
    const stop = new AbortController();
    /* The words wait for their font, so that it does not change before the visitor's eyes; 2 seconds at most. */
    const show = () => !stop.signal.aborted && setShown(true);
    const words = setTimeout(show, 2000);
    document.fonts.load('1em "Cormorant Variable"', "Eid Mubarak").then(show, show);
    const giveUp = () => {
      if (stop.signal.aborted) return;
      stop.abort();
      fail.current();
    };
    const patience = setTimeout(giveUp, WAIT);
    element.addEventListener("webglcontextlost", giveUp);
    pageReady()
      .then(() => import("./stage"))
      .then(({ createStage }) => createStage(element, { files: ramFiles(small), small, signal: stop.signal, onArrival: () => setArrived(true) }))
      .then((made) => {
        clearTimeout(patience);
        if (stop.signal.aborted) return made.dispose();
        film.current = made;
        made.play(!away.current);
        setReady(true);
      })
      .catch(giveUp);
    return () => {
      clearTimeout(patience);
      clearTimeout(words);
      element.removeEventListener("webglcontextlost", giveUp);
      stop.abort();
      film.current?.dispose();
      film.current = null;
    };
  }, [small]);

  /* Where the ram stands, as a share of the scene. */
  const onRam = (event) => {
    const box = opening.current.getBoundingClientRect();
    const [x, y] = [(event.clientX - box.left) / box.width - 0.5, (event.clientY - box.top) / box.height - 0.38];
    return Math.abs(x) < Math.min(0.42, (0.3 * box.height) / box.width) && Math.abs(y) < 0.27;
  };
  const move = (event) => {
    if (event.pointerType !== "mouse") return;
    const box = opening.current.getBoundingClientRect();
    film.current?.point(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2);
    const near = onRam(event);
    film.current?.hello(near);
    opening.current.style.cursor = near && arrived ? "pointer" : "";
  };
  const leave = () => {
    film.current?.point(0, 0);
    film.current?.hello(false);
  };

  return (
    <div className="relative max-lg:border-t-0!">
      {/* No height of its own, so that the page starts at the same place. */}
      <div className="sticky top-[72px] h-0">
        <section
          ref={opening}
          aria-label="Eid Mubarak"
          onPointerMove={move}
          onPointerLeave={leave}
          onClick={(event) => !event.target.closest("button") && film.current?.celebrate()}
          className={cn("relative isolate overflow-hidden bg-[#040c09]", stage)}
        >
          <div ref={scene} className="absolute inset-0">
            <canvas ref={canvas} role="img" aria-label="Un bélier blanc s'avance devant un croissant de lune doré" className="absolute inset-0 size-full" />
            <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 bg-[#040c09] transition-opacity duration-700", ready && "opacity-0")}>
              <Backdrop />
            </div>
          </div>
          <Skip onClick={() => enter(0.9)} />
          <Greeting shown={shown} waiting={!arrived} onCelebrate={() => film.current?.celebrate()} onEnter={() => enter()} />
        </section>
      </div>
      <div
        ref={page}
        className="sticky top-[72px] opacity-0"
        onFocusCapture={() => window.scrollY < runway.current.offsetHeight && window.scrollTo(0, runway.current.offsetHeight)}
      >
        {children}
      </div>
      <div ref={runway} aria-hidden="true" className="h-[90svh]" />
    </div>
  );
}

/* "The Eid Arrival": opening of the home page for Korité and Tabaski. `children` is the first screen of the site. */
export default function AidOpening({ children }) {
  const { animated } = useTheme();
  const [playable, setPlayable] = useState(canPlay);
  return animated && playable ? <MovingOpening onFail={() => setPlayable(false)}>{children}</MovingOpening> : <StillOpening>{children}</StillOpening>;
}
