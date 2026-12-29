import test from "node:test";
import assert from "node:assert/strict";
import { between, logo, outline, shapes } from "../src/lib/heroShapes.js";
import { heroPhrases } from "../src/data/content.js";
import { heroPhrases as english } from "../src/data/en/content.js";

test("chaque mot du titre a sa forme, faite des trois pièces du logo", () => {
  assert.equal(shapes.length, heroPhrases.length);
  assert.equal(shapes.length, english.length);
  for (const { pieces } of shapes) assert.deepEqual(pieces.map((corners) => corners.length), [4, 4, 4]);
});

test("les pièces redonnent le logo d'origine", () => {
  assert.equal(outline(logo[0]), "M0 23A23 23 0 0 1 23 0L45.06 0L68.06 46L23 46A23 23 0 0 1 0 23Z");
  assert.equal(outline(logo[1]), "M54 0L100 0L77 46L77 46Z");
  assert.equal(outline(logo[2]), "M23 54L77 54A23 23 0 0 1 100 77L100 77A23 23 0 0 1 77 100L0 100Z");
});

test("aucune étape d'une transformation ne donne un tracé cassé", () => {
  for (const { pieces: from } of shapes) for (const { pieces: to } of shapes) for (let i = 0; i < 3; i++) for (const amount of [0, 0.01, 0.5, 0.99, 1]) {
    assert.doesNotMatch(outline(between(from[i], to[i], amount)), /NaN|Infinity/);
  }
});
