import { Tabs } from "@/components/ui/Tabs";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TextLink } from "@/components/ui/Button";
import { demos } from "@/demos";
import { useContent } from "@/lib/content";
import { useLanguage } from "@/lib/language";
import { DemoStage } from "./DemoStage";

/* Home page: the four demos, one at a time, playing by themselves. */
export function DemoTabs() {
  const { t } = useLanguage();
  const texts = useContent().demos;
  const items = demos.map((demo, index) => ({ ...demo, ...texts[index], label: texts[index].title }));
  return (
    <section className="section-y bg-mist">
      <div className="shell">
        <SectionHeader title={t("Essayez par vous-même", "Try it for yourself")} className="mb-8">
          {t(
            "Quatre applications complètes, à prendre en main tout de suite, sans compte. La vôtre portera vos couleurs et vos règles.",
            "Four complete applications to try right now, no account needed. Yours will carry your colors and your rules."
          )}
        </SectionHeader>
        <Tabs items={items} label={t("Applications à essayer", "Applications to try")}>
          {(demo) => (
            <div className="grid gap-x-12 gap-y-7 lg:grid-cols-12">
              <div className="lg:order-2 lg:col-span-3">
                <h3 className="text-title">{demo.title}</h3>
                <p className="mt-4 text-slate">{demo.text}</p>
                <TextLink to="/demos" className="mt-6 inline-block max-lg:hidden">{t("Voir toutes les démos", "See all the demos")}</TextLink>
              </div>
              <DemoStage demo={demo} title={demo.title} className="min-w-0 lg:col-span-9" />
            </div>
          )}
        </Tabs>
      </div>
    </section>
  );
}
