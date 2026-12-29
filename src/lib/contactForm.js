export const emptyForm = { name: "", email: "", phone: "", service: "", message: "" };

/* French name, received by the team, and English one, only shown. */
export const services = {
  "Développement Web": "Web Development",
  "Applications Mobiles": "Mobile Apps",
  "Solutions Sur Mesure": "Custom Solutions",
  "Data et IA": "Data and AI",
  "Déploiement Cloud": "Cloud Deployment",
  "Consulting IT": "IT Consulting",
  "Maintenance & Support": "Maintenance & Support",
  "Autre": "Other",
};

/* Longest value accepted per field, also set on the inputs. */
export const maxLengths = { name: 100, email: 254, phone: 25, message: 5000 };

const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

/* Any country with its code (+33 or 0033), or a Senegalese number without it: 9 digits, starting with 7 or 3. */
function validPhone(value) {
  const number = value.trim().replace(/\(0\)|[\s().\-\u2010-\u2015/]/g, "").replace(/^00/, "+");
  return /^\+[1-9]\d{6,14}$/.test(number) || /^(221)?[73]\d{8}$/.test(number);
}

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

/* Returns the name of the error, or "". The form holds the texts. */
export function validateField(name, value) {
  if (name === "service") return Object.hasOwn(services, value) ? "" : "service";
  if (value.trim() === "") return "required";
  if (value.length > maxLengths[name]) return "tooLong";
  if (name === "email" && !validEmail(value)) return "email";
  if (name === "phone" && !validPhone(value)) return "phone";
  return "";
}

export const validateForm = (values) =>
  Object.fromEntries(Object.entries(values).map(([name, value]) => [name, validateField(name, value)]));

export async function sendContactForm(form, language) {
  const response = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), language }),
    signal: AbortSignal.timeout(20000),
  });
  return response.json();
}
