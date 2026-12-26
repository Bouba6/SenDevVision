import { Button } from "@/components/ui/Button";

/* Closing panel, shaped like the lower form of the logo. */
export function CallToAction({ title, children, actions }) {
  return (
    <section className="overflow-hidden pb-[clamp(4rem,8.5vw,7.5rem)]">
      <div className="shell">
        <div className="form-b-panel on-light bg-emerald py-12 pl-[calc(var(--cut)+1.5rem)] pr-8 md:py-14 md:pr-24 lg:py-20 lg:pr-40">
          <h2 className="text-title max-w-xl">{title}</h2>
          <p className="mt-4 max-w-xl text-lead">{children}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {actions ?? <Button to="/contact">Démarrer un projet</Button>}
          </div>
        </div>
      </div>
    </section>
  );
}
