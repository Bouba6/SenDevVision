import { useRef, useState } from "react";
import { useInView } from "framer-motion";
import { TextReveal } from "@/components/effects/TextReveal";
import { AfricaMap } from "@/components/illustrations/AfricaMap";
import { ValueMark } from "@/components/illustrations/ValueMark";
import { GuidePhoto } from "@/components/sections/GuidePhoto";
import { LogoCall } from "@/components/sections/LogoCall";
import { TeamGrid } from "@/components/sections/TeamGrid";
import { TeamHero } from "@/components/sections/TeamHero";
import { TeamLogo } from "@/components/sections/TeamLogo";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { logo } from "@/data/site";
import { useContent } from "@/lib/content";
import { useLanguage } from "@/lib/language";
import { useReducedMotion } from "@/lib/hooks";
import { useTeam } from "@/lib/teamChanges";

export default function AboutPage() {
  const { t } = useLanguage();
  const { aboutTabs, vision } = useContent();
  const team = useTeam();
  const reduced = useReducedMotion();
  const [profile, setProfile] = useState(null);
  const meet = useRef(null);
  const guide = useRef(null);
  const guideSeen = useInView(guide, { once: true, amount: 0.4 });

  return (
    <>
      <TeamHero
        team={team}
        onSelect={setProfile}
        onMeet={() => meet.current.scrollIntoView({ behavior: reduced ? "auto" : "smooth" })}
      />

      <section ref={meet} className="section-y scroll-mt-10">
        <div className="shell">
          <h2 className="text-title mb-10 lg:mb-14">{t("Rencontrez l'équipe", "Meet the team")}</h2>
          <TeamGrid team={team} index={profile} setIndex={setProfile} />
        </div>
      </section>

      <section className="section-y on-ink bg-navy text-white">
        <div className="shell grid items-center gap-x-8 gap-y-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-lead text-emerald">{t("Notre vision", "Our vision")}</h2>
            <TextReveal className="mt-6">{vision.statement}</TextReveal>
            <p className="mt-10 max-w-xl text-lead text-slate-inverse">{vision.text}</p>
          </div>
          <AfricaMap className="mx-auto max-w-md lg:col-span-5 lg:max-w-none" />
        </div>
      </section>

      <section ref={guide} data-held={!guideSeen} className="section-y overflow-x-clip bg-mist">
        <div className="shell">
          <h2 className="text-title mb-6 lg:mb-8">{t("Ce qui nous guide", "What guides us")}</h2>
          <Tabs items={aboutTabs} label={t("Histoire, mission et valeurs", "Story, mission and values")}>
            {({ id, text, values }) => (
              <div className="lg:min-h-80">
                {text && (
                  <div className="grid items-center gap-x-8 gap-y-10 lg:grid-cols-12">
                    <p className="text-[clamp(1.25rem,1.1rem+0.7vw,1.625rem)] leading-normal lg:col-span-6">{text}</p>
                    {id === "histoire" ? <TeamLogo team={team} className="lg:col-span-6" /> : <GuidePhoto className="lg:col-span-6" />}
                  </div>
                )}
                {values && (
                  <dl className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
                    {values.map(({ title, text: valueText }, index) => (
                      <div key={title} className="scene-rise" style={{ animationDelay: `${index * 0.09}s` }}>
                        <dt className="text-heading font-semibold">
                          <ValueMark name={title} className="mb-6 size-24 lg:size-32" />
                          {title}
                        </dt>
                        <dd className="mt-2 text-slate">{valueText}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            )}
          </Tabs>
        </div>
      </section>

      {/* A real picture file, which Google Images can list. */}
      <section className="section-y">
        <div className="shell grid items-center gap-x-8 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="text-title">{t("Notre logo", "Our logo")}</h2>
            <p className="mt-5 max-w-md text-lead text-slate">
              {t("Vous parlez de SenDev Vision ? Prenez ce fichier, sans le modifier.", "Writing about SenDev Vision? Use this file as it is.")}
            </p>
            <Button href={logo.src} download variant="outline" className="mt-7">
              {t("Télécharger le logo (PNG)", "Download the logo (PNG)")}
            </Button>
          </div>
          <img {...logo} alt="Logo SenDev Vision" loading="lazy" className="h-auto w-full rounded-lg border border-line lg:col-span-7" />
        </div>
      </section>

      <LogoCall
        title={t("Ensemble, nous bâtissons l'avenir", "Together, we build the future")}
        actions={
          <>
            <Button to="/contact">{t("Nous contacter", "Contact us")}</Button>
            <Button to="/services" variant="outline-dark">{t("Découvrir nos services", "Explore our services")}</Button>
          </>
        }
      >
        {t("Chaque membre de l'équipe apporte son expertise unique à votre projet.", "Each member of the team brings unique expertise to your project.")}
      </LogoCall>
    </>
  );
}
