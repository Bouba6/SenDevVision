import { lazy, Suspense, useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { ShapeDefs } from "@/components/ui/Shapes";
import { AudienceConsent } from "./AudienceConsent";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { useLanguage } from "@/lib/language";
import { findPage } from "@/data/pages";

/* Loaded only with a festive theme. */
const FestiveSky = lazy(() => import("@/components/theme/FestiveSky"));

export function Layout() {
  const { theme } = useTheme();
  const { language, t } = useLanguage();
  const { pathname } = useLocation();
  const initialPath = useRef(pathname);
  const navigated = useRef(false);
  if (pathname !== initialPath.current) navigated.current = true;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  /* Unknown addresses and the admin page name themselves, with usePageTitle. */
  useEffect(() => {
    const page = findPage(pathname);
    if (!page) return;
    const { title, description } = language === "en" ? page.en : page;
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [pathname, language]);

  const skipToContent = () => document.getElementById("contenu")?.focus();

  return (
    <div className="flex min-h-dvh flex-col">
      {theme.festive && <Suspense fallback={null}><FestiveSky key={theme.id} /></Suspense>}
      <ShapeDefs />
      {/* A button, not an anchor: it leaves the address alone. */}
      <button
        type="button"
        onClick={skipToContent}
        className="fixed left-4 top-0 z-50 -translate-y-full bg-navy px-5 py-3 font-medium text-white focus:translate-y-4"
      >
        {t("Aller au contenu", "Skip to content")}
      </button>
      <Header />
      <main id="contenu" tabIndex={-1} key={pathname} className={cn("flex-1 outline-none", navigated.current && "page-in", theme.festive && "max-lg:[&>:is(section,div):first-of-type]:border-t-[1.25rem] max-lg:[&>:is(section,div):first-of-type]:border-transparent")}>
        <Outlet />
      </main>
      <Footer />
      <AudienceConsent />
    </div>
  );
}
