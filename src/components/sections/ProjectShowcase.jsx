import stock from "@/assets/projects/stock.webp";
import stockPhone from "@/assets/projects/stock-phone.webp";
import credit from "@/assets/projects/credit.webp";
import creditPhone from "@/assets/projects/credit-phone.webp";
import { useContent } from "@/lib/content";
import { cn } from "@/lib/utils";

const screens = { stock: [stock, stockPhone], credit: [credit, creditPhone] };

/* Real screens of software built by the team: computer and phone. The data on them is fictional. */
export function ProjectShowcase() {
  const { projects } = useContent();
  return (
    <ul className="space-y-[clamp(4rem,8vw,7rem)]">
      {projects.map(({ id, title, text, points, alt }, index) => {
        const [screen, phone] = screens[id];
        const flipped = index % 2;
        return (
          <li key={id} className="grid items-center gap-x-8 gap-y-8 lg:grid-cols-12">
            <div className={cn("relative pb-[7%] lg:col-span-8", flipped ? "pl-[9%] lg:order-2 lg:col-start-5" : "pr-[9%]")}>
              <img src={screen} alt={alt} width="1500" height="938" loading="lazy" className="block h-auto w-full rounded-lg border border-line shadow-float" />
              <img
                src={phone}
                alt=""
                width="480"
                height="1039"
                loading="lazy"
                className={cn("absolute bottom-0 h-auto w-[21%] rounded-[clamp(0.5rem,1.6vw,1.25rem)] border-[clamp(2px,0.4vw,5px)] border-line-strong shadow-float", flipped ? "left-0" : "right-0")}
              />
            </div>
            <div className={cn("lg:col-span-4", flipped && "lg:order-1")}>
              <h3 className="text-title">{title}</h3>
              <p className="mt-4 text-lead text-slate">{text}</p>
              <ul className="mt-6 space-y-2.5">
                {points.map((point) => (
                  <li key={point} className="flex items-baseline gap-3">
                    <span className="vee" aria-hidden="true" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
