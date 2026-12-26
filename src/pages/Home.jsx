import { lazy, Suspense } from "react";
import { Button, TextLink } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { CallToAction } from "@/components/sections/CallToAction";
import { ProjectTimeline } from "@/components/sections/ProjectTimeline";
import { ServiceShowcase } from "@/components/sections/ServiceShowcase";
import { ValueMark } from "@/components/illustrations/ValueMark";
import { ServiceOrbit } from "@/components/sections/ServiceOrbit";
import { ServiceMosaic } from "@/components/sections/ServiceMosaic";
import { CarRapide } from "@/components/theme/CarRapide";
import { addedValues, heroPhrases } from "@/data/content";
import { useCycle, usePageTitle } from "@/lib/hooks";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

/* Christmas and New Year open on the logo wearing a hat. The space is kept while it loads. */
const FestiveOpening = lazy(() => import("@/components/theme/FestiveOpening"));
/* The everyday opening, also for Korité and Tabaski: a 3D ram. */
const AidOpening = lazy(() => import("@/components/aid/AidOpening"));

function Hero() {
  const { theme, greeting } = useTheme();
  const [phrase] = useCycle(heroPhrases.length, 3500);
  return (
    <section className="relative overflow-hidden">
      <div
        className={cn(
          "shell grid items-center gap-x-10 gap-y-12 lg:min-h-[min(calc(100dvh-72px),54rem)] lg:grid-cols-[9fr_11fr]",
          theme.festive ? "pb-28 pt-16 lg:pb-24 lg:pt-14" : "pb-16 pt-10 lg:pb-14 lg:pt-6"
        )}
      >
        <div>
          {greeting && !theme.opening && (
            <p className="mb-5 flex items-center gap-3 text-lead font-semibold">
              <span className="vee size-4" aria-hidden="true" /> {greeting}
            </p>
          )}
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
      <CarRapide />
    </section>
  );
}

function WhyUs() {
  return (
    <section className="on-ink section-y overflow-hidden bg-navy text-white">
      <div className="shell grid gap-x-16 gap-y-6 lg:grid-cols-2">
        <h2 className="text-title">Portés par une vision, guidés par l'impact</h2>
        <div>
          <p className="text-lead text-slate-inverse">
            Nous combinons expertise technique, créativité débordante et passion authentique pour transformer
            vos idées en réalités exceptionnelles.
          </p>
          <TextLink to="/apropos" className="mt-6 inline-block">Rencontrer l'équipe</TextLink>
        </div>
      </div>
      <div className="mt-8 lg:mt-10"><ServiceOrbit /></div>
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
  const { theme } = useTheme();
  const Opening = theme.id === "aid" ? AidOpening : FestiveOpening;
  return (
    <>
      {theme.opening ? (
        <Suspense fallback={<div className="min-h-dvh" />}><Opening><Hero /></Opening></Suspense>
      ) : (
        <Hero />
      )}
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
