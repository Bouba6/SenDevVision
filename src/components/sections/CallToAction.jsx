import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language";

/* Closing panel, shaped like the lower form of the logo. `backdrop` is drawn behind the text. */
export function CallToAction({ title, children, actions, backdrop, titleProps, panelRef, className }) {
  const { t } = useLanguage();
  return (
    <section className="overflow-hidden pb-[clamp(4rem,8.5vw,7.5rem)]">
      <div className="shell">
        <div
          ref={panelRef}
          className={cn(
            "form-b-panel on-light relative isolate bg-emerald py-12 pl-[calc(var(--cut)+1.5rem)] pr-8 md:py-14 md:pr-24 lg:py-20 lg:pr-40",
            className
          )}
        >
          {backdrop}
          <h2 className="text-title max-w-xl" {...titleProps}>{title}</h2>
          <p className="mt-4 max-w-xl text-lead">{children}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {actions ?? <Button to="/contact">{t("Démarrer un projet", "Start a project")}</Button>}
          </div>
        </div>
      </div>
    </section>
  );
}
