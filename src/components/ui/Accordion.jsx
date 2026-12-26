/* Adapted from Trove (github.com/Bouba6/trove-ui). */
import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

/* One panel open at a time. */
export function Accordion({ items }) {
  const [open, setOpen] = useState(0);
  const id = useId();
  return (
    <div className="border-b border-line">
      {items.map(({ title, content }, index) => {
        const active = open === index;
        return (
          <div key={title} className="border-t border-line">
            <h3>
              <button
                type="button"
                id={`${id}-button-${index}`}
                aria-expanded={active}
                aria-controls={`${id}-panel-${index}`}
                onClick={() => setOpen(active ? -1 : index)}
                className="flex w-full items-center justify-between gap-6 py-6 text-left text-heading font-semibold"
              >
                {title}
                <Plus className={cn("size-5 shrink-0 text-emerald-deep transition-transform duration-300 ease-brand", active && "rotate-45")} aria-hidden="true" />
              </button>
            </h3>
            <div
              id={`${id}-panel-${index}`}
              role="region"
              aria-labelledby={`${id}-button-${index}`}
              inert={!active}
              className={cn("grid transition-[grid-template-rows] duration-300 ease-brand", active ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
            >
              <div className="overflow-hidden">
                <p className="max-w-2xl pb-7 pr-10 text-slate">{content}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
