import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ServiceScene } from "@/components/illustrations/ServiceScene";
import { useContent } from "@/lib/content";
import { useLanguage } from "@/lib/language";
import { cn } from "@/lib/utils";

/* Large illustrated services, alternating sides. `detailed` adds the feature list (Services page). */
export function ServiceShowcase({ detailed = false }) {
  const { t } = useLanguage();
  const { services } = useContent();
  return (
    <ul className="space-y-[clamp(3.5rem,7vw,6.5rem)]">
      {services.map(({ id, title, description, short, features }, index) => (
        <li key={id}>
          <Link to={`/service/${id}`} className="group grid items-center gap-x-8 gap-y-7 lg:grid-cols-12">
            <ServiceScene
              id={id}
              className={cn("transition-transform duration-500 ease-brand group-hover:scale-[1.015] lg:col-span-7", index % 2 && "lg:order-2 lg:col-start-6")}
            />
            <div className={cn("lg:col-span-4", index % 2 ? "lg:col-start-1" : "lg:col-start-9")}>
              <h3 className="text-title">{title}</h3>
              <p className="mt-4 text-lead text-slate">{detailed ? description : short}</p>
              {detailed && (
                <ul className="mt-6 space-y-2.5">
                  {features.map((feature) => (
                    <li key={feature} className="flex items-baseline gap-3">
                      <span className="vee" aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>
              )}
              <span className="mt-7 inline-flex items-center gap-4 font-medium">
                {t("Découvrir ce service", "Explore this service")}
                <span className="grid size-11 place-items-center rounded-l-[4px] rounded-r-full bg-mint transition-colors duration-200 group-hover:bg-emerald group-hover:text-on-accent">
                  <ArrowRight className="size-5" aria-hidden="true" />
                </span>
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
