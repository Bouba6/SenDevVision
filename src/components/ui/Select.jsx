import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { controlClasses } from "./controlClasses";
import { FieldShell } from "./Field";

/* Custom listbox. `labels`: the text to show for an option, when it differs from its value. The hidden input makes the value part of the native FormData. */
export function Select({ id, name, label, value, onChange, onBlur, options, labels = {}, placeholder, error }) {
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(-1);
  const root = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (event) => {
      if (!root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  const show = () => {
    setOpen(true);
    setFocused(Math.max(0, options.indexOf(value)));
  };

  const choose = (option) => {
    onChange({ target: { name, value: option } });
    setOpen(false);
  };

  const onKeyDown = (event) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        show();
      }
      return;
    }
    const last = options.length - 1;
    const moves = {
      ArrowDown: focused < last ? focused + 1 : 0,
      ArrowUp: focused > 0 ? focused - 1 : last,
      Home: 0,
      End: last,
    };
    if (event.key in moves) {
      event.preventDefault();
      setFocused(moves[event.key]);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      choose(options[focused]);
    } else if (event.key === "Escape" || event.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <FieldShell id={id} label={label} error={error}>
      <div ref={root} className="relative">
        <input type="hidden" name={name} value={value} />
        <button
          type="button"
          id={id}
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-labelledby={`${id}-label ${id}`}
          aria-activedescendant={open ? `${id}-option-${focused}` : undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-note` : undefined}
          onClick={() => (open ? setOpen(false) : show())}
          onKeyDown={onKeyDown}
          onBlur={() => onBlur?.({ target: { name, value } })}
          className={cn(controlClasses(error), "flex items-center justify-between gap-3 text-left")}
        >
          <span className={cn("truncate", !value && "text-slate")}>{labels[value] ?? (value || placeholder)}</span>
          <ChevronDown className={cn("size-5 shrink-0 text-slate transition-transform duration-200", open && "rotate-180")} />
        </button>
        {open && (
          <ul
            id={`${id}-list`}
            role="listbox"
            aria-labelledby={`${id}-label`}
            className="pop-in absolute z-30 mt-2 max-h-72 w-full overflow-y-auto rounded-[4px] border border-line bg-paper py-1.5 shadow-float"
          >
            {options.map((option, index) => (
              <li
                key={option}
                id={`${id}-option-${index}`}
                role="option"
                aria-selected={option === value}
                /* pointerdown, not click: keeps focus on the trigger */
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => choose(option)}
                onPointerMove={() => setFocused(index)}
                className={cn(
                  "flex cursor-pointer items-center justify-between px-4 py-2.5",
                  index === focused && "bg-mist",
                  option === value && "font-medium"
                )}
              >
                {labels[option] ?? option}
                {option === value && <Check className="size-4 text-emerald-deep" />}
              </li>
            ))}
          </ul>
        )}
      </div>
    </FieldShell>
  );
}
