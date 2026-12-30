import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CloudFlow } from "@/components/ui/CloudFlow";
import { Screens } from "@/components/ui/Screens";
import { DemoStage } from "@/components/sections/DemoStage";
import { TechList } from "@/components/ui/TechList";
import { Button } from "@/components/ui/Button";
import { demos } from "@/demos";
import { getService } from "@/data/services";
import { contactLink } from "@/data/site";
import { useReducedMotion } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import NotFound from "./NotFound";
import { useContent } from "@/lib/content";
import { useLanguage } from "@/lib/language";

const sections = [
  { id: "vision", label: ["Vue d'ensemble", "Overview"] },
  { id: "technologies", label: ["Technologies", "Technologies"] },
  { id: "processus", label: ["Notre processus", "Our process"] },
  { id: "livrables", label: ["Livrables clés", "Key deliverables"] },
];

/* Highlights the last section whose top has passed under the sticky bars. */
function useScrollSpy() {
  const [active, setActive] = useState(sections[0].id);
  useEffect(() => {
    const update = () => {
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const passed = sections.filter(({ id }) => document.getElementById(id)?.getBoundingClientRect().top < 220);
      setActive(atEnd ? sections.at(-1).id : (passed.at(-1) ?? sections[0]).id);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return active;
}

function SectionNav({ service }) {
  const { t } = useLanguage();
  const active = useScrollSpy();
  const reduced = useReducedMotion();
  const goTo = (id) =>
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });

  return (
    <div className="sticky top-[72px] z-20 -mx-[clamp(1.25rem,4vw,2.5rem)] border-b border-line bg-paper px-[clamp(1.25rem,4vw,2.5rem)] lg:top-32 lg:col-span-4 lg:mx-0 lg:self-start lg:border-0 lg:px-0">
      <nav aria-label={`Sections : ${service.title}`} className="flex gap-6 overflow-x-auto [scrollbar-width:none] lg:flex-col lg:gap-0">
        {sections.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-current={active === id ? "true" : undefined}
            onClick={() => goTo(id)}
            className={cn(
              "flex shrink-0 items-center gap-3 py-3.5 text-left font-medium transition-colors duration-200 lg:py-2.5",
              active === id ? "text-ink" : "text-slate hover:text-ink"
            )}
          >
            <span
              aria-hidden="true"
              className={cn("vee transition-transform duration-300 ease-brand max-lg:hidden", active !== id && "scale-0")}
            />
            <span className={cn("border-b-[3px] max-lg:-mb-3.5 max-lg:pb-3 lg:border-0", active === id ? "border-emerald" : "border-transparent")}>
              {t(...label)}
            </span>
          </button>
        ))}
      </nav>
    </div>
  );
}

function Block({ id, title, children }) {
  return (
    <section id={id} className="scroll-mt-36 border-t border-line pt-8 first:border-0 first:pt-0 lg:scroll-mt-28">
      <h2 className="text-title mb-8">{title}</h2>
      {children}
    </section>
  );
}

