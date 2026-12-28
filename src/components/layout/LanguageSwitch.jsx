import { languages, useLanguage } from "@/lib/language";
import { cn } from "@/lib/utils";

/* Both languages in one box, the current one filled. */
export function LanguageSwitch({ className }) {
  const { language, setLanguage, t } = useLanguage();
  return (
    <div role="group" aria-label={t("Langue", "Language")} className={cn("flex h-9 shrink-0 divide-x divide-line-strong rounded-lg border border-line-strong", className)}>
      {languages.map(({ id, name }) => (
        <button
          key={id}
          type="button"
          lang={id}
          aria-label={name}
          aria-pressed={language === id}
          onClick={() => setLanguage(id)}
          className={cn(
            "relative w-9 text-[0.9375rem] font-medium tracking-wide transition-colors duration-200 first:rounded-l-[7px] last:rounded-r-[7px] after:absolute after:inset-x-0 after:-inset-y-1 sm:w-10",
            language === id ? "bg-action text-on-action" : "text-slate hover:bg-mist hover:text-ink"
          )}
        >
          {id.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
