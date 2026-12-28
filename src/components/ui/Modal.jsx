import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language";

const ease = [0.22, 0.8, 0.24, 1];
const focusable = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

/* Centred dialog on desktop, bottom sheet on mobile. Traps and restores focus. */
export function Modal({ open, onClose, labelledBy, onKeyDown, width = "max-w-4xl", children }) {
  if (import.meta.env.SSR) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <Dialog onClose={onClose} labelledBy={labelledBy} onKeyDown={onKeyDown} width={width}>
          {children}
        </Dialog>
      )}
    </AnimatePresence>,
    document.body
  );
}

function Dialog({ onClose, labelledBy, onKeyDown, width, children }) {
  const { t } = useLanguage();
  const panel = useRef(null);

  useEffect(() => {
    const previous = document.activeElement;
    const { overflow, paddingRight } = document.body.style;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbar) document.body.style.paddingRight = `${scrollbar}px`;
    panel.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      previous?.focus?.();
    };
  }, []);

  const handleKeyDown = (event) => {
    if (event.key === "Escape") return onClose();
    if (event.key === "Tab") {
      const nodes = [...panel.current.querySelectorAll(focusable)];
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const current = document.activeElement;
      if (event.shiftKey && (current === first || current === panel.current)) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first?.focus();
      }
    }
    onKeyDown?.(event);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" onKeyDown={handleKeyDown}>
      <motion.div
        className="absolute inset-0 bg-black/65"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      />
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className={cn("relative max-h-[92dvh] w-full overflow-y-auto overscroll-contain bg-paper shadow-float outline-none", width)}
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 16, transition: { duration: 0.16 } }}
        transition={{ duration: 0.32, ease }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t("Fermer", "Close")}
          className="absolute right-3 top-3 z-10 grid size-11 place-items-center rounded-full bg-paper text-ink transition-colors hover:bg-haze"
        >
          <X className="size-5" />
        </button>
        {children}
      </motion.div>
    </div>
  );
}
