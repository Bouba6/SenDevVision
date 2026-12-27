import { dangerouslyDeleteByTag } from "@vercel/functions";
import { latest } from "./photos.js";
import { reply } from "./session.js";
import { store } from "./store.js";
import { latestTexts } from "./texts.js";

export const tag = "team-photos";
export const closed = () => reply({ error: "Session terminée : reconnectez-vous." }, 401);
export const unavailable = (error) => {
  console.error("Stockage de l'équipe :", error);
  return reply({ error: "Le stockage ne répond pas. Réessayez dans un instant." }, 503);
};
export const isMember = (id) => /^[a-z]{2,30}$/.test(id);

/* Visitors get a copy kept for a day by Vercel, and dropped as soon as something changes. */
async function refresh() {
  if (process.env.VERCEL) await dangerouslyDeleteByTag(tag).catch((error) => console.error("Cache :", error));
}

/** Everything changed from the admin page: photos and texts, by member. */
export async function current() {
  const [photos, texts] = await Promise.all([store.names("team/"), store.names("texts/")]);
  return { photos: latest(photos), texts: await latestTexts(texts, store.read) };
}

/** Saves the new version before dropping the older ones, so nothing is lost if a step fails. */
export async function replace(folder, save) {
  try {
    const previous = await store.names(folder);
    await save?.();
    if (previous.length) await store.remove(previous);
    await refresh();
    return reply(await current());
  } catch (error) {
    return unavailable(error);
  }
}
