import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { CallToAction } from "@/components/sections/CallToAction";
import { DemoStage } from "@/components/sections/DemoStage";
import { demos } from "@/demos";
import { useContent } from "@/lib/content";
import { useLanguage } from "@/lib/language";
import { cn } from "@/lib/utils";

export default function DemosPage() {
  const { t } = useLanguage();
  const { demos: texts, services } = useContent();
  return (
    <>
      <section className="shell pb-14 pt-10 lg:pb-20 lg:pt-16">
        <h1 className="text-display max-w-4xl">{t("Quatre applications à essayer maintenant", "Four applications to try right now")}</h1>
        <p className="mt-6 max-w-2xl text-lead text-slate">
          {t(
            "Ce ne sont pas des images. Vendez, réservez, commandez : tout répond. Les entreprises et les chiffres sont inventés, le travail est le nôtre.",
            "These are not pictures. Sell, book, order: everything responds. The companies and figures are made up, the work is ours."
          )}
        </p>
      </section>
      <ul className="space-y-[clamp(4rem,9vw,8rem)] pb-[clamp(4rem,8.5vw,7.5rem)]">
        {demos.map((demo, index) => {
          const { title, name, text } = texts[index];
          const service = services.find(({ id }) => id === demo.service);
          return (
            <li key={demo.id} className="shell">
              <div className="mb-8 grid gap-x-8 gap-y-3 border-t border-line pt-7 lg:grid-cols-12">
                <h2 className="text-title lg:col-span-5">{title}</h2>
                <div className="lg:col-span-7">
                  <p className="text-lead text-slate">{text}</p>
                  <p className="mt-3 text-slate">
                    {t("Service : ", "Service: ")}
                    <Link to={`/service/${service.id}`} className="font-medium text-ink underline decoration-emerald decoration-2 underline-offset-[6px]">{service.title}</Link>
                  </p>
                </div>
              </div>
              <DemoStage demo={demo} name={name} className={cn(index === 1 && "lg:ml-[8%]", index === 0 && "lg:mr-[8%]")} />
            </li>
          );
        })}
      </ul>
      <CallToAction title={t("Et la vôtre\u00a0?", "And yours?")} actions={<Button to="/contact">{t("Démarrer un projet", "Start a project")}</Button>}>
        {t("Dites-nous ce que votre équipe fait encore à la main ou sur papier. Nous partirons de là.", "Tell us what your team still does by hand or on paper. We will start from there.")}
      </CallToAction>
    </>
  );
}
