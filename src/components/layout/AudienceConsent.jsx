// Adapted from Cookie Consent by Hirael <https://hirael.com/blocks/widgets/cookie-consent>
// MIT · Mohammad Shehadeh · https://github.com/MohammadShehadeh/hirael
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Cookie, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { applyChoice, askable, savedChoice, saveChoice, trackEvent, trackPage } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language";

const reopen = "sdv:audience";
const ease = [0.22, 0.8, 0.24, 1];

/* In the footer, to change one's mind at any time. */
export function AudienceLink({ className }) {
  const { t } = useLanguage();
  if (!askable) return null;
  return <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(reopen))}>{t("Gérer les cookies", "Manage cookies")}</button>;
}

function Category({ id, title, body, children }) {
  return (
    <div className="p-3.5">
      <div className="flex min-h-6 items-center justify-between gap-4">
        <h3 id={id} className="font-medium leading-tight">{title}</h3>
        {children}
      </div>
      <p className="mt-1.5 text-sm leading-normal text-slate">{body}</p>
    </div>
  );
}

function Categories({ audience, setAudience }) {
  const { t } = useLanguage();
  return (
    <div className="mt-4 divide-y divide-line rounded-md border border-line">
      <Category title={t("Nécessaires", "Necessary")} body={t("Retiennent votre réponse, la langue et le mode clair ou sombre. Rien n'est transmis à un tiers.", "Remember your answer, the language and light or dark mode. Nothing is shared with third parties.")}>
        <span className="shrink-0 text-sm text-slate">{t("Toujours actifs", "Always on")}</span>
      </Category>
      <Category id="cookies-audience" title={t("Mesure d'audience", "Audience measurement")} body={t("Google Analytics nous montre les pages vues, le pays et le type d'appareil. Jamais utilisé pour la publicité. Conservés 13 mois au plus.", "Google Analytics shows us page views, country and device type. Never used for advertising. Kept for 13 months at most.")}>
        <button
          type="button"
          role="switch"
          aria-checked={audience}
          aria-labelledby="cookies-audience"
          onClick={() => setAudience(!audience)}
          className={cn("relative h-6 w-11 shrink-0 rounded-full border transition-colors duration-200 after:absolute after:-inset-2.5", audience ? "border-emerald bg-emerald" : "border-slate bg-transparent")}
        >
          <span className={cn("absolute left-1 top-1/2 size-3.5 -translate-y-1/2 rounded-full transition-transform duration-200", audience ? "translate-x-5 bg-on-accent" : "bg-slate")} />
        </button>
      </Category>
    </div>
  );
}

/* A small card that leaves the page usable. Refusing is as easy as accepting: same button, same place.
   Measuring is off until switched on. `onClose` exists only once an answer has been given. */
function ConsentCard({ choice, onAnswer, onClose }) {
  const { t } = useLanguage();
  const card = useRef(null);
  const [detailed, setDetailed] = useState(Boolean(onClose));
  const [audience, setAudience] = useState(choice === "yes");

  /* Reopened from the footer: the keyboard goes to the card, then back to the link. */
  const asked = Boolean(onClose);
  useEffect(() => {
    if (!asked) return;
    const origin = document.activeElement;
    card.current.focus({ preventScroll: true });
    return () => origin?.focus?.({ preventScroll: true });
  }, [asked]);

  const onKeyDown = (event) => {
    if (event.key !== "Escape") return;
    if (onClose) onClose();
    else setDetailed(false);
  };

  return (
    <motion.section
      ref={card}
      role="dialog"
      aria-labelledby="audience-title"
      tabIndex={-1}
      onKeyDown={onKeyDown}
      className="audience fixed bottom-4 left-4 z-40 lg:left-auto lg:right-4 max-h-[calc(100dvh-6rem)] w-[calc(100%-2rem)] max-w-[25rem] overflow-y-auto overscroll-contain rounded-lg border border-line bg-paper p-5 text-ink shadow-float outline-none [[data-mode=dark]_&]:border-line-strong/50 [[data-mode=dark]_&]:bg-navy"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16, transition: { duration: 0.18 } }}
      transition={{ duration: 0.4, ease }}
    >
      <div className="flex min-h-6 items-center gap-2.5">
        <Cookie className="size-5 shrink-0 text-emerald-deep" aria-hidden="true" />
        <h2 id="audience-title" className="flex-1 text-lead font-semibold leading-tight">{t("Votre vie privée compte", "Your privacy matters")}</h2>
        {onClose && (
          <button type="button" onClick={onClose} aria-label={t("Fermer", "Close")} className="-m-2.5 grid size-11 shrink-0 place-items-center text-slate transition-colors hover:text-ink">
            <X className="size-5" aria-hidden="true" />
          </button>
        )}
      </div>
      <p className="mt-2 text-[0.9375rem] leading-normal text-slate">
        {t("Nous aimerions utiliser des cookies de mesure d'audience pour améliorer ce site. Ils ne sont déposés qu'avec votre accord.", "We would like to use audience measurement cookies to improve this site. They are only set with your consent.")} <Link to="/confidentialite" onClick={onClose} className="text-ink underline underline-offset-4">{t("Politique de confidentialité", "Privacy policy")}</Link>
      </p>
      <AnimatePresence initial={false}>
        {detailed && (
          <motion.div key="categories" className="overflow-hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }}>
            <Categories audience={audience} setAudience={setAudience} />
          </motion.div>
        )}
      </AnimatePresence>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <Button onClick={() => onAnswer("no")} className="whitespace-nowrap px-3 text-[0.9375rem]">{t("Tout refuser", "Reject all")}</Button>
        <Button onClick={() => onAnswer("yes")} className="whitespace-nowrap px-3 text-[0.9375rem]">{t("Tout accepter", "Accept all")}</Button>
        {detailed ? (
          <Button variant="outline" onClick={() => onAnswer(audience ? "yes" : "no")} className="col-span-2 text-[0.9375rem]">{t("Enregistrer mes choix", "Save my choices")}</Button>
        ) : (
          <button type="button" aria-expanded={false} onClick={() => setDetailed(true)} className="col-span-2 -mb-2 min-h-11 text-[0.9375rem] font-medium underline-offset-4 hover:underline">{t("Personnaliser", "Customise")}</button>
        )}
      </div>
    </motion.section>
  );
}

/* Asks before measuring, and waits for the end of a festive opening. */
export function AudienceConsent() {
  const { pathname } = useLocation();
  const [choice, setChoice] = useState(savedChoice);
  const [reopened, setReopened] = useState(false);

  useEffect(() => {
    applyChoice(choice);
    trackPage(pathname);
  }, [choice, pathname]);

  useEffect(() => {
    if (!askable) return;
    const onReopen = () => setReopened(true);
    const onClick = ({ target }) => {
      const link = target.closest?.("a[href^='tel:'], a[href^='mailto:']");
      if (link) trackEvent("contact", { method: link.protocol === "tel:" ? "phone" : "email" });
    };
    window.addEventListener(reopen, onReopen);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener(reopen, onReopen);
      document.removeEventListener("click", onClick);
    };
  }, []);

  if (!askable) return null;
  const close = () => setReopened(false);
  const answer = (value) => {
    close();
    saveChoice(value);
    setChoice(value);
  };

  return (
    <AnimatePresence>
      {(choice === null || reopened) && <ConsentCard key="consent" choice={choice} onAnswer={answer} onClose={choice === null ? undefined : close} />}
    </AnimatePresence>
  );
}
