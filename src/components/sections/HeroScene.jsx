import { useEffect, useRef, useState } from "react";
import overview from "@/assets/projects/stock-overview.webp";
import creditPhone from "@/assets/projects/credit-phone.webp";
import { useMedia, useReducedMotion } from "@/lib/hooks";
import { useLanguage } from "@/lib/language";
import { cn } from "@/lib/utils";

const HEADER = 72;

/* The three pieces of the logo, as in sdv-symbol.svg. */
const pieces = [
  ["hero-piece hero-piece-top", "M23 0H45.056L68.056 46H23A23 23 0 0 1 23 0Z"],
  ["hero-piece hero-piece-vee", "M54 0H100L77 46Z"],
  ["hero-piece hero-piece-base", "M23 54H77A23 23 0 0 1 77 100H0Z"],
];

/* Played once per visit: coming back to the home page shows the scene already open. */
let played = false;

/* The logo comes together, then opens on two real tools. On a computer the scene leans toward the mouse and
   straightens with the scroll; on a phone, and for reduced motion, it stays still. Styles: .hero-scene in index.css. */
export function HeroScene() {
  const { t } = useLanguage();
  const reduced = useReducedMotion();
  const wide = useMedia("(width >= 64rem)");
  const moving = wide && !reduced;
  const scene = useRef(null);
  const [opening] = useState(!played);

  const lean = (x, y) => {
    scene.current.style.setProperty("--lean-x", x.toFixed(3));
    scene.current.style.setProperty("--lean-y", y.toFixed(3));
  };
  const follow = (event) => {
    if (!moving || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    lean((event.clientX - box.left) / box.width - 0.5, (event.clientY - box.top) / box.height - 0.5);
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
      role="img"
      aria-label={t(
        "Notre logiciel de gestion de stock sur ordinateur et notre logiciel de ventes à crédit sur téléphone, avec des données fictives",
        "Our stock management software on a computer and our credit sales software on a phone, with fictional data"
      )}
      onPointerMove={follow}
      onPointerLeave={() => lean(0, 0)}
      onAnimationEnd={(event) => {
        if (event.animationName === "hero-phone-in") played = true;
      }}
    >
      <div className="hero-space">
        {pieces.map(([name, path]) => (
          <svg key={name} viewBox="0 0 100 100" className={name} aria-hidden="true"><path d={path} /></svg>
        ))}
        <div className="hero-screen">
          <img src={overview} alt="" width="1500" height="938" fetchPriority="high" />
        </div>
        <div className="hero-phone">
          <img src={creditPhone} alt="" width="480" height="1039" />
        </div>
      </div>
    </div>
  );
}
