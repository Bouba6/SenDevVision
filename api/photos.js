import { dangerouslyDeleteByTag } from "@vercel/functions";
import { buildName, detectExt, latest, maxBytes, types } from "../server/photos.js";
import { isAdmin, reply } from "../server/session.js";
import { store } from "../server/store.js";

const tag = "team-photos";
const closed = () => reply({ error: "Session terminée : reconnectez-vous." }, 401);
const unavailable = (error) => {
  console.error("Stockage des photos :", error);
  return reply({ error: "Le stockage des photos ne répond pas. Réessayez dans un instant." }, 503);
};

/* Visitors get a copy kept for a day by Vercel, and dropped as soon as a photo changes. */
async function refresh() {
  if (process.env.VERCEL) await dangerouslyDeleteByTag(tag).catch((error) => console.error("Cache :", error));
}

const current = async () => ({ photos: latest(await store.names("team/")) });

export async function GET(request) {
  const forAdmin = new URL(request.url, "http://localhost").searchParams.has("admin");
  if (forAdmin && !isAdmin(request)) return closed();
  try {
    const body = await current();
    if (forAdmin) return reply(body);
    return reply(body, 200, {
      "Cache-Control": "public, max-age=0, must-revalidate",
      "Vercel-CDN-Cache-Control": "max-age=86400",
      "Vercel-Cache-Tag": tag,
    });
  } catch (error) {
    if (forAdmin) return unavailable(error);
    console.error("Stockage des photos :", error);
    return reply({ photos: {} }, 200, { "Vercel-CDN-Cache-Control": "max-age=300", "Vercel-Cache-Tag": tag });
  }
}

export async function POST(request) {
  if (!isAdmin(request)) return closed();
  if (Number(request.headers.get("content-length")) > maxBytes) return reply({ error: "Photo trop lourde." }, 413);
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length > maxBytes) return reply({ error: "Photo trop lourde." }, 413);
  const ext = detectExt(bytes);
  if (!ext) return reply({ error: "Ce fichier n'est pas une photo WebP, PNG ou JPEG." }, 415);
  const query = Object.fromEntries(new URL(request.url, "http://localhost").searchParams);
  const name = buildName({ ...query, cut: query.cut === "1", ext });
  if (!name) return reply({ error: "Cadrage ou membre invalide." }, 400);
  try {
    const previous = await store.names(`team/${query.member}/`);
    await store.save(name, bytes, types[ext]);
    if (previous.length) await store.remove(previous);
    await refresh();
    return reply(await current());
  } catch (error) {
    return unavailable(error);
  }
}

/* Back to the photo that ships with the site. */
export async function DELETE(request) {
  if (!isAdmin(request)) return closed();
  const member = new URL(request.url, "http://localhost").searchParams.get("member") ?? "";
  if (!/^[a-z]{2,30}$/.test(member)) return reply({ error: "Membre invalide." }, 400);
  try {
    const names = await store.names(`team/${member}/`);
    if (names.length) await store.remove(names);
    await refresh();
    return reply(await current());
  } catch (error) {
    return unavailable(error);
  }
}
