import assert from "node:assert/strict";
import { test } from "node:test";
import { seasonOf } from "../src/lib/theme.js";

/* À midi, pour ne pas dépendre du fuseau horaire. */
const on = (year, month, day) => seasonOf(new Date(year, month - 1, day, 12));

test("Noël laisse la place au Nouvel An le 27 décembre", () => {
  assert.equal(on(2026, 11, 30), undefined);
  assert.equal(on(2026, 12, 1), "noel");
  assert.equal(on(2026, 12, 26), "noel");
  assert.equal(on(2026, 12, 27), "nouvel-an");
  assert.equal(on(2027, 1, 6), "nouvel-an");
  assert.notEqual(on(2027, 1, 7), "nouvel-an");
});

test("les fêtes à date fixe reviennent chaque année", () => {
  for (const year of [2027, 2028]) {
    assert.equal(on(year, 4, 4), "independance");
    assert.equal(on(year, 10, 15), "octobre-rose");
  }
});

test("la CAN 2027 porte les couleurs des Lions", () => {
  assert.equal(on(2027, 6, 18), undefined);
  assert.equal(on(2027, 6, 19), "lions");
  assert.equal(on(2027, 7, 17), "lions");
  assert.equal(on(2027, 7, 18), undefined);
});

test("les fêtes musulmanes suivent le calendrier lunaire", () => {
  assert.equal(on(2027, 2, 20), "korite");
  assert.equal(on(2027, 3, 10), "aid");
  assert.equal(on(2027, 5, 16), "aid");
});