export default function ServiceDetailPage() {
  const { serviceId } = useParams();
  const { t } = useLanguage();
  const { services, serviceScreens, demos: demoTexts } = useContent();
  const service = services.find(({ id }) => id === serviceId);

  if (!service) return <NotFound title={t("Ce service n'existe pas", "This service does not exist")} />;

  const work = serviceScreens[service.id];
  const examples = demos.map((demo, index) => ({ ...demo, ...demoTexts[index] })).filter((demo) => demo.service === serviceId);
  const others = services.filter(({ id }) => id !== service.id);

  return (
    <>
      <section className="on-ink bg-navy text-white">
        <div className="shell pb-16 pt-8 lg:pb-24 lg:pt-12">
          <Link to="/services" className="inline-flex items-center gap-2.5 py-2 text-slate-inverse transition-colors hover:text-white">
            <ArrowLeft className="size-4" /> {t("Tous les services", "All services")}
          </Link>
          <div className="mt-8 grid items-center gap-x-8 gap-y-12 lg:mt-10 lg:grid-cols-12">
            <div className={work ? "lg:col-span-5" : "lg:col-span-6"}>
              <h1 className="text-display">{service.title}</h1>
              <p className="mt-4 text-lead text-emerald">{service.subtitle}</p>
              <p className="mt-5 text-lead text-slate-inverse">{service.description}</p>
              {/* The form knows the services by their French title. */}
              <Button to={contactLink(getService(service.id).title)} variant="accent" className="mt-8">{t("Demander un devis", "Request a quote")}</Button>
            </div>
            {work ? (
              <div className="lg:col-span-7">
                {work.nodes ? <CloudFlow nodes={work.nodes} interactive /> : <Screens id={work.screen} alt={work.alt} eager />}
                {work.caption && <p className="mt-4 text-sm text-slate-inverse">{work.caption}</p>}
              </div>
            ) : (
              <ul className="border-b border-line-inverse lg:col-span-5 lg:col-start-8">
                {service.features.map((feature) => (
                  <li key={feature} className="flex items-baseline gap-4 border-t border-line-inverse py-4 text-heading font-medium">
                    <span className="vee" aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      <div className="shell grid grid-cols-1 gap-x-8 gap-y-12 pb-24 lg:grid-cols-12 lg:pt-24">
        <SectionNav service={service} />
        <div className="space-y-16 lg:col-span-8 lg:space-y-20">
          <Block id="vision" title={t("Vision du service", "About this service")}>
            <p className="text-lead text-slate">{service.detailedDescription}</p>
            {/* Without a screen, the features are already at the top of the page. */}
            {work && (
              <ul className="mt-8 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {service.features.map((feature) => (
                  <li key={feature} className="flex items-baseline gap-3">
                    <span className="vee" aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
            )}
          </Block>
          <Block id="technologies" title="Technologies">
            <TechList items={service.technologies} />
          </Block>
          <Block id="processus" title={t("Notre processus", "Our process")}>
            <ol>
              {service.processSteps.map((step, index) => (
                <li key={step} className="flex items-baseline gap-6 border-t border-line py-4 text-lead first:border-0 first:pt-0">
                  <span className="w-5 font-semibold tabular-nums text-emerald-deep" aria-hidden="true">{index + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
          </Block>
          <Block id="livrables" title={t("Ce que vous recevrez", "What you will receive")}>
            <ul className="grid gap-3 sm:grid-cols-2">
              {service.deliverables.map((item) => (
                <li key={item} className="rounded-l-[4px] rounded-r-full bg-mist py-4 pl-5 pr-8 font-medium">{item}</li>
              ))}
            </ul>
          </Block>
        </div>
      </div>

      {examples.length > 0 && (
        <section className="section-y bg-mist">
          <div className="shell">
            <h2 className="text-title mb-10">{t("À essayer tout de suite", "Try it right now")}</h2>
            <div className={cn("grid gap-x-10 gap-y-14", examples.length > 1 && "lg:grid-cols-2")}>
              {examples.map((demo) => <DemoStage key={demo.id} demo={demo} title={demo.title} className="min-w-0" />)}
            </div>
          </div>
        </section>
      )}

      <nav aria-label={t("Autres services", "Other services")} className="border-t border-line">
        <div className="shell grid sm:grid-cols-2">
          {others.map(({ id, title, subtitle }, index) => (
            <Link
              key={id}
              to={`/service/${id}`}
              className={cn("group flex items-center justify-between gap-6 py-10", index > 0 && "border-t border-line", index === 1 && "sm:border-t-0", index % 2 ? "sm:border-l sm:pl-10" : "sm:pr-10")}
            >
              <span>
                <span className="block text-heading font-semibold">{title}</span>
                <span className="mt-1 block text-slate">{subtitle}</span>
              </span>
              <ArrowRight className="size-6 shrink-0 transition-transform duration-300 ease-brand group-hover:translate-x-1.5" />
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
