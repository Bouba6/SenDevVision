import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { applyChoice, measurable, savedChoice, saveChoice, trackEvent, trackPage } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const reopen = "sdv:audience";
const compact = "whitespace-nowrap max-sm:px-3"; // two buttons side by side on the smallest phones

/* In the footer, to change one's mind at any time. */
export function AudienceLink({ className }) {
  if (!measurable) return null;
  return <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(reopen))}>Gérer les cookies</button>;
}

function Category({ id, title, body, children }) {
  return (
    <div className="border-t border-line py-5">
      <div className="flex min-h-7 items-center justify-between gap-6">
        <h3 id={id} className="text-lead font-medium">{title}</h3>
        {children}
      </div>
      <p className="mt-2 text-[0.9375rem] leading-normal text-slate">{body}</p>
    </div>
  );
}

/* Refusing is as easy as accepting: same button, same place. Measuring is off until switched on. */
function Preferences({ measured, onAnswer }) {
  const [audience, setAudience] = useState(measured);
  return (
    <div className="p-6 sm:p-8">
      <h2 id="cookies-title" className="pr-10 text-heading font-semibold">Gérer les cookies</h2>
      <p className="mb-6 mt-2.5 leading-relaxed text-slate">
        Choisissez ce que vous acceptez. Le site fonctionne de la même façon dans tous les cas. <Link to="/confidentialite" onClick={() => onAnswer(null)} className="text-ink underline underline-offset-4">Politique de confidentialité</Link>
      </p>
      <Category title="Nécessaires" body="Retiennent votre réponse et le mode clair ou sombre. Rien n'est transmis à un tiers.">
        <span className="shrink-0 text-[0.9375rem] text-slate">Toujours actifs</span>
      </Category>
      <Category id="cookies-audience" title="Mesure d'audience" body="Google Analytics nous montre les pages vues, le pays et le type d'appareil. Jamais utilisé pour la publicité. Conservés 13 mois au plus.">
        <button
          type="button"
          role="switch"
          aria-checked={audience}
          aria-labelledby="cookies-audience"
          onClick={() => setAudience(!audience)}
          className={cn("relative h-7 w-12 shrink-0 rounded-full border transition-colors duration-200 after:absolute after:-inset-2", audience ? "border-emerald bg-emerald" : "border-slate bg-transparent")}
        >
          <span className={cn("absolute left-1 top-1/2 size-[1.125rem] -translate-y-1/2 rounded-full transition-transform duration-200", audience ? "translate-x-5 bg-on-accent" : "bg-slate")} />
        </button>
      </Category>
      <div className="grid grid-cols-2 gap-3 border-t border-line pt-6">
        <Button variant="outline" onClick={() => onAnswer("no")} className={compact}>Tout refuser</Button>
        <Button variant="outline" onClick={() => onAnswer("yes")} className={compact}>Tout accepter</Button>
        <Button onClick={() => onAnswer(audience ? "yes" : "no")} className="col-span-2">Enregistrer mes choix</Button>
      </div>
    </div>
  );
}

/* Asks before measuring. It does not block the page, and waits for the end of a festive opening. */
export function AudienceConsent() {
  const { pathname } = useLocation();
  const [choice, setChoice] = useState(savedChoice);
  const [choosing, setChoosing] = useState(false);

  useEffect(() => {
    applyChoice(choice);
    trackPage(pathname);
  }, [choice, pathname]);

  useEffect(() => {
    if (!measurable) return;
    const onReopen = () => setChoosing(true);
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

  if (!measurable) return null;
  const answer = (value) => {
    setChoosing(false);
    if (!value) return;
    saveChoice(value);
    setChoice(value);
  };

  return (
    <>
      {/* Sticky, not fixed: at the end of the page it sits below the footer instead of covering it. */}
      {choice === null && (
        <motion.section
          aria-labelledby="audience-title"
          className="audience on-ink sticky bottom-0 z-40 border-t border-line-inverse bg-navy text-white"
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 0.8, 0.24, 1] }}
        >
          <div className="shell flex flex-col gap-x-12 gap-y-5 py-5 lg:flex-row lg:items-center lg:justify-between lg:py-6">
            <div className="max-w-2xl">
              <h2 id="audience-title" className="text-lead font-semibold">Votre vie privée compte</h2>
              <p className="mt-1.5 text-[0.9375rem] leading-normal text-slate-inverse">
                Nous aimerions utiliser des cookies de mesure d'audience pour améliorer ce site. Ils ne sont déposés qu'avec votre accord. <Link to="/confidentialite" className="text-white underline underline-offset-4">Politique de confidentialité</Link>
              </p>
            </div>
            <div className="grid shrink-0 grid-cols-2 gap-x-3 gap-y-1 sm:flex sm:items-center">
              <button type="button" onClick={() => setChoosing(true)} className="order-last col-span-2 min-h-11 px-3 font-medium underline-offset-4 hover:underline sm:order-first">Personnaliser</button>
              <Button variant="accent" onClick={() => answer("no")} className={compact}>Tout refuser</Button>
              <Button variant="accent" onClick={() => answer("yes")} className={compact}>Tout accepter</Button>
            </div>
          </div>
        </motion.section>
      )}
      <Modal open={choosing} onClose={() => setChoosing(false)} labelledBy="cookies-title" width="max-w-xl">
        <Preferences measured={choice === "yes"} onAnswer={answer} />
      </Modal>
    </>
  );
}
