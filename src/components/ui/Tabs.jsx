import { useId, useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/* Accessible tabs (arrow keys, Home/End). `items`: [{ id, label }] */
export function Tabs({ items, label, defaultId = items[0].id, children }) {
  const [active, setActive] = useState(defaultId);
  const uid = useId();
  const refs = useRef({});

  const onKeyDown = (event) => {
    const index = items.findIndex((item) => item.id === active);
    const next = {
      ArrowRight: (index + 1) % items.length,
      ArrowLeft: (index - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(items[next].id);
    refs.current[items[next].id]?.focus();
  };

  /* The text written at build time, for robots, holds every tab. */
  if (import.meta.env.SSR) return items.map((item) => <section key={item.id}><h3>{item.label}</h3>{children(item)}</section>);

  return (
    <div>
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="flex flex-col border-line md:flex-row md:gap-x-14 md:border-b"
      >
        {items.map((item) => {
          const selected = item.id === active;
          return (
            <button
              key={item.id}
              ref={(node) => { refs.current[item.id] = node; }}
              type="button"
              role="tab"
              id={`${uid}-tab-${item.id}`}
              aria-selected={selected}
              aria-controls={`${uid}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(item.id)}
              className={cn(
                "relative -mb-px border-b border-line py-4 text-left text-[clamp(1.375rem,1rem+1.5vw,2rem)] font-semibold leading-tight tracking-[-0.02em] transition-colors duration-200 md:border-transparent md:py-6",
                selected ? "text-ink" : "text-slate hover:text-ink"
              )}
            >
              {item.label}
              {selected && (
                <motion.span
                  layoutId={`${uid}-marker`}
                  className="vee absolute bottom-[calc(50%-0.45rem)] right-1 !size-[0.9rem] md:-bottom-[0.9rem] md:left-0 md:right-auto"
                  transition={{ duration: 0.4, ease: [0.22, 0.8, 0.24, 1] }}
                />
              )}
            </button>
          );
        })}
      </div>
      <div
        role="tabpanel"
        id={`${uid}-panel`}
        aria-labelledby={`${uid}-tab-${active}`}
        tabIndex={0}
        key={active}
        className="page-in pt-10 md:pt-14"
      >
        {children(items.find((item) => item.id === active))}
      </div>
    </div>
  );
}
