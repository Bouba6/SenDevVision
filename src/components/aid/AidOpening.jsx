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
import { ease, HEADER, useRunway } from "@/components/theme/useRunway";
import { useMedia } from "@/lib/hooks";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

/* On a phone held sideways, the words stand on the left and the ram on the right (`low:`, see index.css and stage.js). */
const stage = "h-[calc(100svh-72px)] min-h-[32rem] low:min-h-0";

const LATE = 2500; // slow connection: the picture and the words are shown while the film loads
const WAIT = 60000; // beyond that the picture stays

/* Data saving, or a device without 3D graphics: the picture is enough. */
const canPlay = () => {
  if (navigator.connection?.saveData) return false;
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
};

function Greeting({ shown, still, waiting, onCelebrate, onEnter }) {
  const touch = useMedia("(hover: none)");
  const part = (delay) => ({ className: cn("transition-[opacity,translate,filter] duration-[1400ms] ease-out", !shown && "translate-y-4 opacity-0 blur-[6px]"), style: { transitionDelay: shown ? `${delay}ms` : "0ms" } });
  return (
    <div data-words className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center px-6 pb-[clamp(1rem,3.2svh,2rem)] low:inset-y-0 low:right-1/2 low:justify-center low:pb-0 text-center text-[#f3ead8]">
      <div {...part(0)}>
        <h2 lang="ar-Latn" className="font-[Cormorant_Variable] text-[clamp(2.6rem,min(6.4vw,11svh),6rem)] font-normal leading-none tracking-[0.12em] uppercase [margin-right:-0.12em]">Eid Mubarak</h2>
      </div>
      <div {...part(350)}>
        <p lang="en" className="mt-[clamp(0.6rem,1.8svh,1.1rem)] max-w-[34rem] text-[clamp(0.95rem,1.25vw,1.125rem)] text-balance text-[#c9cfc4]">
          May this blessed occasion bring peace, happiness and prosperity.
        </p>
      </div>
      <div {...part(1100)}>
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
  const [late, setLate] = useState(false);
  const [greeted, setGreeted] = useState(false);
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
    const small = matchMedia("(max-width: 767px), (pointer: coarse)").matches;
    const files = small ? { shape: smallShape, color: smallColor, normal: smallNormal } : { shape, color, normal };
    /* The three files start with the code instead of after it. */
    preload(files.shape, { as: "fetch", crossOrigin: "anonymous" });
    preload(files.color, { as: "image", crossOrigin: "anonymous" });
    preload(files.normal, { as: "image", crossOrigin: "anonymous" });
    let slow = false;
    const picture = setTimeout(() => {
      slow = true;
      setLate(true);
      setGreeted(true);
    }, LATE);
    const giveUp = () => {
      if (stop.signal.aborted) return;
      stop.abort();
      fail.current();
    };
    const patience = setTimeout(giveUp, WAIT);
    element.addEventListener("webglcontextlost", giveUp);
    import("./stage")
      .then(({ createStage }) => createStage(element, { files, small, signal: stop.signal, onGreeting: () => setGreeted(true) }))
      .then((made) => {
        clearTimeout(patience);
        clearTimeout(picture);
        if (stop.signal.aborted) return made.dispose();
        film.current = made;
        if (slow) made.skip(); // the picture is the last image of the film: the ram simply comes to life
        made.play(!away.current);
        setReady(true);
      })
      .catch(giveUp);
    return () => {
      clearTimeout(patience);
      clearTimeout(picture);
      element.removeEventListener("webglcontextlost", giveUp);
      stop.abort();
      film.current?.dispose();
      film.current = null;
    };
  }, []);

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
    opening.current.style.cursor = near && greeted ? "pointer" : "";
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
            <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 bg-[#040c09] transition-opacity duration-1000", ready && "opacity-0")}>
              <div className={cn("transition-opacity duration-1000", !late && "opacity-0")}>
                <Poster />
              </div>
            </div>
          </div>
          <Skip onClick={() => enter(0.9)} />
          <Greeting shown={greeted} waiting={!ready} onCelebrate={() => film.current?.celebrate()} onEnter={() => enter()} />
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

/* "The Eid Arrival": opening of the home page. `children` is the first screen of the site. */
export default function AidOpening({ children }) {
  const { animated } = useTheme();
  const [playable, setPlayable] = useState(canPlay);
  return animated && playable ? <MovingOpening onFail={() => setPlayable(false)}>{children}</MovingOpening> : <StillOpening>{children}</StillOpening>;
}
