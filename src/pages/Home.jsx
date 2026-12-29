import { lazy, Suspense } from "react";
import { Button, TextLink } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { LaunchCall } from "@/components/sections/LaunchCall";
import { ProjectTimeline } from "@/components/sections/ProjectTimeline";
import { ProjectShowcase } from "@/components/sections/ProjectShowcase";
import { ServiceList } from "@/components/sections/ServiceList";
import { ServiceOrbit } from "@/components/sections/ServiceOrbit";
import { ServiceMosaic } from "@/components/sections/ServiceMosaic";
import { CarRapide } from "@/components/theme/CarRapide";
import { useContent } from "@/lib/content";
import { useLanguage } from "@/lib/language";
import { useCycle } from "@/lib/hooks";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

/* Christmas, New Year, Korité and Tabaski open on the logo wearing a hat, or horns. The space is kept while it loads. */
const FestiveOpening = lazy(() => import("@/components/theme/FestiveOpening"));

function Hero() {
  const { theme, greeting } = useTheme();
  const { t } = useLanguage();
  const { heroPhrases } = useContent();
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
              {t(
                "Nous créons des sites web, des applications mobiles, des solutions digitales et des modèles d'IA.",
                "We build websites, mobile apps, digital solutions and AI models."
              )}
            </span>
            <span aria-hidden="true">
              {t("Nous créons des", "We build")}
              <span key={phrase} className="phrase-in block whitespace-nowrap">{heroPhrases[phrase]}</span>
            </span>
          </h1>
          <p className="mt-6 max-w-lg text-lead text-slate">
            {t(
              "Diplômés en génie logiciel, nous transformons vos idées les plus audacieuses en expériences digitales extraordinaires.",
              "Software engineering graduates, we turn your boldest ideas into extraordinary digital experiences."
            )}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button to="/contact">{t("Démarrer un projet", "Start a project")}</Button>
            <Button to="/services" variant="outline">{t("Découvrir nos services", "Explore our services")}</Button>
          </div>
        </div>
        <ServiceMosaic active={phrase} />
      </div>
      <CarRapide />
    </section>
  );
}

function WhyUs() {
  const { t } = useLanguage();
  return (
    <section className="on-ink section-y overflow-hidden bg-navy text-white">
      <div className="shell grid gap-x-16 gap-y-6 lg:grid-cols-2">
        <h2 className="text-title">{t("Portés par une vision, guidés par l'impact", "Driven by a vision, guided by impact")}</h2>
        <div>
          <p className="text-lead text-slate-inverse">
            {t(
              "Nous combinons expertise technique, créativité débordante et passion authentique pour transformer vos idées en réalités exceptionnelles.",
              "We combine technical expertise, abundant creativity and genuine passion to turn your ideas into something exceptional."
            )}
          </p>
          <TextLink to="/apropos" className="mt-6 inline-block">{t("Rencontrer l'équipe", "Meet the team")}</TextLink>
        </div>
      </div>
      <div className="mt-8 lg:mt-10"><ServiceOrbit /></div>
    </section>
  );
}

function Values() {
  const { t } = useLanguage();
  const { addedValues } = useContent();
  return (
    <section className="section-y">
      <div className="shell">
        <h2 className="text-title">{t("Nos valeurs ajoutées", "What sets us apart")}</h2>
        <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-8">
          {addedValues.map(({ title, text }) => (
            <div key={title}>
              <dt className="text-heading font-semibold">{title}</dt>
              <dd className="mt-2 text-slate">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export default function Home() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  return (
    <>
      {theme.opening ? (
        <Suspense fallback={<div className="min-h-dvh" />}><FestiveOpening><Hero /></FestiveOpening></Suspense>
      ) : (
        <Hero />
      )}
      <WhyUs />
      <section className="section-y">
        <div className="shell">
          <SectionHeader title={t("Des logiciels faits pour votre métier", "Software made for your business")} className="mb-12 lg:mb-16">
            {t(
              "Voici deux outils de gestion que nous avons créés. Les données affichées sont fictives.",
              "Here are two management tools we have built. The data shown is fictional."
            )}
          </SectionHeader>
          <ProjectShowcase />
          <div className="mt-[clamp(3.5rem,7vw,6rem)] flex flex-wrap items-center justify-between gap-x-12 gap-y-6 border-t border-line pt-8 lg:pt-10">
            <p className="max-w-xl text-heading font-semibold">
              {t("Au moins trois clients nous ont déjà confié leur projet.", "At least three clients have already trusted us with their project.")}
            </p>
            <Button to="/contact">{t("Parler de votre projet", "Talk about your project")}</Button>
          </div>
        </div>
      </section>
      <section className="pb-[clamp(4rem,8.5vw,7.5rem)]">
        <div className="shell">
          <SectionHeader title={t("Ce que nous construisons", "What we build")} className="mb-10" />
          <ServiceList />
        </div>
      </section>
      <ProjectTimeline />
      <Values />
      <LaunchCall>
        {t(
          "Transformons vos idées en réalité numérique. L'intelligence artificielle et la créativité humaine s'unissent pour créer des expériences extraordinaires.",
          "Let's turn your ideas into digital reality. Artificial intelligence and human creativity come together to create extraordinary experiences."
        )}
      </LaunchCall>
    </>
  );
}
