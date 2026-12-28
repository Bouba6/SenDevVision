import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import * as french from "../src/data/content.js";
import * as english from "../src/data/en/content.js";
import { services as englishServices } from "../src/data/en/services.js";
import { navLabels } from "../src/data/en/site.js";
import { team as englishTeam } from "../src/data/en/team.js";
import { services } from "../src/data/services.js";
import { navItems } from "../src/data/site.js";

/* Même forme des deux côtés, et aucun texte vide. `mark` et `weeks` ne sont pas des textes. */
function compare(fr, en, path) {
  if (typeof fr === "string") return assert.ok(typeof en === "string" && en.trim(), `texte anglais manquant : ${path}`);
  if (Array.isArray(fr)) assert.equal(en?.length, fr.length, `liste de longueur différente : ${path}`);
  for (const key of Object.keys(fr)) if (key !== "weeks") compare(fr[key], en?.[key], `${path}.${key}`);
}

test("chaque texte des pages existe en anglais", () => {
  for (const name of Object.keys(french)) compare(french[name], english[name], name);
  for (const { to } of navItems) assert.ok(navLabels[to], to);
});

test("chaque service existe en anglais", () => {
  /* Non affichés sur le site. */
  const unused = ["id", "timeline", "price", "stats"];
  for (const service of services) {
    const shown = Object.fromEntries(Object.entries(service).filter(([key]) => !unused.includes(key)));
    compare(shown, englishServices[service.id], service.id);
  }
});

test("chaque membre de l'équipe existe en anglais", () => {
  /* Lu comme du texte : le fichier importe des images. */
  const ids = [...readFileSync(new URL("../src/data/team.js", import.meta.url), "utf8").matchAll(/^ {4}id: "(\w+)"/gm)].map(([, id]) => id);
  assert.equal(ids.length, 8);
  /* Henry n'a pas encore donné son texte ni ses points forts. */
  for (const id of ids) {
    if (id === "henry") compare({ role: "" }, englishTeam[id], id);
    else compare({ role: "", quote: "", strengths: ["", ""] }, { ...englishTeam[id], strengths: englishTeam[id].strengths.slice(0, 2) }, id);
  }
});
