import { Screens } from "@/components/ui/Screens";
import { useContent } from "@/lib/content";
import { cn } from "@/lib/utils";

/* Real screens of software built by the team: computer and phone. The data on them is fictional. */
export function ProjectShowcase() {
  const { projects } = useContent();
  return (
    <ul className="space-y-[clamp(4rem,8vw,7rem)]">
      {projects.map(({ id, title, text, points, alt }, index) => {
        const flipped = index % 2 === 1;
        return (
          <li key={id} className="grid items-center gap-x-8 gap-y-8 lg:grid-cols-12">
            <Screens id={id} alt={alt} flipped={flipped} className={cn("lg:col-span-8", flipped && "lg:order-2 lg:col-start-5")} />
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
