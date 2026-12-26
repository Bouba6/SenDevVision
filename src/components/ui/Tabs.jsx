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

  return (
    <div>
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="grid grid-cols-2 gap-x-6 border-line sm:flex sm:gap-x-9 sm:border-b"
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
                "relative -mb-px border-b border-line py-3.5 text-left font-medium transition-colors duration-200 sm:border-transparent",
                selected ? "text-ink" : "text-slate hover:text-ink"
              )}
            >
              {item.label}
              {selected && (
                <motion.span
                  layoutId={`${uid}-marker`}
                  className="absolute inset-x-0 -bottom-px h-[3px] bg-emerald"
                  transition={{ duration: 0.3, ease: [0.22, 0.8, 0.24, 1] }}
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
        className="page-in pt-10"
      >
        {children(items.find((item) => item.id === active))}
      </div>
    </div>
  );
}
