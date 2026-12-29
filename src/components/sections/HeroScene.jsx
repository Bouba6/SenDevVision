import { useEffect, useRef, useState } from "react";
import { animate, cubicBezier } from "framer-motion";
import { useMedia, useReducedMotion } from "@/lib/hooks";
import { between, logo, outline, shapes } from "@/lib/heroShapes";
import { useLanguage } from "@/lib/language";
import { cn } from "@/lib/utils";

const HEADER = 72;
const names = ["hero-top", "hero-vee", "hero-base"];
const view = "-16 -5.5 132 111";
const morph = cubicBezier(0.62, 0, 0.16, 1);

/* The opening is played once per visit: coming back to the home page starts on the first shape. */
let played = false;

const Bar = ({ x, y, width, height = 3, ...props }) => <rect className="hero-draw" x={x} y={y} width={width} height={height} rx={height / 2} {...props} />;

function Site({ t }) {
  return (
    <>
      <g className="hero-pale">
        {[-2, 2.5, 7].map((x) => <circle key={x} cx={x} cy="13.5" r="1.3" opacity="0.55" />)}
        <Bar x={27} y={10.5} width={46} height={6} opacity="0.2" />
        <text x="0" y="43" fontSize="9.4" fontWeight="600" letterSpacing="-0.3">{t("Votre idée,", "Your idea,")}</text>
        <text x="0" y="54" fontSize="9.4" fontWeight="600" letterSpacing="-0.3">{t("en ligne.", "online.")}</text>
        <Bar x={0} y={61} width={44} height={2.2} opacity="0.4" />
        <Bar x={0} y={66} width={34} height={2.2} opacity="0.4" />
      </g>
      <path className="hero-accent" d="M0 75H22A4.5 4.5 0 0 1 22 84H0Z" />
      <Bar x={5} y={78.4} width={13} height={2.2} className="hero-draw hero-on-accent" />
    </>
  );
}

function Mobile({ t }) {
  return (
    <>
      <g className="hero-pale">
        <rect x="42" y="2" width="16" height="4" rx="2" opacity="0.25" />
        <text x="34" y="25" fontSize="6.6" fontWeight="600">{t("Bonjour", "Hello")}</text>
        <Bar x={34} y={30} width={27} height={2} opacity="0.45" />
        <Bar x={34} y={35} width={19} height={2} opacity="0.45" />
        {[74, 84].map((y) => (
          <g key={y}>
            <circle cx="32.6" cy={y + 3} r="3.2" opacity="0.28" />
            <Bar x={39} y={y} width={22} height={2} opacity="0.7" />
            <Bar x={39} y={y + 4} width={14} height={2} opacity="0.35" />
          </g>
        ))}
        <rect x="42" y="96.5" width="16" height="1.8" rx="0.9" opacity="0.55" />
      </g>
      <path className="hero-stroke-on-accent hero-trace" pathLength="1" d="M34 63L43 57L51 60L66 51.5" />
      <circle className="hero-on-accent" cx="66" cy="51.5" r="1.8" />
    </>
  );
}

