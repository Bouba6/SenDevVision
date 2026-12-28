import { useContent } from "@/lib/content";
import { useLanguage } from "@/lib/language";

/* Thin line above the header. It scrolls away with the page; its height is --topline. */
export function TopLine() {
  const { t } = useLanguage();
  const { contact } = useContent();
  return (
    <div className="border-b border-line bg-paper text-slate">
      <p className="shell flex h-[calc(var(--topline)-1px)] items-center justify-center gap-3 whitespace-nowrap text-[0.8125rem] font-medium uppercase tracking-[0.08em]">
        {t("Basés à", "Based in")} {contact.city}
        <span className="flex gap-3 max-md:hidden"><span aria-hidden="true">·</span>{contact.cityNote}</span>
        <span className="flex gap-3 max-md:hidden"><span aria-hidden="true">·</span>{t("7j/7", "7 days a week")}</span>
      </p>
    </div>
  );
}
