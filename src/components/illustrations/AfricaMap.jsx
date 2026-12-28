import { useRef } from "react";
import { useInView } from "framer-motion";
import { africaDots } from "@/lib/africaDots";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language";

const DAKAR = [26, 233];

/* Africa in dots. The emerald starts in Dakar and thins out across the continent, which appears in a wave from there. */
export function AfricaMap({ className }) {
  const { t } = useLanguage();
  const map = useRef(null);
  const seen = useInView(map, { once: true, amount: 0.35 });
  return (
    <svg ref={map} viewBox="-110 -14 840 760" role="img" aria-label={t("Carte de l'Afrique, avec Dakar en point de départ", "Map of Africa, starting from Dakar")} className={cn("block h-auto w-full", className)}>
      {africaDots.map(([x, y]) => {
        const distance = Math.hypot(x - DAKAR[0], y - DAKAR[1]);
        const near = Math.max(0, 1 - distance / 420);
        return (
          <circle
            key={`${x}-${y}`}
            cx={x}
            cy={y}
            r={6.5 + near * 3.5}
            fill={near > 0 ? "var(--color-emerald)" : "var(--color-slate-inverse)"}
            opacity={near > 0 ? 0.45 + near * 0.55 : 0.4}
            className={seen ? "map-dot" : "invisible"}
            style={{ animationDelay: `${distance * 2.2}ms` }}
          />
        );
      })}
      <g transform={`translate(${DAKAR[0]} ${DAKAR[1]})`}>
        {[0, 1].map((ring) => (
          <circle key={ring} r="22" fill="none" stroke="var(--color-emerald)" strokeWidth="3" className="map-ring" style={{ animationDelay: `${ring * 1.5}s` }} />
        ))}
        <circle r="14" fill="#fff" />
        <circle r="7" fill="var(--color-emerald)" />
        <text x="-24" y="10" textAnchor="end" fontSize="28" fontWeight="600" fill="#fff">Dakar</text>
      </g>
    </svg>
  );
}
