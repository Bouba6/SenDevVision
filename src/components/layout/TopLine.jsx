import { useLanguage } from "@/lib/language";
import { useContent } from "@/lib/content";

/* Thin line above the header. It scrolls away with the page; its height is --topline. */
export function TopLine() {
  const { t } = useLanguage();
  const { contact } = useContent();
  return (
    <div className="border-b border-line bg-mist text-slate">
      <div className="shell-wide flex h-[calc(var(--topline)-1px)] items-center justify-center gap-6 whitespace-nowrap text-[0.8125rem] font-medium uppercase tracking-[0.08em] md:justify-between">
        <p className="flex items-center gap-3 max-md:hidden">
          <span aria-hidden="true" className="size-2 rounded-full bg-[#10b981] ring-4 ring-[#10b981]/20" />
          {t("Disponibles pour de nouveaux projets", "Available for new projects")}
        </p>
        <p>
          <span className="md:hidden">{t("Basés à", "Based in")} </span>{contact.city}
          <span className="max-md:hidden"> · {t("7j/7", "7 days a week")}</span>
        </p>
      </div>
    </div>
  );
}
