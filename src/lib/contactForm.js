export const emptyForm = { name: "", email: "", phone: "", service: "", message: "" };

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
  if (name === "service") return value === "" ? "service" : "";
  if (value.trim() === "") return "required";
  if (value.length > maxLengths[name]) return "tooLong";
  if (name === "email" && !validEmail(value)) return "email";
  if (name === "phone" && !validPhone(value)) return "phone";
  return "";
}

export const validateForm = (values) =>
  Object.fromEntries(Object.entries(values).map(([name, value]) => [name, validateField(name, value)]));

export async function sendContactForm(form) {
  const key = import.meta.env.WEB3_FORMS_API_KEY;
  if (!key) throw new Error("WEB3_FORMS_API_KEY is not set");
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
