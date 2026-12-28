import { useState } from "react";
import { Toaster } from "react-hot-toast";
import { Accordion } from "@/components/ui/Accordion";
import { CopyButton } from "@/components/ui/CopyButton";
import { ContactForm } from "@/components/sections/ContactForm";
import { useContent } from "@/lib/content";
import { useLanguage } from "@/lib/language";
import { usePageTitle } from "@/lib/hooks";
import { cn } from "@/lib/utils";

function Map() {
  const { t } = useLanguage();
  const { contact } = useContent();
  const [loaded, setLoaded] = useState(false);
  return (
    <div className={cn("h-[22rem] bg-haze lg:h-[28rem]", !loaded && "skeleton")}>
      <iframe
        src={contact.mapSrc}
        title={t("Carte : Groupe ISM Dakar", "Map: Groupe ISM Dakar")}
        loading="lazy"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        onLoad={() => setLoaded(true)}
        className={cn("size-full border-0 transition-opacity duration-500 dark:hue-rotate-180 dark:invert-[.9]", loaded ? "opacity-100" : "opacity-0")}
      />
    </div>
  );
}

export default function ContactPage() {
  usePageTitle("Contact");
  const { t } = useLanguage();
  const { contact, faq } = useContent();
  const details = [
    { label: t("Téléphone", "Phone"), value: contact.phone, href: contact.phoneHref, note: contact.hours, copy: t("Copier le numéro", "Copy the number") },
    { label: t("E-mail", "Email"), value: contact.email, href: contact.emailHref, note: contact.emailNote, copy: t("Copier l'adresse e-mail", "Copy the email address") },
    { label: t("Localisation", "Location"), value: contact.city, note: contact.cityNote },
  ];
  return (
    <>
      <Toaster
        position="top-center"
        containerStyle={{ top: 88 }}
        toastOptions={{
          style: { background: "#0B1530", color: "#fff", borderRadius: 4, padding: "12px 16px" },
          success: { iconTheme: { primary: "#10B981", secondary: "#0B1530" } },
          error: { duration: 6000, iconTheme: { primary: "#F97066", secondary: "#0B1530" } },
        }}
      />
      <section className="bg-mist">
        <div className="shell grid gap-x-8 gap-y-12 pb-16 pt-10 lg:grid-cols-12 lg:pb-24 lg:pt-20">
          <div className="lg:col-span-5">
            <h1 className="text-display">{t("Démarrons votre projet", "Let's start your project")}</h1>
            <p className="mt-5 max-w-md text-lead text-slate">
              {t("Besoin d'aide\u00a0? Notre équipe est là pour vous accompagner.", "Need help? Our team is here to support you.")}
            </p>
            <dl className="mt-10 max-w-md border-b border-line">
              {details.map(({ label, value, href, note, copy }) => (
                <div key={label} className="relative border-t border-line py-5">
                  <dt className="text-[0.9375rem] text-slate">{label}</dt>
                  <dd className="mt-1 text-lead font-medium">
                    {href ? <a href={href} className="transition-colors hover:text-emerald-deep">{value}</a> : value}
                  </dd>
                  <dd className="text-[0.9375rem] text-slate">{note}</dd>
                  {copy && <dd className="absolute right-0 top-4"><CopyButton value={value} label={copy} /></dd>}
                </div>
              ))}
            </dl>
          </div>
          <div className="border border-line bg-paper p-5 sm:p-9 lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </section>
      <section className="section-y">
        <div className="shell grid gap-x-8 gap-y-10 lg:grid-cols-12">
          <h2 className="text-title lg:sticky lg:top-32 lg:col-span-5 lg:self-start">{t("Avant de nous écrire", "Before you write to us")}</h2>
          <div className="lg:col-span-7"><Accordion items={faq} /></div>
        </div>
      </section>
      <Map />
    </>
  );
}
