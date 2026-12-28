/* Adapted from Trove (github.com/Bouba6/trove-ui). */
import { Check, Copy } from "lucide-react";
import { useCopy } from "@/lib/useCopy";
import { useLanguage } from "@/lib/language";

export function CopyButton({ value, label }) {
  const { t } = useLanguage();
  const { copied, copy } = useCopy();
  const Icon = copied ? Check : Copy;
  return (
    <button
      type="button"
      onClick={() => copy(value)}
      aria-label={label}
      className="inline-flex min-h-11 items-center gap-2 rounded-l-[4px] rounded-r-full pl-3 pr-4 text-[0.9375rem] font-medium text-slate transition-colors duration-200 hover:bg-haze hover:text-ink"
    >
      <Icon key={String(copied)} className="pop-in size-4" aria-hidden="true" />
      <span aria-live="polite">{copied ? t("Copié", "Copied") : t("Copier", "Copy")}</span>
    </button>
  );
}
