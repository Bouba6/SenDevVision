import { Link } from "react-router-dom";
import { ArrowUp } from "lucide-react";
import logo from "@/assets/brand/sdv-horizontal-reversed.svg";
import { contact, navItems } from "@/data/site";
import { services } from "@/data/services";
import { useReducedMotion } from "@/lib/hooks";
import { useTheme } from "@/lib/theme";

const linkClasses = "inline-block py-1.5 text-slate-inverse transition-colors duration-200 hover:text-white";

export function Footer() {
  const reduced = useReducedMotion();
  const { theme } = useTheme();
  return (
    <footer className="on-ink bg-navy text-white">
      <div className="shell grid gap-x-8 gap-y-12 py-16 sm:grid-cols-2 lg:grid-cols-12 lg:py-20">
        <div className="sm:col-span-2 lg:col-span-5">
          <p className="max-w-md text-[clamp(1.5rem,1.2rem+1.1vw,2.125rem)] font-semibold leading-tight tracking-tight">
            Sites web, applications mobiles, solutions sur mesure, IA et cloud, conçus à Dakar.
          </p>
        </div>
        <nav aria-label="Pages" className="lg:col-span-2">
          <h2 className="mb-3 font-medium">Pages</h2>
          <ul>
            {navItems.map(({ label, to }) => (
              <li key={to}><Link to={to} className={linkClasses}>{label}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Services" className="lg:col-span-2">
          <h2 className="mb-3 font-medium">Services</h2>
          <ul>
            {services.map(({ id, title }) => (
              <li key={id}><Link to={`/service/${id}`} className={linkClasses}>{title}</Link></li>
            ))}
          </ul>
        </nav>
        <div className="lg:col-span-3">
          <h2 className="mb-3 font-medium">Contact</h2>
          <ul>
            <li><a href={contact.phoneHref} className={linkClasses}>{contact.phone}</a></li>
            <li><a href={contact.emailHref} className={linkClasses}>{contact.email}</a></li>
            <li className="py-1.5 text-slate-inverse">{contact.city}</li>
          </ul>
        </div>
      </div>
      <div className="shell pb-10 lg:pb-14">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-line-inverse py-5 text-[0.9375rem] text-slate-inverse">
          <p>© {new Date().getFullYear()} SenDevVision. Tous droits réservés.</p>
          {theme.id === "aid" && (
            <p lang="en">
              Ram: <a href="https://sketchfab.com/3d-models/the-white-sheep-3d-model-18882a0b90254c089560a3cf15ac13c3" target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-white">The White sheep 3d Model</a> by iRahulRajput,{" "}
              <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-white">CC BY 4.0</a>, modified
            </p>
          )}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" })}
            className="inline-flex min-h-11 items-center gap-2 transition-colors duration-200 hover:text-white"
          >
            Retour en haut <ArrowUp className="size-4" aria-hidden="true" />
          </button>
        </div>
        <img src={logo} alt="SenDevVision" width="705" height="104" className="mt-8 h-auto w-full lg:mt-12" />
      </div>
    </footer>
  );
}
