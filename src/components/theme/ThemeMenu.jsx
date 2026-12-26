import { useEffect, useRef, useState } from "react";
import { Palette } from "lucide-react";
import { themes, useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

/* The theme's three colors, in the logo's half-round form. */
const Swatch = ({ colors }) => (
  <span aria-hidden="true" className="flex h-6 w-10 shrink-0 overflow-hidden rounded-l-[3px] rounded-r-full border border-line-strong">
    {colors.map((color) => <span key={color} className="flex-1" style={{ background: color }} />)}
  </span>
);

const options = [{ id: "auto", label: "Automatique", note: "Suit les fêtes du moment" }, ...themes];

export function ThemeMenu({ onOpen, className }) {
  const { automatic, choice, choose, animationsOn, setAnimated } = useTheme();
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const button = useRef(null);

  useEffect(() => {
    if (!open) return;
    root.current?.querySelector("input:checked")?.focus();
    const onPointer = (event) => !root.current?.contains(event.target) && setOpen(false);
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className={cn("relative", className)}
      onBlur={(event) => event.relatedTarget && !root.current?.contains(event.relatedTarget) && setOpen(false)}
    >
      <button
        ref={button}
        type="button"
        onClick={() => {
          if (!open) onOpen?.();
          setOpen(!open);
        }}
        aria-expanded={open}
        aria-controls="menu-themes"
        aria-label="Changer de thème"
        title="Changer de thème"
        className="grid size-11 place-items-center rounded-full transition-colors duration-200 hover:bg-mist"
      >
        <Palette className="size-[1.375rem]" aria-hidden="true" />
      </button>

      {open && (
        <div id="menu-themes" className="pop-in absolute right-0 top-full z-10 mt-2 max-h-[calc(100dvh-6rem)] w-72 overflow-y-auto rounded-[4px] border border-line bg-paper p-2 shadow-float max-md:-right-11">
          <fieldset>
            <legend className="px-3 pb-1 pt-2 font-semibold">Thème du site</legend>
            {options.map(({ id, label, note, swatch }) => (
              <label
                key={id}
                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-[4px] px-3 py-1.5 hover:bg-mist has-checked:bg-mist has-focus-visible:outline-2 has-focus-visible:outline-emerald-deep"
              >
                <input type="radio" name="theme" value={id} checked={choice === id} onChange={() => choose(id)} className="size-4 shrink-0 accent-emerald-deep outline-none" />
                <span className="flex-1 leading-tight">
                  <span className="block font-medium">{label}</span>
                  {note && <span className="block text-sm text-slate">{note}</span>}
                </span>
                <Swatch colors={swatch ?? automatic.swatch} />
              </label>
            ))}
          </fieldset>
          <label className="mt-2 flex min-h-12 cursor-pointer items-center justify-between gap-3 border-t border-line px-3 pt-2">
            <span className="font-medium">Animations de fête</span>
            <input type="checkbox" checked={animationsOn} onChange={(event) => setAnimated(event.target.checked)} className="size-5 accent-emerald-deep" />
          </label>
        </div>
      )}
    </div>
  );
}
