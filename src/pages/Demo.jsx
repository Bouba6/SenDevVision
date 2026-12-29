import { Suspense, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import logo from "@/assets/brand/sdv-horizontal-reversed.svg";
import { Button } from "@/components/ui/Button";
import { findPage } from "@/data/pages";
import { getService } from "@/data/services";
import { contactLink } from "@/data/site";
import { demos } from "@/demos";
import { useContent } from "@/lib/content";
import { useLanguage } from "@/lib/language";
import { cn } from "@/lib/utils";
import NotFound from "./NotFound";

/* A demo, over the whole screen, under a thin bar that leads back to the site. */
export default function DemoPage() {
  const { demoId } = useParams();
  const { language, t } = useLanguage();
  const texts = useContent().demos;
  const index = demos.findIndex(({ id }) => id === demoId);
  const demo = demos[index];

  useEffect(() => {
    const page = findPage(`/demo/${demoId}`);
    if (page) document.title = (language === "en" ? page.en : page).title;
  }, [demoId, language]);

  if (!demo) return <NotFound title={t("Cette démo n'existe pas", "This demo does not exist")} />;
  const { App } = demo;
  const { title } = texts[index];
  const app = <Suspense fallback={null}><App key={demo.id} /></Suspense>;

  return (
    <div className="flex h-dvh flex-col">
      <header className="on-ink z-10 flex min-h-14 flex-none items-center gap-3 bg-navy pl-2 pr-3 text-white md:min-h-16 md:gap-6 md:pl-4">
        <Link to="/demos" className="inline-flex min-h-11 items-center gap-2.5 rounded-control px-2 text-[0.9375rem] font-medium text-slate-inverse transition-colors hover:text-white">
          <ArrowLeft className="size-5" aria-hidden="true" />
          <span className="max-lg:hidden">{t("Toutes les démos", "All demos")}</span>
          <span className="min-[23rem]:hidden">{t("Démos", "Demos")}</span>
          <img src={logo} alt="SenDev Vision" width="211" height="32" className="h-5 w-auto max-[23rem]:hidden lg:hidden" />
        </Link>
        <nav aria-label={t("Changer de démo", "Switch demo")} className="mx-auto hidden h-16 gap-7 whitespace-nowrap lg:flex">
          {demos.map(({ id }, position) => (
            <Link
              key={id}
              to={`/demo/${id}`}
              aria-current={position === index ? "page" : undefined}
              className={cn("relative flex items-center text-[0.9375rem] font-medium transition-colors", position === index ? "text-white" : "text-slate-inverse hover:text-white")}
            >
              {position === index && <span aria-hidden="true" className="vee absolute left-1/2 top-0 size-3 -translate-x-1/2" />}
              {texts[position].title}
            </Link>
          ))}
        </nav>
        <Button to={contactLink(getService(demo.service).title)} variant="accent" className="min-h-11 whitespace-nowrap py-1.5 text-[0.9375rem] max-lg:ml-auto">
          {t("Je veux la mienne", "I want my own")}
        </Button>
      </header>
      <main className="relative min-h-0 flex-1">
        <h1 className="sr-only">{title}, {t("démonstration", "demo")}</h1>
        {app}
      </main>
      <p className="flex-none bg-navy px-4 py-1.5 text-center text-sm text-slate-inverse">
        {t("Exemple : clients, prix et chiffres inventés.", "Example: clients, prices and figures are made up.")}
      </p>
    </div>
  );
}
