import { contact } from "../src/data/site.js";

const sender = { name: "SenDev Vision", email: contact.email };
const escape = (text) => text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
const toHtml = (text) => `<div style="font:16px/1.6 sans-serif;white-space:pre-line">${escape(text)}</div>`;

/* The message for the team. "Reply" in the mailbox writes to the visitor. */
export function teamEmail({ name, email, phone, service, message }) {
  return {
    to: [sender],
    replyTo: { name, email },
    subject: `Nouveau message du site : ${service}`,
    text: `Nom : ${name}\nE-mail : ${email}\nTéléphone : ${phone}\nService : ${service}\n\n${message}`,
  };
}

/* Nothing typed by the visitor is repeated: the address may belong to somebody else. */
export function receiptEmail(email, language) {
  const english = language === "en";
  return {
    to: [{ email }],
    replyTo: sender,
    subject: english ? "We received your message" : "Nous avons bien reçu votre message",
    text: english
      ? `Hello,\n\nThank you for contacting SenDev Vision. We have received your message and will reply within 24 hours.\n\nThe SenDev Vision team\n${contact.phone}\n\nIf you did not write to us, you can ignore this email.`
      : `Bonjour,\n\nMerci d'avoir contacté SenDev Vision. Nous avons bien reçu votre message et nous vous répondons sous 24h.\n\nL'équipe SenDev Vision\n${contact.phone}\n\nSi vous ne nous avez pas écrit, ignorez cet e-mail.`,
  };
}

export async function sendEmail({ to, replyTo, subject, text }) {
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": process.env.BREVO_API_KEY, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ sender, to, replyTo, subject, textContent: text, htmlContent: toHtml(text) }),
    signal: AbortSignal.timeout(8000),
  });
  if (response.ok) return;
  const { code, message } = await response.json().catch(() => ({}));
  throw new Error(`Brevo ${response.status} ${code ?? ""} ${message ?? ""}`.trim());
}
