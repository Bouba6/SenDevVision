import { useEffect, useRef } from "react";
import { animate, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import symbol from "@/assets/brand/sdv-symbol-reversed.svg?raw";
import santaHat from "@/assets/brand/santa-hat.svg";
import partyHat from "@/assets/brand/party-hat.svg";
import { SantaHatLogo } from "@/components/effects/SantaHatLogo";
import { useTheme } from "@/lib/theme";
import { NewYearCity } from "./NewYearCity";

/* The original logo, untouched. A canvas only needs to be told its size. */
const logo = `data:image/svg+xml,${encodeURIComponent(symbol.replace("<svg ", '<svg width="1040" height="1040" '))}`;

/* The drooping end of the Santa hat, as fractions of the drawing: it swings on its own. */
const tail = [[0.655, 0.375], [0.79, 0.2], [0.995, 0.2], [0.995, 0.74], [0.742, 0.74], [0.742, 0.54], [0.705, 0.42]];

const Pine = ({ x, y, size, fill }) => (
  <path transform={`translate(${x} ${y}) scale(${size})`} d="M0 -100L22 -62H12L32 -32H18L40 0H5V12H-5V0H-40L-18 -32H-32L-12 -62H-22Z" fill={fill} />
);

function Landscape() {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="absolute inset-0 size-full">
      <defs>
        <linearGradient id="noel-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#071512" />
          <stop offset=".75" stopColor="#14493b" />
        </linearGradient>
        <linearGradient id="noel-snow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5f9484" />
          <stop offset=".45" stopColor="#2a5d4e" />
          <stop offset="1" stopColor="#071512" />
        </linearGradient>
      </defs>
      <path d="M0 0H1600V900H0Z" fill="url(#noel-sky)" />
      <path d="M0 610C220 530 420 590 640 570C900 545 1120 500 1600 600V900H0Z" fill="#103a2f" />
      {[[90, 600, 0.9], [190, 588, 1.25], [300, 590, 0.8], [1250, 566, 0.9], [1360, 580, 1.35], [1480, 594, 1]].map(([x, y, size]) => (
        <Pine key={x} x={x} y={y} size={size} fill="#0c2d25" />
      ))}
      <path d="M0 690C300 610 520 680 800 672C1100 662 1320 610 1600 690V900H0Z" fill="url(#noel-snow)" />
    </svg>
  );
}

/* What changes from one celebration to the other. Positions are fractions of the logo. */
const looks = {
  noel: {
    Backdrop: Landscape,
    alt: "Logo SenDevVision coiffé d'un bonnet de Noël",
    action: "Lancer le bonnet",
    far: "#0f3a2f",
    hat: { hat: santaHat, hatWidth: 0.98, hatX: 0.47, hatY: 0.075, hatRotate: -5, hatAnchor: [0.445, 0.93], hatTail: tail },
    ground: { groundLight: "rgb(214 234 227)", groundShade: "rgb(104 156 140)" },
  },
  "nouvel-an": {
    Backdrop: NewYearCity,
    alt: "Logo SenDevVision coiffé d'un chapeau de fête doré",
    action: "Lancer le chapeau",
    far: "#2c2244",
    hat: { hat: partyHat, hatWidth: 0.56, hatX: 0.42, hatY: 0.055, hatRotate: -9, hatAnchor: [0.5, 0.95], snow: 0 },
    ground: { groundLight: "rgb(226 214 240)", groundShade: "rgb(140 120 170)" },
  },
};

const LOGO_SIZE = 0.32;
const LOGO_BASE = 0.8;
const HEADER = 72;

/* 0 before `from`, 1 after `to`, eased in between. */
const ease = (value, from, to) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/* Where the logo's emerald triangle stands on screen. Same placement as SantaHatLogo; the drawing is 104 units wide. */
function triangleIn(width, height) {
  const side = Math.min(height * LOGO_SIZE, width * 0.56);
  const unit = side / 104;
  const left = Math.round(width / 2 - side / 2);
  const top = Math.round(height * LOGO_BASE - side);
  const at = (x, y) => [left + (x + 2) * unit, top + (y + 2) * unit];
  return { points: [at(54, 0), at(100, 0), at(77, 46)], center: at(77, 46 / 3), size: 46 * unit };
}

function Scene({ onEnter, still }) {
  const { greeting, theme } = useTheme();
  const { Backdrop, alt, action, hat, ground } = looks[theme.id];
  const api = useRef(null);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  /* Shows once that the hat is alive, then leaves it to the visitor. */
  const wake = () => {
    timers.current = [setTimeout(() => api.current?.tip(), 2300), setTimeout(() => api.current?.toss(), 4300)];
  };

  return (
    <>
      <div data-zoom className="absolute inset-0 origin-top-left will-change-transform">
        <Backdrop still={still} />
        <SantaHatLogo
          className="!absolute inset-0"
          src={logo}
          alt={alt}
          actionLabel={action}
          logoSize={LOGO_SIZE}
          logoBase={LOGO_BASE}
          {...hat}
          {...ground}
          glint={false}
          still={still}
          apiRef={api}
          onLand={wake}
        />
      </div>
      <div
        data-words
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between px-5 pb-[clamp(1.25rem,4svh,2.5rem)] pt-[clamp(1.25rem,5svh,3.5rem)] text-center"
      >
        <div>
          <p className="text-display font-semibold">{greeting}</p>
          <p className="mt-3 text-lead text-slate">De la part de l'équipe SenDevVision</p>
        </div>
        {/* Invites to scroll. A click plays the entrance too. */}
        <button
          type="button"
          onClick={onEnter}
          aria-label="Entrer dans le site"
          className="pointer-events-auto grid size-14 place-items-center rounded-full border-2 border-white/70 transition-colors duration-200 hover:border-white"
        >
          <span aria-hidden="true" className="scroll-dot size-2 rounded-full bg-white" />
        </button>
      </div>
    </>
  );
}

