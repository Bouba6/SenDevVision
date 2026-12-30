import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { readable } from "../server/pageText.js";
import { pageHtml, sitemap } from "../server/sitePages.js";
import { demos } from "../src/data/content.js";
import { demoIds, findPage, pages, siteUrl } from "../src/data/pages.js";
import { logo, logoSymbol, navItems } from "../src/data/site.js";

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

test("chaque démo a ses textes, sa page et son application", () => {
  assert.equal(demoIds.length, demos.length);
  /* Lu comme du texte : le fichier importe des composants. */
  const ids = [...readFileSync(new URL("../src/demos/index.js", import.meta.url), "utf8").matchAll(/\{ id: "([\w-]+)"/g)].map(([, id]) => id);
  assert.deepEqual(ids, demoIds);
  for (const id of demoIds) assert.ok(findPage(`/demo/${id}`), id);
});

test("les noms des produits d'exemple ne sont écrits nulle part", () => {
  const src = new URL("../src/", import.meta.url);
  for (const file of readdirSync(src, { recursive: true }).filter((name) => /\.(jsx?|css)$/.test(name)))
    assert.doesNotMatch(readFileSync(new URL(file, src), "utf8"), /Grenier|Monrang|[Bb]ol [Bb]i\b|Le Ponton/, file);
});

test("la page construite porte ses textes, et l'admin reste hors de Google", () => {
  const html = pageHtml(index, findPage("/services"), "<h1>Bonjour</h1>");
  assert.match(html, /<h1>Bonjour<\/h1>\s*<\/div>/);
  assert.match(html, /<title>Nos services/);
  assert.ok(html.includes(`<link rel="canonical" href="${siteUrl}/services" />`));
  assert.equal(html.match(/name="description"/g).length, 1);
  assert.match(pageHtml(index, { title: "Admin", hidden: true }), /content="noindex"/);
});

test("le plan du site liste chaque page, sans l'admin", () => {
  assert.equal(sitemap().match(/<loc>/g).length, pages.length);
  assert.doesNotMatch(sitemap(), /admin|accueil/);
});

test("Google trouve le logo : fichier, plan du site, page À propos et fiche de l'entreprise", () => {
  for (const file of [logo.src, logoSymbol]) assert.ok(existsSync(new URL(`../public${file}`, import.meta.url)), file);
  assert.ok(sitemap().includes(`<image:loc>${siteUrl}${logo.src}</image:loc>`));
  assert.ok(pageHtml(index, findPage("/")).includes(`"logo":"${siteUrl}${logoSymbol}"`));
  assert.equal(readable(`<p>Logo</p><img class="a" src="${logo.src}" alt="Logo SenDev Vision"/>`).replace(/\s+/g, " "), `<p>Logo</p> <img src="${logo.src}" alt="Logo SenDev Vision">`);
});

test("le texte pour les robots garde les titres et les liens, sans les décors", () => {
  const drawn = '<main class="a>b"><h1 class="x"><span class="sr-only">Nos sites</span><span aria-hidden="true">Nos <b>si</b></span></h1>' +
    '<svg><path d="M0"/><text>non</text></svg><img src="a.png" alt=""/><button><span class="block">Awa</span><span class="block">Dev</span></button><p></p>' +
    '<a class="y" href="/contact">Écrire</a></main>';
  assert.equal(readable(drawn).replace(/\s+/g, " "), '<main><h1>Nos sites</h1> Awa Dev <a href="/contact">Écrire</a> </main>');
});
