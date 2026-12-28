import { Link } from "react-router-dom";
import { ArrowUp } from "lucide-react";
import { LogoSlot, LogoZoom } from "@/components/effects/LogoZoom";
import { useContent } from "@/lib/content";
import { useReducedMotion } from "@/lib/hooks";
import { useLanguage } from "@/lib/language";
import { AudienceLink } from "./AudienceConsent";

const row = "inline-flex min-h-11 items-center whitespace-nowrap transition-colors duration-200 hover:text-white";
const linkClasses = `${row} max-md:min-h-9 md:min-h-10`;
const contactClasses = "inline-flex min-h-10 items-center underline-offset-[6px] hover:underline";

const Title = ({ children }) => <h2 className="mb-1 font-medium text-white md:mb-2">{children}</h2>;

export function Footer() {
  const reduced = useReducedMotion();
  const { t } = useLanguage();
  const { contact, navItems, services } = useContent();
  const details = [
    { label: contact.email, href: contact.emailHref, note: contact.emailNote },
    { label: contact.phone, href: contact.phoneHref, note: contact.hours },
    { label: contact.city, note: contact.cityNote, wide: true },
  ];
  return (
    <footer className="on-ink bg-navy text-white">
      <LogoZoom>
        {/* The top padding clears the sticky header. */}
        <div className="shell flex flex-1 flex-col pt-24 md:pt-28 lg:pt-32">
          <div className="grid grid-cols-[1fr_auto] items-start gap-x-3 gap-y-5 text-slate-inverse md:gap-y-12 lg:grid-cols-[auto_1fr_auto_auto] lg:gap-x-[clamp(2.5rem,5vw,5rem)]">
            <LogoSlot part="symbol" className="w-[4.5rem] justify-self-end max-lg:order-1 md:w-44 lg:w-[min(38svh,24vw,22rem)]" />
            <div className="lg:flex lg:flex-col lg:self-stretch">
              <Title>Contact</Title>
              <address className="not-italic md:space-y-3 lg:flex lg:flex-1 lg:flex-col lg:justify-between lg:space-y-0">
                {details.map(({ label, href, note, wide }) => (
                  <div key={label} className={wide ? "max-md:hidden" : undefined}>
                    <p className="text-[1.0625rem] font-semibold leading-tight tracking-tight text-white max-[22.5rem]:text-[0.9375rem] md:text-[1.375rem]">
                      {href ? <a href={href} className={contactClasses}>{label}</a> : <span className="inline-flex min-h-10 items-center">{label}</span>}
                    </p>
                    <p className="text-[0.9375rem] leading-snug max-md:hidden">{note}</p>
                  </div>
                ))}
              </address>
            </div>
            <nav aria-label="Services" className="max-lg:order-2">
              <Title>Services</Title>
              <ul>
                {services.map(({ id, title }) => (
                  <li key={id}><Link to={`/service/${id}`} className={linkClasses}>{title}</Link></li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Pages" className="max-lg:order-3">
              <Title>Pages</Title>
              <ul>
                {navItems.map(({ label, to }) => (
                  <li key={to}><Link to={to} className={linkClasses}>{label}</Link></li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="mt-auto pt-6 md:pt-10">
            <div className="flex flex-wrap items-center gap-x-8 border-t border-line-inverse py-3 text-[0.9375rem] text-slate-inverse md:py-4">
              <p className="mr-auto">© {new Date().getFullYear()} SenDev Vision</p>
              <Link to="/confidentialite" className={row}>{t("Confidentialité", "Privacy")}</Link>
              <AudienceLink className={row} />
              <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" })} className={`${row} gap-2`}>
                {t("Retour en haut", "Back to top")} <ArrowUp className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
        {/* As wide as the screen, past the column of the page. */}
        <div className="px-[clamp(1.25rem,2vw,2.5rem)] pb-5 pt-2 lg:pt-4">
          <LogoSlot part="name" className="w-full" />
        </div>
      </LogoZoom>
    </footer>
  );
}
