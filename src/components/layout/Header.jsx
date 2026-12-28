import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import logo from "@/assets/brand/sdv-horizontal-color.svg";
import logoReversed from "@/assets/brand/sdv-horizontal-reversed.svg";
import { Garland } from "@/components/theme/Garland";
import { Button } from "@/components/ui/Button";
import { useTheme } from "@/lib/theme";
import { useContent } from "@/lib/content";
import { useLanguage } from "@/lib/language";
import { cn } from "@/lib/utils";
import { LanguageSwitch } from "./LanguageSwitch";

const isCurrent = (pathname, to) =>
  pathname === to ||
  (to === "/accueil" && pathname === "/") ||
  (to === "/services" && pathname.startsWith("/service/"));

export function Header() {
  const { pathname } = useLocation();
  const { theme } = useTheme();
  const { t } = useLanguage();
  const { contact, navItems } = useContent();
  const [open, setOpen] = useState(false);
  const [menuTop, setMenuTop] = useState(0); // the bar sits lower while the line above it is visible
  const bar = useRef(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 768px)");
    const close = () => setOpen(false);
    const onKey = (event) => event.key === "Escape" && close();
    document.body.style.overflow = "hidden";
    desktop.addEventListener("change", close);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      desktop.removeEventListener("change", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40">
      <Garland id={theme.id} hidden={scrolled || open || (theme.opening && isCurrent(pathname, "/accueil"))} />
      <div ref={bar} className={cn("border-b bg-paper transition-colors duration-200", scrolled || open ? "border-line" : "border-transparent")}>
      <div className="shell-wide flex h-[72px] items-center gap-2 min-[24rem]:gap-3 md:gap-4 lg:gap-6 xl:grid xl:grid-cols-[1fr_auto_1fr]">
        <Link to="/accueil" onClick={() => setOpen(false)} aria-label={t("SenDev Vision, accueil", "SenDev Vision, home")} className="mr-auto shrink-0 xl:justify-self-start">
          <img src={theme.mode === "dark" ? logoReversed : logo} alt="" width="217" height="32" className="h-7 w-auto max-[24rem]:h-6 max-[21rem]:h-5 lg:h-8" />
        </Link>

        <nav aria-label={t("Navigation principale", "Main navigation")} className="hidden h-full items-center gap-7 overflow-y-clip md:flex lg:gap-8 xl:gap-12">
          {navItems.map(({ label, to }) => {
            const current = isCurrent(pathname, to);
            return (
              <Link
                key={to}
                to={to}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "group relative flex h-full items-center font-medium transition-colors duration-200",
                  current ? "text-ink" : "text-slate hover:text-ink"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "vee absolute left-1/2 top-0 size-3.5 -translate-x-1/2 transition-transform duration-300 ease-brand",
                    current ? "translate-y-0" : "-translate-y-full"
                  )}
                />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-4 xl:justify-self-end">
          <LanguageSwitch />
          <Button to="/contact" className="min-h-11 max-lg:hidden">{t("Démarrer un projet", "Start a project")}</Button>
        </div>
        <button
          type="button"
          onClick={() => {
            setMenuTop(bar.current.getBoundingClientRect().bottom);
            setOpen((value) => !value);
          }}
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? t("Fermer le menu", "Close the menu") : t("Ouvrir le menu", "Open the menu")}
          className="-mr-2 grid size-11 place-items-center md:hidden"
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>
      </div>

      {open && (
        <div id="menu-mobile" style={{ top: menuTop }} className="pop-in fixed inset-x-0 bottom-0 overflow-y-auto bg-paper md:hidden">
          <nav aria-label={t("Navigation mobile", "Mobile navigation")} className="shell flex min-h-full flex-col justify-between gap-10 py-6">
            <ul>
              {navItems.map(({ label, to }) => {
                const current = isCurrent(pathname, to);
                return (
                  <li key={to} className="border-b border-line">
                    <Link
                      to={to}
                      onClick={() => setOpen(false)}
                      aria-current={current ? "page" : undefined}
                      className="flex items-center justify-between py-4 text-[1.75rem] font-semibold tracking-tight"
                    >
                      {label}
                      {current && <span className="vee size-4" aria-hidden="true" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="space-y-5 pb-4">
              <Button to="/contact" onClick={() => setOpen(false)} className="w-full">{t("Démarrer un projet", "Start a project")}</Button>
              <p className="flex flex-col text-slate">
                <a href={contact.phoneHref} className="py-2">{contact.phone}</a>
                <a href={contact.emailHref} className="py-2">{contact.email}</a>
              </p>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
