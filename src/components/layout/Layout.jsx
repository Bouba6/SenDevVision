import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { ShapeDefs } from "@/components/ui/Shapes";
import { Footer } from "./Footer";
import { Header } from "./Header";

export function Layout() {
  const { pathname } = useLocation();
  const initialPath = useRef(pathname);
  const navigated = useRef(false);
  if (pathname !== initialPath.current) navigated.current = true;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const skipToContent = () => document.getElementById("contenu")?.focus();

  return (
    <div className="flex min-h-dvh flex-col">
      <ShapeDefs />
      {/* A button, not an anchor: the hash belongs to the router. */}
      <button
        type="button"
        onClick={skipToContent}
        className="fixed left-4 top-0 z-50 -translate-y-full bg-ink px-5 py-3 font-medium text-white focus:translate-y-4"
      >
        Aller au contenu
      </button>
      <Header />
      <main id="contenu" tabIndex={-1} key={pathname} className={cn("flex-1 outline-none", navigated.current && "page-in")}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
