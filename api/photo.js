import { parseName } from "../server/photos.js";
import { store } from "../server/store.js";

/* Served from our own domain, so the site's security policy stays closed to outside images. */
export async function GET(request) {
  const photo = parseName(new URL(request.url, "http://localhost").searchParams.get("name") ?? "");
  const body = photo && (await store.read(photo.name).catch(() => null));
  if (!body) return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  return new Response(body, {
    headers: { "Content-Type": photo.type, "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
