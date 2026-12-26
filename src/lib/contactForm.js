export const emptyForm = { name: "", email: "", phone: "", service: "", message: "" };

/* Longest value accepted per field, also set on the inputs. */
export const maxLengths = { name: 100, email: 254, phone: 25, message: 5000 };

const required = "Ce champ est requis.";
const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const validPhone = (value) => /^(\+221|221)?\s?7[67850](\s?\d){7}$/.test(value);

const domainTypos = {
  "gmial.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.con": "gmail.com",
  "hotmial.com": "hotmail.com",
  "outlok.com": "outlook.com",
  "yaho.com": "yahoo.com",
  "yaho.fr": "yahoo.fr",
  "iclod.com": "icloud.com",
};

/* Returns the corrected address when the domain is a common typo. */
export function suggestEmail(value) {
  const [name, domain = ""] = value.trim().split("@");
  const fix = domainTypos[domain.toLowerCase()];
  return name && fix ? `${name}@${fix}` : null;
}

export function validateField(name, value) {
  if (name === "service") return value === "" ? "Veuillez sélectionner un service." : "";
  if (value.trim() === "") return required;
  if (value.length > maxLengths[name]) return `${maxLengths[name]} caractères maximum.`;
  if (name === "email" && !validEmail(value)) return "Veuillez entrer une adresse e-mail valide.";
  if (name === "phone" && !validPhone(value)) return "Veuillez entrer un numéro de téléphone valide.";
  return "";
}

export const validateForm = (values) =>
  Object.fromEntries(Object.entries(values).map(([name, value]) => [name, validateField(name, value)]));

export async function sendContactForm(form) {
  const key = import.meta.env.VITE_WEB3_FORMS_API_KEY;
  if (!key) throw new Error("VITE_WEB3_FORMS_API_KEY is not set");
  const body = new FormData(form);
  body.append("access_key", key);
  const response = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    body,
    credentials: "omit",
    referrerPolicy: "strict-origin",
    signal: AbortSignal.timeout(20000),
  });
  return response.json();
}
