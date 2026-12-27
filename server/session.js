import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/*
 * One shared password, kept in the ADMIN_PASSWORD environment variable, opens an eight-hour
 * session. The cookie is signed with that password: changing it closes every session.
 * Without a long enough password the admin stays shut.
 */
const minLength = 16;
const lifetime = 8 * 3600;
const cookieName = "sdv-admin";

const password = () => process.env.ADMIN_PASSWORD ?? "";
export const configured = () => password().length >= minLength;

const digest = (text) => createHash("sha256").update(text).digest();
const sign = (expiry) => createHmac("sha256", password()).update(`admin.${expiry}`).digest("hex");
const same = (a, b) => timingSafeEqual(digest(a), digest(b));

export const passwordMatches = (attempt) =>
  configured() && typeof attempt === "string" && same(attempt, password());

const cookie = (value, maxAge) =>
  `${cookieName}=${value}; Path=/api; Max-Age=${maxAge}; HttpOnly; SameSite=Strict${process.env.VERCEL ? "; Secure" : ""}`;

export function openSession(now = Date.now()) {
  const expiry = Math.floor(now / 1000) + lifetime;
  return cookie(`${expiry}.${sign(expiry)}`, lifetime);
}

export const closeSession = () => cookie("", 0);

export function isAdmin(request, now = Date.now()) {
  if (!configured()) return false;
  const found = (request.headers.get("cookie") ?? "").split("; ").find((part) => part.startsWith(`${cookieName}=`));
  const [expiry, signature] = found?.slice(cookieName.length + 1).split(".") ?? [];
  return Boolean(signature) && Number(expiry) * 1000 > now && same(signature, sign(expiry));
}

export const reply = (body, status = 200, headers = {}) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
