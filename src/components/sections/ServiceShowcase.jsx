import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { CloudFlow } from "@/components/ui/CloudFlow";
import { Screens } from "@/components/ui/Screens";
import { useContent } from "@/lib/content";
import { useLanguage } from "@/lib/language";
import { cn } from "@/lib/utils";

function Features({ items, className }) {
  return (
    <ul className={cn("space-y-2.5", className)}>
      {items.map((feature) => (
        <li key={feature} className="flex items-baseline gap-3">
          <span className="vee" aria-hidden="true" />
          {feature}
        </li>
      ))}
    </ul>
  );
}

function More() {
  const { t } = useLanguage();
  return (
    <span className="mt-7 inline-flex items-center gap-4 font-medium">
      {t("Découvrir ce service", "Explore this service")}
      <span className="grid size-11 place-items-center rounded-l-[4px] rounded-r-full bg-mint transition-colors duration-200 group-hover:bg-emerald group-hover:text-on-accent">
        <ArrowRight className="size-5" aria-hidden="true" />
      </span>
    </span>
  );
}

/* The services, with real screens on alternating sides. Those without a screen to show are written across the page. */
export function ServiceShowcase() {
  const { services, serviceScreens } = useContent();
  const shown = services.filter(({ id }) => serviceScreens[id]);
  return (
    <ul className="space-y-[clamp(3.5rem,7vw,6.5rem)]">
      {services.map(({ id, title, description, features }) => {
        const work = serviceScreens[id];
        const flipped = shown.findIndex((service) => service.id === id) % 2 === 1;
        return (
          <li key={id}>
            {work ? (
              <Link to={`/service/${id}`} className="group grid items-center gap-x-8 gap-y-7 lg:grid-cols-12">
                <div className={cn("lg:col-span-7", flipped && "lg:order-2 lg:col-start-6")}>
                  {work.nodes ? <CloudFlow nodes={work.nodes} /> : <Screens id={work.screen} alt={work.alt} flipped={flipped} />}
                  {work.caption && <p className="mt-4 text-sm text-slate">{work.caption}</p>}
                </div>
                <div className={cn("lg:col-span-4", flipped ? "lg:col-start-1" : "lg:col-start-9")}>
                  <h3 className="text-title">{title}</h3>
                  <p className="mt-4 text-lead text-slate">{description}</p>
                  <Features items={features} className="mt-6" />
                  <More />
                </div>
              </Link>
            ) : (
              <Link to={`/service/${id}`} className="group grid gap-x-8 gap-y-6 border-y border-line py-10 lg:grid-cols-12 lg:py-14">
                <div className="lg:col-span-7">
                  <h3 className="text-title">{title}</h3>
                  <p className="mt-4 max-w-xl text-lead text-slate">{description}</p>
                  <More />
                </div>
                <Features items={features} className="lg:col-span-4 lg:col-start-9 lg:self-center" />
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