const stage = "h-[calc(100svh-72px)] min-h-[32rem]";

/* Without motion: the opening, then the page below it. */
function StillOpening({ children }) {
  const section = useRef(null);
  return (
    <>
      <section ref={section} className={`relative isolate overflow-hidden ${stage}`}>
        <Scene still onEnter={() => window.scrollTo(0, section.current.offsetTop + section.current.offsetHeight - HEADER)} />
      </section>
      {children}
    </>
  );
}

/*
 * Scrolling goes through the logo. The opening and the page are pinned on top of
 * each other; the page is cut to the emerald triangle, which grows with the zoom
 * until it fills the screen. Then the page scrolls as usual.
 */
function MovingOpening({ far, children }) {
  const opening = useRef(null);
  const page = useRef(null);
  const runway = useRef(null);
  const glide = useRef(null);
  const { scrollY } = useScroll();
  const smooth = useSpring(scrollY, { stiffness: 170, damping: 30, mass: 0.35 });

  const render = (scroll) => {
    const [section, inside] = [opening.current, page.current];
    if (!section || !inside) return;
    const progress = Math.min(1, Math.max(0, scroll / runway.current.offsetHeight));
    const done = progress >= 0.86;
    section.style.display = done ? "none" : "";
    const content = inside.lastElementChild;
    const [paper, tint] = inside.children;
    paper.style.opacity = 1 - ease(progress, 0.88, 1);
    tint.style.opacity = 1 - ease(progress, 0.3, 0.66);
    inside.style.opacity = ease(progress, 0.04, 0.2);
    inside.style.pointerEvents = progress > 0.6 ? "" : "none";

    const width = inside.clientWidth;
    const height = Math.max(window.innerHeight - HEADER, 512);
    const depth = ease(progress, 0.3, 0.98);
    content.style.transformOrigin = `50% ${height / 2}px`;
    content.style.transform = depth < 1 ? `scale(${0.8 + 0.2 * depth})` : "";
    if (done) {
      inside.style.clipPath = "";
      return;
    }

    const { points, center, size } = triangleIn(width, height);
    const travel = ease(progress, 0, 0.84);
    /* Exponential, so that the approach feels steady from start to end. */
    const zoom = ((1.65 * width + 0.85 * height) / size) ** travel;
    const slide = ease(progress, 0, 0.5);
    const [x, y] = [center[0] + (width / 2 - center[0]) * slide, center[1] + (height / 2 - center[1]) * slide];
    const scene = section.querySelector("[data-zoom]");
    /* Gone before the enlarged drawing gets blurry: only the triangle is left. */
    scene.style.opacity = 1 - ease(progress, 0.22, 0.44);
    scene.style.transform = `translate(${x - center[0] * zoom}px, ${y - center[1] * zoom}px) scale(${zoom})`;
    inside.style.clipPath = `polygon(${points.map(([px, py]) => `${x + (px - center[0]) * zoom}px ${y + (py - center[1]) * zoom}px`).join(", ")})`;
    const words = section.querySelector("[data-words]");
    const gone = ease(progress, 0, 0.16);
    words.style.opacity = 1 - gone;
    words.style.transform = `scale(${1 + gone * 0.12})`;
    words.style.visibility = gone === 1 ? "hidden" : "";
  };

  useMotionValueEvent(smooth, "change", render);
  useEffect(() => {
    const update = () => render(smooth.get());
    const stop = () => glide.current?.stop();
    update();
    window.addEventListener("resize", update);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    return () => {
      stop();
      window.removeEventListener("resize", update);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
    };
  }, [smooth]);

  const enter = () => {
    glide.current?.stop();
    glide.current = animate(window.scrollY, runway.current.offsetHeight, {
      duration: 2.4,
      ease: [0.45, 0, 0.25, 1],
      onUpdate: (value) => window.scrollTo(0, value),
    });
  };

  return (
    <div className="relative max-lg:border-t-0!">
      {/* No height of its own, so that the page starts at the same place. */}
      <div className="sticky top-[72px] h-0">
        <section ref={opening} className={`relative isolate overflow-hidden ${stage}`} style={{ background: far }}><Scene onEnter={enter} /></section>
      </div>
      <div
        ref={page}
        className="sticky top-[72px] opacity-0"
        onFocusCapture={() => window.scrollY < runway.current.offsetHeight && window.scrollTo(0, runway.current.offsetHeight)}
      >
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-paper" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 bg-[#10b981]" />
        <div>{children}</div>
      </div>
      <div ref={runway} aria-hidden="true" className="h-[130svh]" />
    </div>
  );
}

/* Opening of the home page for Christmas and New Year. `children` is the first screen of the site. */
export default function FestiveOpening({ children }) {
  const { animated, theme } = useTheme();
  return animated ? <MovingOpening key={theme.id} far={looks[theme.id].far}>{children}</MovingOpening> : <StillOpening key={theme.id}>{children}</StillOpening>;
}
