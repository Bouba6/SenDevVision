import { useRef, useState } from "react";
import { useInView } from "framer-motion";
import { Activity, BrainCircuit, CloudUpload, Globe, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

/* Four corners, in the order of the texts: icon, place of the label, line from the center (640x440). */
const corners = [
  { Icon: Globe, place: "left-[4%] top-[10%]", d: "M320 220C320 130 250 80 150 80" },
  { Icon: BrainCircuit, place: "right-[4%] top-[10%]", d: "M320 220C320 130 390 80 490 80" },
  { Icon: RefreshCw, place: "left-[4%] bottom-[10%]", d: "M320 220C320 310 250 360 150 360" },
  { Icon: Activity, place: "right-[4%] bottom-[10%]", d: "M320 220C320 310 390 360 490 360" },
];

/* What the team does in the cloud. `interactive`: each label is a button that explains itself under the drawing.
   Without it, the drawing is decorative (it can then sit inside a link). The lines only move while on screen. */
export function CloudFlow({ nodes, interactive, className }) {
  const root = useRef(null);
  const visible = useInView(root);
  const [active, setActive] = useState(0);
  const Label = interactive ? "button" : "span";
  return (
    <div className={className}>
      <div
        ref={root}
        data-still={!visible || undefined}
        aria-hidden={interactive ? undefined : true}
        className="on-light relative aspect-[16/11] rounded-lg border border-line bg-paper bg-[radial-gradient(var(--color-haze)_1.5px,transparent_1.5px)] bg-[length:20px_20px] shadow-float"
      >
        <svg viewBox="0 0 640 440" aria-hidden="true" className="absolute inset-0 size-full" fill="none">
          {corners.map(({ d }, index) => (
            <g key={d} strokeWidth={interactive && index === active ? 5 : 3} className="transition-[stroke-width] duration-300">
              <path d={d} stroke="var(--color-ink)" />
              <path d={d} stroke="var(--color-emerald)" strokeDasharray="14 46" className="cloud-flow" />
            </g>
          ))}
        </svg>
        <span className="absolute left-1/2 top-1/2 grid h-[22%] w-[21%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-l-[4px] rounded-r-full bg-ink">
          <CloudUpload className="size-1/2 text-emerald" aria-hidden="true" />
        </span>
        {nodes.map(({ label }, index) => {
          const { Icon, place } = corners[index];
          const on = interactive && index === active;
          return (
            <Label
              key={label}
              {...(interactive && { type: "button", "aria-pressed": on, onClick: () => setActive(index) })}
              className={cn(
                "absolute flex min-h-11 items-center gap-2 rounded-l-[4px] rounded-r-full border py-2 pl-3 pr-4 text-sm font-semibold text-ink transition-colors duration-200 sm:gap-3 sm:py-3 sm:pl-4 sm:pr-6 sm:text-base",
                on ? "border-ink bg-mint" : "border-line-strong bg-paper",
                interactive && !on && "hover:bg-mist",
                place
              )}
            >
              <Icon className="size-4 shrink-0 sm:size-5" aria-hidden="true" />
              {label}
            </Label>
          );
        })}
      </div>
      {interactive && <p aria-live="polite" className="mt-5 min-h-[3.2em] text-slate-inverse">{nodes[active].text}</p>}
    </div>
  );
}
