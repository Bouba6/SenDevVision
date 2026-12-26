import { TextReveal } from "@/components/effects/TextReveal";
import { AfricaMap } from "@/components/illustrations/AfricaMap";
import { AboutScene } from "@/components/illustrations/StudioScene";
import { ValueMark } from "@/components/illustrations/ValueMark";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { CallToAction } from "@/components/sections/CallToAction";
import { TeamGrid } from "@/components/sections/TeamGrid";
import { aboutTabs, vision } from "@/data/content";
import { usePageTitle } from "@/lib/hooks";

export default function AboutPage() {
  usePageTitle("À propos");
  return (
    <>
      <section className="shell grid items-end gap-x-8 gap-y-6 pb-14 pt-10 lg:grid-cols-12 lg:pb-20 lg:pt-20">
        <h1 className="text-display lg:col-span-7">Sept développeurs, une aventure née à l'école</h1>
        <p className="text-lead text-slate lg:col-span-5">
          Nous transformons les intelligences en expériences extraordinaires qui redéfinissent les standards de
          demain. Sélectionnez un portrait pour faire connaissance.
        </p>
      </section>

      <section className="shell pb-[clamp(4rem,8.5vw,7.5rem)]">
        <h2 className="sr-only">L'équipe</h2>
        <TeamGrid />
      </section>

      <section className="section-y on-ink bg-navy text-white">
        <div className="shell grid items-center gap-x-8 gap-y-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-lead text-emerald">Notre vision</h2>
            <TextReveal className="mt-6">{vision.statement}</TextReveal>
            <p className="mt-10 max-w-xl text-lead text-slate-inverse">{vision.text}</p>
          </div>
          <AfricaMap className="mx-auto max-w-md lg:col-span-5 lg:max-w-none" />
        </div>
      </section>

      <section className="section-y bg-mist">
        <div className="shell">
          <h2 className="text-title mb-8">Ce qui nous guide</h2>
          <Tabs items={aboutTabs} label="Histoire, mission et valeurs">
            {({ id, text, values }) => (
              <div className="lg:min-h-56">
                {text && (
                  <div className="grid items-center gap-x-8 gap-y-10 lg:grid-cols-12">
                    <p className="text-[clamp(1.25rem,1.1rem+0.7vw,1.625rem)] leading-normal lg:col-span-6">{text}</p>
                    <AboutScene id={id} className="lg:col-span-5 lg:col-start-8" />
                  </div>
                )}
                {values && (
                  <dl className="grid gap-x-12 gap-y-9 sm:grid-cols-2">
                    {values.map(({ title, text: valueText }) => (
                      <div key={title} className="grid grid-cols-[4.5rem_1fr] gap-x-6">
                        <ValueMark name={title} className="row-span-2 size-18" />
                        <dt className="text-heading font-semibold">{title}</dt>
                        <dd className="mt-2 max-w-md text-slate">{valueText}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            )}
          </Tabs>
        </div>
      </section>

      <div className="pt-[clamp(4rem,8.5vw,7.5rem)]">
        <CallToAction title="Ensemble, nous bâtissons l'avenir" actions={<Button to="/contact">Nous contacter</Button>}>
          Chaque membre de l'équipe apporte son expertise unique à votre projet.
        </CallToAction>
      </div>
    </>
  );
}
