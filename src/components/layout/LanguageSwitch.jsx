import { languages, useLanguage } from "@/lib/language";
import { cn } from "@/lib/utils";

/* Both languages side by side. `full` writes their names out. */
export function LanguageSwitch({ full = false, className }) {
  const { language, setLanguage, t } = useLanguage();
  return (
    <div role="group" aria-label={t("Langue", "Language")} className={cn("flex items-center", className)}>
      {languages.map(({ id, name }) => (
        <button
          key={id}
          type="button"
          lang={id}
          aria-label={name}
          aria-pressed={language === id}
          onClick={() => setLanguage(id)}
          className={cn("min-h-11 px-2 font-medium transition-colors duration-200", full && "px-3 first:-ml-3", language === id ? "text-ink" : "text-slate hover:text-ink")}
        >
          <span className={cn("border-b-2 pb-0.5", language === id ? "border-emerald" : "border-transparent")}>{full ? name : id.toUpperCase()}</span>
        </button>
      ))}
    </div>
  );
}

/* On a phone: one button, showing the other language. */
export function LanguageButton({ className }) {
  const { language, setLanguage } = useLanguage();
  const { id, action } = languages.find((other) => other.id !== language);
  return (
    <button type="button" lang={id} aria-label={action} onClick={() => setLanguage(id)} className={cn("size-11 font-medium", className)}>
      {id.toUpperCase()}
    </button>
  );
}
