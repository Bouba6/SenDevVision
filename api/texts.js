import { isAdmin, reply } from "../server/session.js";
import { store } from "../server/store.js";
import { closed, isMember, replace } from "../server/team.js";
import { cleanText, limits, textName } from "../server/texts.js";

const memberOf = (request) => new URL(request.url, "http://localhost").searchParams.get("member") ?? "";

export async function POST(request) {
  if (!isAdmin(request)) return closed();
  const member = memberOf(request);
  if (!isMember(member)) return reply({ error: "Membre invalide." }, 400);
  const text = cleanText(await request.json().catch(() => null));
  if (!text) return reply({ error: `Remplissez le titre (${limits.role} caractères au plus) et le descriptif (${limits.quote} au plus).` }, 400);
  return replace(`texts/${member}/`, () => store.save(textName(member), JSON.stringify(text), "application/json"));
}

/* Back to the texts that ship with the site. */
export async function DELETE(request) {
  if (!isAdmin(request)) return closed();
  const member = memberOf(request);
  if (!isMember(member)) return reply({ error: "Membre invalide." }, 400);
  return replace(`texts/${member}/`);
}
