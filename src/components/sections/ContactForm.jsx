import { useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { emptyForm, maxLengths, sendContactForm, suggestEmail, validateField, validateForm } from "@/lib/contactForm";
import { trackEvent } from "@/lib/analytics";

const serviceOptions = [
  "Développement Web",
  "Applications Mobiles",
  "Solutions Sur Mesure",
  "Data et IA",
  "Déploiement Cloud",
  "Consulting IT",
  "Maintenance & Support",
  "Autre",
];

const failure = "Une erreur s'est produite lors de l'envoi du formulaire.";

export function ContactForm() {
  const [params] = useSearchParams();
  const requested = params.get("service");
  const [values, setValues] = useState({
    ...emptyForm,
    service: serviceOptions.includes(requested) ? requested : "",
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent
  const form = useRef(null);

  const setError = (name, value) => setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));

  const handleChange = ({ target: { name, value } }) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    // Only correct as they type once an error is showing.
    if (errors[name]) setError(name, value);
  };

  const handleBlur = ({ target: { name, value } }) => {
    if (value) setError(name, value);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateForm(values);
    setErrors(nextErrors);
    const firstInvalid = Object.keys(nextErrors).find((name) => nextErrors[name]);
    if (firstInvalid) {
      document.getElementById(`contact-${firstInvalid}`)?.focus();
      return;
    }

    setStatus("sending");
    try {
      const data = await sendContactForm(form.current);
      if (!data.success) {
        toast.error(data.message || failure);
        setStatus("idle");
        return;
      }
      trackEvent("generate_lead", { service: values.service });
      toast.success("Votre demande a été envoyée !");
      setValues(emptyForm);
      setErrors({});
      setStatus("sent");
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error(failure);
      setStatus("idle");
    }
  };

  if (status === "sent") {
    return (
      <div className="page-in flex min-h-96 flex-col items-start justify-center" role="status">
        <span className="vee size-12" aria-hidden="true" />
        <h2 className="mt-8 text-title">Votre demande a été envoyée</h2>
        <p className="mt-3 text-lead text-slate">Nous vous répondons sous 24h.</p>
        <Button variant="outline" className="mt-8" onClick={() => setStatus("idle")}>Envoyer un autre message</Button>
      </div>
    );
  }

  const field = (name) => ({
    id: `contact-${name}`,
    name,
    value: values[name],
    onChange: handleChange,
    onBlur: handleBlur,
    error: errors[name],
    maxLength: maxLengths[name],
  });
  const suggestion = suggestEmail(values.email);
  const emailHint = suggestion && (
    <>
      Vouliez-vous dire{" "}
      <button
        type="button"
        onClick={() => setValues((prev) => ({ ...prev, email: suggestion }))}
        className="font-medium text-emerald-deep underline underline-offset-4"
      >
        {suggestion}
      </button>
      {"\u00a0?"}
    </>
  );
  const sending = status === "sending";

  return (
    <form ref={form} onSubmit={handleSubmit} noValidate>
      {/* Trap for robots: Web3Forms drops any message where this box is ticked. */}
      <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <h2 className="text-[1.75rem] leading-tight tracking-tight">Décrivez votre projet</h2>
      <p className="mt-2 text-slate">Plus vous nous en dites, mieux nous pouvons vous aider.</p>
      <div className="mt-8 grid gap-x-5 gap-y-6 sm:grid-cols-2">
        <Field label="Nom complet" placeholder="Votre nom" autoComplete="name" {...field("name")} />
        <Field label="E-mail" type="email" placeholder="votre@email.com" autoComplete="email" hint={emailHint} {...field("email")} />
        <Field label="Téléphone" type="tel" placeholder="+221 77 123 45 67" autoComplete="tel" {...field("phone")} />
        <Select label="Service souhaité" placeholder="Sélectionnez un service" options={serviceOptions} {...field("service")} />
        <div className="sm:col-span-2">
          <Field
            as="textarea"
            rows={5}
            label="Votre message"
            placeholder="Parlez-nous de votre vision, vos objectifs, vos contraintes…"
            {...field("message")}
          />
        </div>
      </div>
      <Button type="submit" disabled={sending} className="mt-8 w-full sm:w-auto">
        {sending ? (
          <><LoaderCircle className="size-5 animate-spin" /> Envoi en cours…</>
        ) : (
          "Envoyer le message"
        )}
      </Button>
    </form>
  );
}
