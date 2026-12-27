import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

process.env.PHOTOS_DIR = mkdtempSync(path.join(tmpdir(), "photos-"));
const photos = await import("../api/photos.js");
const photo = await import("../api/photo.js");
const texts = await import("../api/texts.js");
const session = await import("../api/session.js");

const url = "http://localhost/api/photos";
const secret = "mot-de-passe-de-test";
const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]);
const frame = "&cx=0.5&top=0.1&chin=0.5&cut=1";
const login = (password) => session.POST(new Request("http://localhost/api/session", { method: "POST", body: JSON.stringify({ password }) }));
const upload = (cookie, query, body = png) => photos.POST(new Request(`${url}?${query}`, { method: "POST", headers: { cookie }, body }));
const enter = async () => (await login(secret)).headers.get("set-cookie").split(";")[0];

test("l'admin reste fermé sans mot de passe assez long", async () => {
  delete process.env.ADMIN_PASSWORD;
  assert.equal((await login("")).status, 503);
  process.env.ADMIN_PASSWORD = "court";
  assert.equal((await login("court")).status, 503);
  process.env.ADMIN_PASSWORD = secret;
  assert.equal((await login("autre")).status, 401);
});

test("sans session valide, rien ne se change", async () => {
  const [name, value] = (await enter()).split("=");
  const forged = `${name}=${Number(value.split(".")[0]) + 999}.${value.split(".")[1]}`;
  for (const cookie of ["", `${name}=1.abc`, forged]) {
    assert.equal((await upload(cookie, `member=ameth${frame}`)).status, 401);
    assert.equal((await photos.DELETE(new Request(`${url}?member=ameth`, { method: "DELETE", headers: { cookie } }))).status, 401);
    assert.equal((await photos.GET(new Request(`${url}?admin`, { headers: { cookie } }))).status, 401);
  }
});

test("seules de vraies photos bien cadrées sont acceptées", async () => {
  const cookie = await enter();
  assert.equal((await upload(cookie, `member=ameth${frame}`, "<svg onload=alert(1)>")).status, 415);
  assert.equal((await upload(cookie, `member=../x${frame}`)).status, 400);
  assert.equal((await upload(cookie, "member=ameth&cx=0.5&top=0.6&chin=0.5")).status, 400);
  assert.equal((await upload(cookie, `member=ameth${frame}`, new Uint8Array(3_000_001))).status, 413);
});

test("une photo envoyée remplace la précédente, puis se retire", async () => {
  const cookie = await enter();
  const first = (await (await upload(cookie, `member=ameth${frame}`)).json()).photos.ameth;
  await new Promise((resolve) => setTimeout(resolve, 5));
  const second = (await (await upload(cookie, `member=ameth${frame}`)).json()).photos.ameth;
  assert.notEqual(first.src, second.src);
  assert.deepEqual(second.frame, { cx: 0.5, top: 0.1, chin: 0.5 });
  const served = await photo.GET(new Request(`http://localhost${second.src}`));
  assert.equal(served.headers.get("content-type"), "image/png");
  assert.deepEqual(new Uint8Array(await served.arrayBuffer()), png);
  assert.equal((await photo.GET(new Request(`http://localhost${first.src}`))).status, 404);
  assert.equal((await photo.GET(new Request("http://localhost/api/photo?name=../package.json"))).status, 404);
  await photos.DELETE(new Request(`${url}?member=ameth`, { method: "DELETE", headers: { cookie } }));
  assert.deepEqual(await (await photos.GET(new Request(url))).json(), { photos: {}, texts: {} });
});

test("le titre et le descriptif se changent, puis reviennent à l'origine", async () => {
  const cookie = await enter();
  const send = (body, headers = { cookie }, member = "ameth") =>
    texts.POST(new Request(`http://localhost/api/texts?member=${member}`, { method: "POST", headers, body: JSON.stringify(body) }));
  assert.equal((await send({ role: "a", quote: "b" }, {})).status, 401);
  assert.equal((await send({ role: " ", quote: "b" })).status, 400);
  assert.equal((await send({ role: "a", quote: "b".repeat(601) })).status, 400);
  assert.equal((await send({ role: "a", quote: "b" }, { cookie }, "../x")).status, 400);
  await send({ role: "Premier", quote: "Avant" });
  await new Promise((resolve) => setTimeout(resolve, 5));
  await send({ role: " Chef de projet ", quote: "Une\nphrase", image: "x" });
  assert.deepEqual((await (await photos.GET(new Request(url))).json()).texts, { ameth: { role: "Chef de projet", quote: "Une phrase" } });
  const remove = (headers) => texts.DELETE(new Request("http://localhost/api/texts?member=ameth", { method: "DELETE", headers }));
  assert.equal((await remove({})).status, 401);
  assert.deepEqual((await (await remove({ cookie })).json()).texts, {});
});