function Dashboard({ t }) {
  return (
    <g className="hero-pale">
      <text x="2" y="20" fontSize="7" fontWeight="600">{t("Votre activité", "Your business")}</text>
      <Bar x={2} y={25} width={26} height={2.2} opacity="0.4" />
      {[44, 64].map((y) => <rect key={y} x="2" y={y} width="96" height="0.5" opacity="0.2" />)}
      <rect x="2" y="84" width="96" height="0.8" opacity="0.5" />
      <path className="hero-grow" opacity="0.32" d="M6 66H15A9 9 0 0 1 24 75V84H6Z" />
      <path className="hero-grow" opacity="0.32" d="M52 41H61A9 9 0 0 1 70 50V84H52Z" />
      <path className="hero-trace hero-stroke-pale" pathLength="1" d="M15 58L38 44L61 33L84 16" />
      {[[15, 58], [38, 44], [61, 33], [84, 16]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.9" />)}
    </g>
  );
}

const small = [[52, 10, 5], [88, 26, 7], [6, 72, 7], [48, 94, 5]];

function Network({ t }) {
  return (
    <>
      <g className="hero-ink">{small.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>
      <text className="hero-on-accent" x="50" y="54.2" fontSize="6.6" fontWeight="600" textAnchor="middle">{t("Modèle", "Model")}</text>
      <g className="hero-pale" fontSize="5" fontWeight="600" textAnchor="middle">
        <text x="12" y="27.7">{t("Données", "Data")}</text>
        <text x="91" y="78.7">{t("Prévision", "Forecast")}</text>
      </g>
    </>
  );
}

const details = { site: Site, mobile: Mobile, tableau: Dashboard, ia: Network };
const links = [[12, 26], [91, 77], ...small];

/* The logo comes together, then its three pieces become what the headline names. On a computer the scene leans toward
   the mouse and straightens with the scroll. Shapes: src/lib/heroShapes.js. Styles: .hero-scene in index.css. */
export function HeroScene({ phrase }) {
  const { t } = useLanguage();
  const reduced = useReducedMotion();
  const wide = useMedia("(width >= 64rem)");
  const moving = wide && !reduced;
  const scene = useRef(null);
  const [opening] = useState(!played);
  const [open, setOpen] = useState(played);
  const { id, pieces } = open ? shapes[phrase] : { id: "logo", pieces: logo };
  const [first] = useState(pieces);
  const drawn = useRef(first);

  useEffect(() => {
    const from = drawn.current;
    if (from === pieces) return;
    const faces = names.map((name) => scene.current.querySelectorAll(`.${name} path`));
    const controls = animate(0, 1, {
      duration: reduced ? 0 : 1.05,
      ease: "linear",
      onUpdate: (time) => {
        /* The pieces leave one after the other. */
        drawn.current = time === 1 ? pieces : pieces.map((to, i) => between(from[i], to, morph(Math.min(1, Math.max(0, (time - i * 0.08) / 0.84)))));
        drawn.current.forEach((corners, i) => faces[i].forEach((path) => path.setAttribute("d", outline(corners))));
      },
    });
    return () => controls.stop();
  }, [pieces, reduced]);

  const lean = (x, y) => {
    scene.current.style.setProperty("--lean-x", x.toFixed(3));
    scene.current.style.setProperty("--lean-y", y.toFixed(3));
  };
  const follow = (event) => {
    if (!moving || event.pointerType !== "mouse") return;
    const area = event.currentTarget.getBoundingClientRect();
    lean((event.clientX - area.left) / area.width - 0.5, (event.clientY - area.top) / area.height - 0.5);
  };

  useEffect(() => {
    const element = scene.current;
    if (!moving) return;
    const section = element.closest("section");
    let frame = 0;
    let last;
    const update = () => {
      frame = 0;
      const { top, height } = section.getBoundingClientRect();
      const settled = Math.min(1, Math.max(0, (HEADER - top) / (height * 0.6))).toFixed(3);
      if (settled !== last) element.style.setProperty("--settled", (last = settled));
    };
    const request = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", request, { passive: true });
    return () => {
      window.removeEventListener("scroll", request);
      cancelAnimationFrame(frame);
      element.style.removeProperty("--settled");
    };
  }, [moving]);

  return (
    <div
      ref={scene}
      className={cn("hero-scene", opening && "hero-opening")}
      data-shape={id}
      role="img"
      aria-label={t(
        "Les trois pièces de notre logo deviennent un site web, une application mobile, un tableau de bord et un modèle d'IA",
        "The three pieces of our logo become a website, a mobile app, a dashboard and an AI model"
      )}
      onPointerMove={follow}
      onPointerLeave={() => lean(0, 0)}
      onAnimationEnd={(event) => {
        if (event.animationName !== "hero-vee-in") return;
        played = true;
        setOpen(true);
      }}
    >
      <div className="hero-space" aria-hidden="true">
        <svg viewBox={view} className="hero-links" data-on={id === "ia" || undefined}>
          {links.map(([x, y]) => <path key={x} pathLength="1" d={`M50 52L${x} ${y}`} />)}
        </svg>
        {names.map((name, i) => (
          <svg key={name} viewBox={view} className={cn("hero-piece", name)}>
            <path className="hero-edge" d={outline(first[i])} />
            <path className="hero-face" d={outline(first[i])} />
          </svg>
        ))}
        {Object.entries(details).map(([shape, Detail]) => (
          <svg key={shape} viewBox={view} className="hero-detail" data-on={id === shape || undefined}><Detail t={t} /></svg>
        ))}
      </div>
    </div>
  );
}
