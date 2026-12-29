import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useContent } from "@/lib/content";

/* The services in one line each. The Services page shows them illustrated. */
export function ServiceList() {
  const { services } = useContent();
  return (
    <ul className="border-b border-line">
      {services.map(({ id, title, short }) => (
        <li key={id} className="border-t border-line">
          <Link to={`/service/${id}`} className="group grid grid-cols-[1fr_auto] items-center gap-x-8 gap-y-1.5 py-6 lg:grid-cols-[5fr_6fr_auto] lg:py-7">
            <h3 className="text-heading">{title}</h3>
            <p className="text-slate max-lg:col-start-1">{short}</p>
            <span className="grid size-11 place-items-center rounded-l-[4px] rounded-r-full bg-mint transition-colors duration-200 group-hover:bg-emerald group-hover:text-on-accent max-lg:col-start-2 max-lg:row-span-2 max-lg:row-start-1">
              <ArrowRight className="size-5" aria-hidden="true" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
