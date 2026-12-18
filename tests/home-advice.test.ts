import assert from "node:assert/strict";
import test from "node:test";
import { chooseHomeAdvice } from "../src/features/astal/homeAdvice";

test("Jonas kan vælge et ældre råd uden at miste de andre eller ændre originalen", () => {
  const tips = ["Snor", "Kontakt", "Entré", "Bid"];
  const next = chooseHomeAdvice(tips, "Entré");
  assert.deepEqual(next, ["Entré", "Snor", "Kontakt", "Bid"]);
  assert.deepEqual(tips, ["Snor", "Kontakt", "Entré", "Bid"]);
  assert.equal(chooseHomeAdvice(next, "Entré"), next);
});

test("Et forsinket valg genskaber ikke et slettet råd", () => {
  const tips = ["Snor"];
  assert.equal(chooseHomeAdvice(tips, "Entré"), tips);
  assert.equal(chooseHomeAdvice(undefined, "Entré"), undefined);
});

import {
  changeAdvice,
  findAdvice,
  pinnedAdvice,
  restoreAdvice,
} from "../src/features/astal/homeAdvice";
import { initial, readData } from "../src/features/astal/model";
const old = { ...initial(), tips: ["Gå væk fra døren", "Snor"] };
test("Gammelt valg overlever nyt råd og gentaget gemning", () => {
  const next = changeAdvice(old, "Ærme", "save");
  assert.equal(changeAdvice(next, "Ærme", "save"), next);
  assert.equal(pinnedAdvice(next), old.tips[0]);
  assert.equal(pinnedAdvice(changeAdvice(initial(), "Ærme", "save")), null);
  assert.equal(
    pinnedAdvice(
      changeAdvice(changeAdvice(next, "Snor", "pin"), old.tips[0], "hide"),
    ),
    "Snor",
  );
});
test("Fjernelse viser ikke næste private råd og fortryd bevarer resten", () => {
  const before = changeAdvice(old, old.tips[0], "helped");
  const after = changeAdvice(before, old.tips[0], "remove");
  assert.equal(pinnedAdvice(after), null);
  assert.deepEqual(findAdvice(after, "", true), []);
  assert.equal(changeAdvice(after, old.tips[0], "pin"), after);
  const restored = restoreAdvice({ ...after, silent: true }, before, after);
  assert.equal(restored.silent, true);
  assert.deepEqual(findAdvice(restored, "døren, GÅ", true), [old.tips[0]]);
  const changed = changeAdvice(after, "Nyt", "save");
  assert.equal(restoreAdvice(changed, before, after), changed);
});
test("Søg blandt 25 råd uden at ændre listen", () => {
  const d = {
    ...old,
    tips: [
      ...Array.from({ length: 24 }, (_, i) => "Tur " + i),
      "Otto i gården",
    ],
  };
  assert.deepEqual(findAdvice(d, "gården Otto", false), ["Otto i gården"]);
  assert.equal(findAdvice(d, "", true).length, 0);
  assert.equal(d.tips.length, 25);
  assert.throws(() => readData({ ...d, helpfulTips: [4] }));
});
