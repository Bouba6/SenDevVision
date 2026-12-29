import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { POST } from "../api/contact.js";

const valid = { name: "Awa <b>Diop</b>", email: "awa@example.com", phone: "+33 6 12 34 56 78", service: "Data et IA", message: "Bonjour\n<script>x</script>", language: "fr" };
const realFetch = globalThis.fetch;
let sent;
let answers;
let visitor = 0;

const send = (body, headers = {}) =>
  POST(new Request("http://localhost/api/contact", {
    method: "POST",
    headers: { host: "sendevvision.com", origin: "https://sendevvision.com", "x-real-ip": `10.0.0.${++visitor}`, ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  }));

beforeEach(() => {
  sent = [];
  answers = [];
  process.env.BREVO_API_KEY = "secret-key";
  globalThis.fetch = async (url, options) => {
    sent.push({ url, headers: options.headers, body: JSON.parse(options.body) });
    return Response.json({ code: "unauthorized", message: "no" }, { status: answers.shift() ?? 201 });
  };
});
afterEach(() => {
  globalThis.fetch = realFetch;
  delete process.env.BREVO_API_KEY;
});

test("a message goes to the team, and a receipt to the visitor", async () => {
  const response = await send(valid);
  assert.deepEqual([response.status, await response.json()], [200, { success: true }]);
  const [team, receipt] = sent;
  assert.equal(sent.length, 2);
  assert.equal(team.url, "https://api.brevo.com/v3/smtp/email");
  assert.equal(team.headers["api-key"], "secret-key");
  assert.equal(team.body.to[0].email, "contact@sendevvision.com");
  assert.equal(team.body.replyTo.email, valid.email);
  assert.match(team.body.textContent, /\+33 6 12 34 56 78[\s\S]*Data et IA[\s\S]*Bonjour/);
  assert.doesNotMatch(team.body.htmlContent, /<script|<b>/);
  assert.equal(receipt.body.to[0].email, valid.email);
  assert.doesNotMatch(JSON.stringify(receipt.body), /Awa|script/);
});

test("the receipt follows the language of the page", async () => {
  await send({ ...valid, language: "en" });
  assert.equal(sent[1].body.subject, "We received your message");
});

test("nothing is sent for a robot, another site or a wrong form", async () => {
  assert.equal((await send({ ...valid, botcheck: "on" })).status, 200);
  assert.equal((await send(valid, { origin: "https://example.com" })).status, 403);
  assert.equal((await send({ ...valid, email: "awa" })).status, 400);
  assert.equal((await send({ ...valid, service: "Autre\nBcc: x" })).status, 400);
  assert.equal((await send("not json")).status, 400);
  assert.equal((await send("null")).status, 400);
  assert.equal((await send({ ...valid, message: "x".repeat(50_000) })).status, 413);
  assert.equal(sent.length, 0);
});

test("a visitor cannot send many messages in a row", async () => {
  const statuses = [];
  for (let i = 0; i < 6; i++) statuses.push((await send(valid, { "x-real-ip": "1.1.1.1" })).status);
  assert.deepEqual(statuses, [200, 200, 200, 200, 200, 429]);
});

test("a failure is reported only when the team did not get the message", async (context) => {
  context.mock.method(console, "error", () => {});
  answers = [401];
  assert.equal((await send(valid)).status, 502);
  answers = [201, 500];
  assert.equal((await send(valid)).status, 200);
  delete process.env.BREVO_API_KEY;
  assert.equal((await send(valid)).status, 503);
});
