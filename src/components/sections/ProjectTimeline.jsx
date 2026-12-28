import { motion } from "framer-motion";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { projectPhases } from "@/data/content";
import { useReducedMotion } from "@/lib/hooks";
import { useContent } from "@/lib/content";
import { useLanguage } from "@/lib/language";

const TOTAL = projectPhases.reduce((sum, { weeks }) => sum + weeks[1], 0);
const starts = projectPhases.map((_, index) =>
  projectPhases.slice(0, index).reduce((sum, { weeks }) => sum + weeks[1], 0)
);
const ticks = Array.from({ length: TOTAL / 2 }, (_, index) => index * 2 + 1);
const percent = (weeks) => `${(weeks / TOTAL) * 100}%`;

/* The five phases drawn to scale: solid = minimum duration, light = up to the maximum. */
export function ProjectTimeline() {
  const { t } = useLanguage();
  const phases = useContent().projectPhases;
  const reduced = useReducedMotion();
  return (
    <section className="on-ink section-y bg-navy text-white">
      <div className="shell">
        <SectionHeader title={t("De l'idée au lancement", "From idea to launch")} inverse>
          {t("Cinq phases, un calendrier clair. Voici le temps que prend chacune, à l'échelle.", "Five phases, one clear schedule. Here is how long each one takes, drawn to scale.")}
        </SectionHeader>

        <div className="mt-14 lg:mt-20">
          <div aria-hidden="true" className="hidden grid-cols-12 gap-x-8 pb-3 text-[0.9375rem] text-slate-inverse lg:grid">
            <span className="col-span-4">Phase</span>
            <div className="relative col-span-8 h-6">
              {ticks.map((week) => (
                <span key={week} className="absolute tabular-nums" style={{ left: percent(week - 1) }}>
                  {week === 1 ? t("Sem. 1", "Week 1") : week}
                </span>
              ))}
            </div>
          </div>

          <ol>
            {projectPhases.map(({ weeks }, index) => {
              const { title, description, duration } = phases[index];
              return (
              <li key={title} className="grid gap-x-8 gap-y-5 border-t border-line-inverse py-7 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-4">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-heading">{title}</h3>
                    <span className="shrink-0 text-[0.9375rem] text-slate-inverse lg:hidden">{duration}</span>
                  </div>
                  <p className="mt-1.5 text-slate-inverse">{description}</p>
                </div>
                <div className="relative h-7 lg:col-span-8 lg:h-12">
                  <motion.div
                    className="absolute inset-y-0 flex origin-left items-center"
                    style={{ left: percent(starts[index]), width: percent(weeks[1]) }}
                    initial={reduced ? false : { scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{ duration: 0.7, delay: index * 0.12, ease: [0.22, 0.8, 0.24, 1] }}
                  >
                    <span className="absolute inset-0 rounded-r-full bg-emerald/30" />
                    <span
                      className="absolute inset-y-0 left-0 rounded-r-full bg-emerald"
                      style={{ width: `${(weeks[0] / weeks[1]) * 100}%` }}
                    />
                  </motion.div>
                  <span
                    className="absolute top-1/2 hidden -translate-y-1/2 whitespace-nowrap text-[0.9375rem] lg:block"
                    style={
                      starts[index] + weeks[1] > TOTAL - 4
                        ? { right: percent(TOTAL - starts[index]), marginRight: "0.875rem" }
                        : { left: percent(starts[index] + weeks[1]), marginLeft: "0.875rem" }
                    }
                  >
                    {duration}
                  </span>
                </div>
              </li>
              );
            })}
          </ol>
          <p className="flex flex-wrap gap-x-8 gap-y-2 border-t border-line-inverse pt-5 text-[0.9375rem] text-slate-inverse">
            <span className="flex items-center gap-2.5"><span className="h-3 w-6 rounded-r-full bg-emerald" />{t("Durée minimale", "Minimum time")}</span>
            <span className="flex items-center gap-2.5"><span className="h-3 w-6 rounded-r-full bg-emerald/30" />{t("Jusqu'à la durée maximale", "Up to the maximum time")}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
