import { useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { emptyForm, maxLengths, sendContactForm, suggestEmail, validateField, validateForm } from "@/lib/contactForm";
import { trackEvent } from "@/lib/analytics";
import { useLanguage } from "@/lib/language";

/* The team always receives the French name. The English one is only shown. */
const englishServices = {
  "Développement Web": "Web Development",
  "Applications Mobiles": "Mobile Apps",
  "Solutions Sur Mesure": "Custom Solutions",
  "Data et IA": "Data and AI",
  "Déploiement Cloud": "Cloud Deployment",
  "Consulting IT": "IT Consulting",
  "Maintenance & Support": "Maintenance & Support",
  "Autre": "Other",
};
const serviceOptions = Object.keys(englishServices);

/* By name of error, see validateField. */
const errorTexts = {
  required: ["Ce champ est requis.", "This field is required."],
  service: ["Veuillez sélectionner un service.", "Please select a service."],
  tooLong: ["Ce texte est trop long.", "This text is too long."],
  email: ["Veuillez entrer une adresse e-mail valide.", "Please enter a valid email address."],
  phone: ["Vérifiez le numéro. Hors du Sénégal, ajoutez l'indicatif du pays, par exemple +33.", "Check the number. Outside Senegal, add the country code, for example +33."],
};

export function ContactForm() {
  const { language, t } = useLanguage();
  const failure = t("Une erreur s'est produite lors de l'envoi du formulaire.", "Something went wrong while sending the form.");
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
      toast.success(t("Votre demande a été envoyée !", "Your request has been sent!"));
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
        <h2 className="mt-8 text-title">{t("Votre demande a été envoyée", "Your request has been sent")}</h2>
        <p className="mt-3 text-lead text-slate">{t("Nous vous répondons sous 24h.", "We will reply within 24 hours.")}</p>
        <Button variant="outline" className="mt-8" onClick={() => setStatus("idle")}>{t("Envoyer un autre message", "Send another message")}</Button>
      </div>
    );
  }

  const field = (name) => ({
    id: `contact-${name}`,
    name,
    value: values[name],
    onChange: handleChange,
    onBlur: handleBlur,
    error: errors[name] && t(...errorTexts[errors[name]]),
    maxLength: maxLengths[name],
  });
  const suggestion = suggestEmail(values.email);
  const emailHint = suggestion && (
    <>
      {t("Vouliez-vous dire", "Did you mean")}{" "}
      <button
        type="button"
        onClick={() => setValues((prev) => ({ ...prev, email: suggestion }))}
        className="font-medium text-emerald-deep underline underline-offset-4"
      >
        {suggestion}
      </button>
      {t("\u00a0?", "?")}
    </>
  );
  const sending = status === "sending";

  return (
    <form ref={form} onSubmit={handleSubmit} noValidate>
      {/* Trap for robots: Web3Forms drops any message where this box is ticked. */}
      <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <h2 className="text-[1.75rem] leading-tight tracking-tight">{t("Décrivez votre projet", "Describe your project")}</h2>
      <p className="mt-2 text-slate">{t("Plus vous nous en dites, mieux nous pouvons vous aider.", "The more you tell us, the better we can help.")}</p>
      <div className="mt-8 grid gap-x-5 gap-y-6 sm:grid-cols-2">
        <Field label={t("Nom complet", "Full name")} placeholder={t("Votre nom", "Your name")} autoComplete="name" {...field("name")} />
        <Field label={t("E-mail", "Email")} type="email" placeholder={t("votre@email.com", "you@email.com")} autoComplete="email" hint={emailHint} {...field("email")} />
        <Field label={t("Téléphone", "Phone")} type="tel" placeholder="+221 77 123 45 67" autoComplete="tel" {...field("phone")} />
        <Select label={t("Service souhaité", "Service needed")} placeholder={t("Sélectionnez un service", "Select a service")} options={serviceOptions} labels={language === "en" ? englishServices : undefined} {...field("service")} />
        <div className="sm:col-span-2">
          <Field
            as="textarea"
            rows={5}
            label={t("Votre message", "Your message")}
            placeholder={t("Parlez-nous de votre vision, vos objectifs, vos contraintes…", "Tell us about your vision, your goals, your constraints…")}
            {...field("message")}
          />
        </div>
      </div>
      <Button type="submit" disabled={sending} className="mt-8 w-full sm:w-auto">
        {sending ? (
          <><LoaderCircle className="size-5 animate-spin" /> {t("Envoi en cours…", "Sending…")}</>
        ) : (
          t("Envoyer le message", "Send the message")
        )}
      </Button>
    </form>
  );
}
