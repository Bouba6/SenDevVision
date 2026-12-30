import { receiptEmail, sendEmail, teamEmail } from "../server/brevo.js";
import { reply } from "../server/session.js";
import { emptyForm, validateForm } from "../src/lib/contactForm.js";

const maxBytes = 40_000;
const perVisitor = 5;
const period = 10 * 60 * 1000;
const recent = new Map(); // address -> times. Kept by each running copy of the function: it slows abuse down, no more.

function tooMany(address) {
  const now = Date.now();
  for (const [key, times] of recent) if (now - times.at(-1) > period) recent.delete(key);
  const times = (recent.get(address) ?? []).filter((time) => now - time < period);
  if (times.length >= perVisitor) return true;
  recent.set(address, [...times, now]);
  return false;
}

function fromOurSite(request) {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const origin = request.headers.get("origin");
  return Boolean(host && origin && URL.canParse(origin) && new URL(origin).host === host);
}

export async function POST(request) {
  if (!fromOurSite(request)) return reply({ success: false }, 403);
  const raw = await request.text();
  if (raw.length > maxBytes) return reply({ success: false }, 413);

  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply({ success: false }, 400);
  }
  const values = Object.fromEntries(Object.keys(emptyForm).map((name) => [name, typeof body?.[name] === "string" ? body[name].trim() : ""]));
  if (Object.values(validateForm(values)).some(Boolean)) return reply({ success: false }, 400);
  if (body.botcheck) return reply({ success: true }); // hidden box: only robots tick it

  if (!process.env.BREVO_API_KEY) {
    console.error("Formulaire de contact : il manque la clé BREVO_API_KEY.");
    return reply({ success: false }, 503);
  }
  if (tooMany(request.headers.get("x-real-ip") ?? "")) return reply({ success: false }, 429);

  try {
    await sendEmail(teamEmail(values));
  } catch (error) {
    console.error("Formulaire de contact :", error.message);
    return reply({ success: false }, 502);
  }
  /* The team has the message: a failed receipt is not a failure for the visitor. */
  await sendEmail(receiptEmail(values.email, body.language)).catch((error) => console.error("Accusé de réception :", error.message));
  return reply({ success: true });
}
