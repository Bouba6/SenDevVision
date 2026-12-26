import { Button, TextLink } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { CallToAction } from "@/components/sections/CallToAction";
import { DakarGlobe } from "@/components/sections/DakarGlobe";
import { ProjectTimeline } from "@/components/sections/ProjectTimeline";
import { ServiceShowcase } from "@/components/sections/ServiceShowcase";
import { ValueMark } from "@/components/illustrations/ValueMark";
import { ServiceMosaic } from "@/components/sections/ServiceMosaic";
import { addedValues, heroPhrases } from "@/data/content";
import { useCycle, usePageTitle } from "@/lib/hooks";

function Hero() {
  const [phrase] = useCycle(heroPhrases.length, 3500);
  return (
    <section className="overflow-hidden">
      <div className="shell grid items-center gap-x-10 gap-y-12 pb-16 pt-10 lg:min-h-[min(calc(100dvh-72px),54rem)] lg:grid-cols-[9fr_11fr] lg:pb-14 lg:pt-6">
        <div>
          <h1 className="text-display">
            <span className="sr-only">
              Nous créons des sites web, des applications mobiles, des solutions digitales et des modèles d'IA.
            </span>
            <span aria-hidden="true">
              Nous créons des
              <span key={phrase} className="phrase-in block whitespace-nowrap">{heroPhrases[phrase]}</span>
            </span>
          </h1>
          <p className="mt-6 max-w-lg text-lead text-slate">
            Diplômés en génie logiciel, nous transformons vos idées les plus audacieuses en expériences
            digitales extraordinaires.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button to="/contact">Démarrer un projet</Button>
            <Button to="/services" variant="outline">Découvrir nos services</Button>
          </div>
        </div>
        <ServiceMosaic active={phrase} />
      </div>
    </section>
  );
}

function WhyUs() {
  return (
    <section className="section-y bg-mist">
      <div className="shell grid items-center gap-x-16 gap-y-12 lg:grid-cols-2">
        <DakarGlobe />
        <div>
          <h2 className="text-title">Portés par une vision, guidés par l'impact</h2>
          <p className="mt-6 text-lead text-slate">
            Nous combinons expertise technique, créativité débordante et passion authentique pour transformer
            vos idées en réalités exceptionnelles.
          </p>
          <p className="mt-4 text-lead text-slate">
            Chaque projet est une nouvelle aventure où nous investissons notre savoir-faire pour dépasser vos attentes.
          </p>
          <TextLink to="/apropos" className="mt-8 inline-block">Rencontrer l'équipe</TextLink>
        </div>
      </div>
    </section>
  );
}

function Values() {
  return (
    <section className="section-y">
      <div className="shell">
        <h2 className="text-title">Nos valeurs ajoutées</h2>
        <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:mt-16 lg:grid-cols-5 lg:gap-x-8">
          {addedValues.map(({ title, text }) => (
            <div key={title}>
              <dt className="text-heading font-semibold">
                <ValueMark name={title} className="mb-6 size-24 lg:size-32" />
                {title}
              </dt>
              <dd className="mt-2 text-slate">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export default function Home() {
  usePageTitle();
  return (
    <>
      <Hero />
      <WhyUs />
      <section className="section-y">
        <div className="shell">
          <SectionHeader title="Ce que nous construisons" className="mb-12" />
          <ServiceShowcase />
        </div>
      </section>
      <ProjectTimeline />
      <Values />
      <CallToAction title="Travaillons ensemble">
        Transformons vos idées en réalité numérique. L'intelligence artificielle et la créativité humaine
        s'unissent pour créer des expériences extraordinaires.
      </CallToAction>
    </>
  );
}
