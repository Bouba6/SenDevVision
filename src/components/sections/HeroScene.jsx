import { useRef } from "react";
import { Check, TrendingDown } from "lucide-react";
import overview from "@/assets/projects/stock-overview.webp";
import creditPhone from "@/assets/projects/credit-phone.webp";
import { useReducedMotion } from "@/lib/hooks";
import { useLanguage } from "@/lib/language";

function Note({ Icon, title, text, className }) {
  return (
    <div className={className}>
      <div className="scene-rise flex items-center gap-[0.7em] rounded-l-[4px] rounded-r-full border border-line bg-paper py-[0.6em] pl-[0.7em] pr-[1.4em] shadow-float" style={{ animationDelay: "0.55s" }}>
        <span className="grid size-[2.3em] shrink-0 place-items-center rounded-l-[3px] rounded-r-full bg-emerald text-on-accent">
          <Icon className="size-[1.2em]" aria-hidden="true" />
        </span>
        <span className="whitespace-nowrap leading-tight">
          <span className="block font-semibold">{title}</span>
          <span className="block text-[0.85em] text-slate">{text}</span>
        </span>
      </div>
    </div>
  );
}

/* Two real tools, standing in space on the round form of the logo. The scene leans a little toward the mouse;
   on a phone, and for reduced motion, it stays still. Sizes are relative to the scene (see .hero-scene in index.css). */
export function HeroScene() {
  const { t } = useLanguage();
  const reduced = useReducedMotion();
  const scene = useRef(null);

  const lean = (x, y) => {
    scene.current.style.setProperty("--lean-x", x.toFixed(3));
    scene.current.style.setProperty("--lean-y", y.toFixed(3));
  };
  const follow = (event) => {
    if (reduced || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    lean((event.clientX - box.left) / box.width - 0.5, (event.clientY - box.top) / box.height - 0.5);
  };

  return (
    <div
      ref={scene}
      className="hero-scene"
      role="img"
      aria-label={t(
        "Notre logiciel de gestion de stock sur ordinateur et notre logiciel de ventes à crédit sur téléphone, avec des données fictives",
        "Our stock management software on a computer and our credit sales software on a phone, with fictional data"
      )}
      onPointerMove={follow}
      onPointerLeave={() => lean(0, 0)}
    >
      <div className="hero-space on-light">
        <div className="hero-ground scene-rise" />
        <div className="hero-screen">
          <img src={overview} alt="" width="1500" height="938" fetchPriority="high" className="scene-rise" style={{ animationDelay: "0.12s" }} />
        </div>
        <div className="hero-phone">
          <img src={creditPhone} alt="" width="480" height="1039" className="scene-rise" style={{ animationDelay: "0.3s" }} />
        </div>
        <Note Icon={TrendingDown} title={t("Rupture dans 3 jours", "Out of stock in 3 days")} text={t("Commander 78 boîtes", "Order 78 boxes")} className="hero-note top-[1%] right-[7%]" />
        <Note Icon={Check} title={t("Paiement reçu", "Payment received")} text="45 000 F" className="hero-note bottom-[4%] left-[27%]" />
      </div>
    </div>
  );
}
