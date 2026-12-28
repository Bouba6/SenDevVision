import { useState } from "react";
import { Phone } from "lucide-react";
import { LensTitle } from "@/components/effects/LensTitle";
import { ScrollStack } from "@/components/effects/ScrollStack";
import { Button } from "@/components/ui/Button";
import { TechList } from "@/components/ui/TechList";
import { MethodScene } from "@/components/illustrations/MethodScene";
import { StudioScene } from "@/components/illustrations/StudioScene";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { CallToAction } from "@/components/sections/CallToAction";
import { ServiceShowcase } from "@/components/sections/ServiceShowcase";
import { useContent } from "@/lib/content";
import { useLanguage } from "@/lib/language";
import { useCycle, usePageTitle } from "@/lib/hooks";
import { cn } from "@/lib/utils";

function Slideshow() {
  const { studioSlides } = useContent();
  const [paused, setPaused] = useState(false);
  const [current, setCurrent] = useCycle(studioSlides.length, 5000, paused);
  return (
    <div
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="form-a relative w-full bg-haze">
        {studioSlides.map((title, index) => (
          <div
            key={title}
            aria-hidden={index !== current}
            className={cn("absolute inset-0 transition-opacity duration-700", index === current ? "opacity-100" : "opacity-0")}
          >
            <StudioScene index={index} />
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap gap-x-7">
        {studioSlides.map((title, index) => (
          <button
            key={title}
            type="button"
            aria-pressed={index === current}
            onClick={() => setCurrent(index)}
            className={cn(
              "flex items-center gap-2.5 py-2.5 font-medium transition-colors duration-200",
              index === current ? "text-ink" : "text-slate hover:text-ink"
            )}
          >
            <span className={cn("vee transition-transform duration-300 ease-brand", index !== current && "scale-0")} aria-hidden="true" />
            {title}
          </button>
        ))}
      </div>
    </div>
  );
}

function MethodCard({ index, title, description, details }) {
  return (
    <div className="relative border border-line bg-paper p-6 sm:p-9 lg:min-h-80">
      <MethodScene step={index} className="absolute right-5 top-5 w-36 sm:right-9 sm:top-9 sm:w-64" />
      <span className="text-title block font-semibold tabular-nums text-emerald-deep">{index + 1}</span>
      <h3 className="mt-20 sm:mt-4 sm:max-w-[17rem] text-[clamp(1.5rem,1.2rem+1.1vw,2.125rem)] leading-tight tracking-tight">{title}</h3>
      <p className="mt-3 text-lead text-slate sm:max-w-[17rem]">{description}</p>
      <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
        {details.map((detail) => (
          <li key={detail} className="flex items-baseline gap-3">
            <span className="vee" aria-hidden="true" />
            {detail}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Method() {
  const { t } = useLanguage();
  const { methodSteps } = useContent();
  return (
    <section className="section-y bg-mist">
      <div className="shell grid gap-x-8 gap-y-12 lg:grid-cols-12">
        <SectionHeader title={t("Une méthode éprouvée", "A proven method")} className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
          {t(
            "Une approche structurée et transparente pour garantir la réussite de votre projet digital.",
            "A structured, transparent approach to make your digital project a success."
          )}
        </SectionHeader>
        <div className="lg:col-span-7">
          <ScrollStack items={methodSteps.map((step, index) => <MethodCard key={step.title} index={index} {...step} />)} />
        </div>
      </div>
    </section>
  );
}

function Technologies() {
  const { t } = useLanguage();
  const { technologies } = useContent();
  return (
    <section className="section-y">
      <div className="shell">
        <SectionHeader title={t("Une stack puissante et flexible", "A powerful, flexible stack")}>
          {t(
            "Nous sélectionnons le meilleur de la technologie pour construire des applications qui ne sont pas seulement fonctionnelles, mais exceptionnelles.",
            "We pick the best of technology to build applications that are not just functional, but exceptional."
          )}
        </SectionHeader>
        <dl className="mt-14 border-b border-line">
          {technologies.map(({ title, description, techs }) => (
            <div key={title} className="grid gap-x-8 gap-y-4 border-t border-line py-7 lg:grid-cols-12">
              <dt className="text-heading font-semibold lg:col-span-4">
                {title}
                <span className="mt-1.5 block max-w-xs text-base font-normal tracking-normal text-slate">{description}</span>
              </dt>
              <dd className="lg:col-span-8">
                <TechList items={techs} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export default function ServicesPage() {
  usePageTitle("Services");
  const { language, t } = useLanguage();
  const { contact } = useContent();
  return (
    <>
      <section className="overflow-x-clip">
        <div className="shell grid items-center gap-x-16 gap-y-12 pb-20 pt-10 lg:grid-cols-2 lg:pb-28 lg:pt-16">
          <div>
            <LensTitle key={language} words={t(["Créer", "Innover", "Transformer"], ["Create", "Innovate", "Transform"])} hidden={["Design", "Code", "Cloud"]} className="text-display" />
            <p className="mt-6 max-w-lg text-lead text-slate">
              {t(
                "Votre vision, notre expertise. Nous concevons des expériences digitales qui définissent l'avenir et génèrent des résultats.",
                "Your vision, our expertise. We design digital experiences that shape the future and deliver results."
              )}
            </p>
            <Button to="/contact" className="mt-9">{t("Démarrer votre projet", "Start your project")}</Button>
          </div>
          <Slideshow />
        </div>
      </section>

      <section className="pb-[clamp(4rem,8.5vw,7.5rem)]">
        <div className="shell">
          <h2 className="sr-only">{t("Nos services", "Our services")}</h2>
          <ServiceShowcase detailed />
        </div>
      </section>

      <Method />
      <Technologies />

      <CallToAction
        title={t("Prêt à démarrer votre projet\u00a0?", "Ready to start your project?")}
        actions={
          <>
            <Button to="/contact">{t("Demander un devis", "Request a quote")}</Button>
            <Button href={contact.phoneHref} variant="outline-dark">
              <Phone className="size-4" /> {t("Nous appeler", "Call us")}
            </Button>
          </>
        }
      >
        {t("Discutons de vos besoins et trouvons ensemble la solution idéale.", "Let's talk about your needs and find the ideal solution together.")}
      </CallToAction>
    </>
  );
}
