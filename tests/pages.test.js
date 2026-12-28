import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { pageHtml, sitemap } from "../server/sitePages.js";
import { findPage, pages, siteUrl } from "../src/data/pages.js";
import { navItems } from "../src/data/site.js";

const index = readFileSync(new URL("../index.html", import.meta.url), "utf8");

test("chaque page a un titre et une description à elle, dans les deux langues", () => {
  for (const texts of [pages, pages.map(({ en }) => en)]) {
    for (const key of ["title", "description"]) {
      assert.ok(texts.every((page) => page[key]?.trim()), key);
      assert.equal(new Set(texts.map((page) => page[key])).size, pages.length, `${key} en double`);
    }
  }
});

test("chaque lien du menu a sa page, et l'accueil n'a qu'une adresse officielle", () => {
  for (const { to } of navItems) assert.ok(findPage(to), to);
  assert.equal(findPage("/accueil").path, "/");
  assert.equal(findPage("/services/").path, "/services");
  assert.equal(findPage("/inconnue"), undefined);
});

test("la page construite porte ses textes, et l'admin reste hors de Google", () => {
  const html = pageHtml(index, findPage("/services"));
  assert.match(html, /<title>Nos services/);
  assert.ok(html.includes(`<link rel="canonical" href="${siteUrl}/services" />`));
  assert.equal(html.match(/name="description"/g).length, 1);
  assert.match(pageHtml(index, { title: "Admin", hidden: true }), /content="noindex"/);
});

test("le plan du site liste chaque page, sans l'admin", () => {
  assert.equal(sitemap().match(/<loc>/g).length, pages.length);
  assert.doesNotMatch(sitemap(), /admin|accueil/);
});
