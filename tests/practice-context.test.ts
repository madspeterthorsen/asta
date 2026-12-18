import { test } from "node:test";
import assert from "node:assert/strict";
import { practiceContext } from "../src/features/astal/practiceContext";
import { initial, type Completion } from "../src/features/astal/model";
import { variations } from "../src/features/astal/coaching";
const base: Completion = {
  id: "alone",
  date: "2026-12-17",
  place: "Hjemme",
  minutes: 5,
  feedback: "easy",
  level: 0,
  variation: variations.alone[0],
};
const next: Completion = {
  ...base,
  level: 1,
  variation: variations.alone[1],
  feedback: "hard",
};
const d = {
  ...initial(),
  completed: [base, next, { ...base, place: "Andet hjem" }],
};
test("Let → Svært på samme sted åbner den seneste variant, ikke næste forslag", () => {
  const { level, advice } = practiceContext(d, "alone", "Hjemme");
  assert.equal(level, 1);
  assert.equal(advice?.last, next);
  assert.equal(advice?.level, 0);
  assert.equal(practiceContext(d, "alone", "Andet hjem").level, 0);
  assert.equal(practiceContext(d, "alone", "By").advice?.last, undefined);
});
test("Manuelt valg skelner den valgte variants succes fra nyeste forsøg på stedet", () => {
  const context = practiceContext(d, "alone", "Hjemme", undefined, 0);
  assert.equal(context.other, next);
  assert.equal(context.otherLabel, "Variant 1");
  assert.equal(context.advice?.last, base);
  assert.equal(context.level, 0);
});
test("Udgaver er adskilt selv med samme tekst, og tæppevideoen starter som før", () => {
  const edition = {
    title: "Stol",
    version: 2,
    slug: "stol",
    lesson: "alone" as const,
    body: variations.alone[0],
  };
  const special = { ...base, edition: "Stol · v2" };
  const data = {
    ...d,
    completed: [
      ...d.completed,
      special,
      {
        ...base,
        id: "settle" as const,
        level: 2,
        variation: variations.settle[2],
      },
    ],
  };
  assert.equal(practiceContext(data, "alone", "Hjemme").level, 1);
  assert.equal(practiceContext(data, "alone", "Hjemme").other, special);
  assert.equal(
    practiceContext(data, "alone", "Hjemme", edition).advice?.last,
    special,
  );
  assert.equal(
    practiceContext(data, "alone", "Hjemme", { ...edition, version: 3 }).advice
      ?.last,
    undefined,
  );
  assert.equal(practiceContext(data, "settle", "Hjemme").level, 0);
});
