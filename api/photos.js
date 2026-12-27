import { buildName, detectExt, maxBytes, types } from "../server/photos.js";
import { isAdmin, reply } from "../server/session.js";
import { store } from "../server/store.js";
import { closed, current, isMember, replace, tag, unavailable } from "../server/team.js";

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
    console.error("Stockage de l'équipe :", error);
    return reply({ photos: {}, texts: {} }, 200, { "Vercel-CDN-Cache-Control": "max-age=300", "Vercel-Cache-Tag": tag });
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
  return replace(`team/${query.member}/`, () => store.save(name, bytes, types[ext]));
}

/* Back to the photo that ships with the site. */
export async function DELETE(request) {
  if (!isAdmin(request)) return closed();
  const member = new URL(request.url, "http://localhost").searchParams.get("member") ?? "";
  if (!isMember(member)) return reply({ error: "Membre invalide." }, 400);
  return replace(`team/${member}/`);
}
