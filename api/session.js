import { closeSession, configured, openSession, passwordMatches, reply } from "../server/session.js";

export async function POST(request) {
  if (!configured()) return reply({ error: "L'admin n'est pas encore activé : il manque le mot de passe ADMIN_PASSWORD (16 caractères au moins)." }, 503);
  const { password } = await request.json().catch(() => ({})) ?? {};
  if (!passwordMatches(password)) {
    await new Promise((resolve) => setTimeout(resolve, 1000)); // slows down guessing
    return reply({ error: "Mot de passe incorrect." }, 401);
  }
  return reply({ ok: true }, 200, { "Set-Cookie": openSession() });
}

export function DELETE() {
  return reply({ ok: true }, 200, { "Set-Cookie": closeSession() });
}
