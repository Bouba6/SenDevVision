import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { applyChoice, measurable, savedChoice, saveChoice, trackEvent, trackPage } from "@/lib/analytics";

const reopen = "sdv:audience";

/* In the footer, to change one's mind at any time. */
export function AudienceLink({ className }) {
  if (!measurable) return null;
  return <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(reopen))}>Mesure d'audience</button>;
}

/* Asks before measuring. It does not block the page, and waits for the end of a festive opening. */
export function AudienceConsent() {
  const { pathname } = useLocation();
  const [choice, setChoice] = useState(savedChoice);
  const [asking, setAsking] = useState(choice === null);
  const panel = useRef(null);

  useEffect(() => {
    applyChoice(choice);
    trackPage(pathname);
  }, [choice, pathname]);

  useEffect(() => {
    if (!measurable) return;
    const onReopen = () => {
      setAsking(true);
      requestAnimationFrame(() => panel.current?.focus());
    };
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

  if (!measurable || !asking) return null;
  const answer = (value) => {
    saveChoice(value);
    setChoice(value);
    setAsking(false);
  };

  return (
    <section
      ref={panel}
      tabIndex={-1}
      aria-label="Mesure d'audience"
      className="audience on-ink fixed inset-x-3 bottom-3 z-40 rounded-l-[4px] rounded-r-[1.75rem] border border-line-inverse bg-navy p-5 text-white shadow-float outline-none sm:right-auto sm:max-w-md"
    >
      <p className="font-medium">On peut compter votre visite ?</p>
      <p className="mt-1.5 text-[0.9375rem] leading-normal text-slate-inverse">
        Avec votre accord, Google Analytics nous montre quelles pages sont vues et depuis quel pays. Pas de publicité. Vous pouvez changer d'avis en bas du site. <Link to="/confidentialite" className="text-white underline underline-offset-4">En savoir plus</Link>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {[["no", "Refuser"], ["yes", "Accepter"]].map(([value, label]) => (
          <Button key={value} variant={null} onClick={() => answer(value)} className="border border-white/40 text-white hover:bg-white/10">{label}</Button>
        ))}
      </div>
    </section>
  );
}
