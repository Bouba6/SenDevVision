import { africaDots } from "@/lib/africaDots";
import { cn } from "@/lib/utils";

const DAKAR = [26, 233];

/* Africa in dots. The emerald starts in Dakar and thins out across the continent. */
export function AfricaMap({ className }) {
  return (
    <svg viewBox="-110 -14 840 760" role="img" aria-label="Carte de l'Afrique, avec Dakar en point de départ" className={cn("block h-auto w-full", className)}>
      {africaDots.map(([x, y]) => {
        const near = Math.max(0, 1 - Math.hypot(x - DAKAR[0], y - DAKAR[1]) / 420);
        return (
          <circle
            key={`${x}-${y}`}
            cx={x}
            cy={y}
            r={6.5 + near * 3.5}
            fill={near > 0 ? "var(--color-emerald)" : "var(--color-slate-inverse)"}
            opacity={near > 0 ? 0.45 + near * 0.55 : 0.4}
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
