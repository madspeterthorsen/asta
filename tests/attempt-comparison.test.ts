import assert from "node:assert/strict";
import { test } from "node:test";
import { attemptComparison } from "../src/features/astal/attemptComparison";
import { initial, type Attempt, type Data } from "../src/features/astal/model";

const a: Attempt = {
  id: "alone",
  at: "2026-12-17T10:00",
  date: "2026-12-17",
  place: "Hjemme",
  step: 0,
  level: 0,
  variation: "Dør",
  note: "med nøgler",
};
const data: Data = {
  ...initial(),
  profile: { ...initial().profile, name: "Vera" },
  drafts: { alone: a },
  stopped: [a, { ...a, place: "Andet hjem" }],
  completed: [
    {
      ...a,
      minutes: 3,
      feedback: "easy",
      at: "2026-12-17T10:45",
      note: "uden nøgler",
      variation: "Stol",
    },
    { ...a, minutes: 3, feedback: "hard" },
    { ...a, minutes: 3, feedback: "easy", place: "Andet hjem" },
    { ...a, minutes: 3, feedback: "easy", id: "name" },
  ],
};
test("Første og seneste forsøg sorteres på tidspunkt og isoleres efter sted og øvelse", () => {
  const c = attemptComparison(data, "alone", "Hjemme");
  assert.equal(c.count, 2);
  assert.ok(c.first);
  assert.equal(c.first.feedback, "hard");
  assert.equal(c.last?.feedback, "easy");
  assert.equal(c.easy, 1);
  assert.equal(c.rated, 2);
  assert.equal(c.draft, a);
  assert.equal(c.stopped, 1);
});
test("Med og uden nøgler samt variant og sted kan adskilles", () => {
  assert.equal(
    attemptComparison(data, "alone", "Hjemme", "MED NØGLER").easy,
    0,
  );
  assert.equal(
    attemptComparison(data, "alone", "Hjemme", "uden nøgler").stopped,
    0,
  );
  assert.equal(
    attemptComparison(data, "alone", "Hjemme", "", "Stol").draft,
    undefined,
  );
  assert.equal(attemptComparison(data, "alone", "Andet hjem").count, 1);
});
test("Ældre gennemførelser uden bedømmelse ligger under Hjemme og indgår ikke i let-andel", () => {
  const c = attemptComparison(
    {
      ...initial(),
      completed: [{ id: "alone", feedback: null, date: a.date, minutes: 1 }],
    },
    "alone",
    "Hjemme",
  );
  assert.equal(c.count, 1);
  assert.equal(c.rated, 0);
});

import { contrastNotes } from "../src/features/astal/attemptComparison";
import { suggestion, readData } from "../src/features/astal/model";
test("To svære forsøg skjuler ikke den lette midtimellem eller en manglende vurdering", () => {
  const completed = ([null, "hard", "easy", "hard", null] as const).map(
    (feedback, i) => ({ ...a, minutes: 1, feedback, note: "Forsøg " + i }),
  );
  const c = attemptComparison({ ...data, completed }, "alone", "Hjemme");
  assert.equal(c.count, 5);
  assert.equal(c.rated, 3);
  assert.deepEqual(
    c.recent.map((e) => e.feedback),
    ["hard", "easy", "hard"],
  );
  assert.equal(c.lastEasy?.note, "Forsøg 2");
  assert.equal(c.firstRated?.note, "Forsøg 1");
  assert.equal(c.lastRated?.note, "Forsøg 3");
  assert.equal(c.entries.length, 7);
});
test("Modsatrettede noter adskilles, tvetydige og uvurderede tæller ikke", () => {
  const c = data.completed[0];
  const rows = [
    c,
    { ...c, feedback: "hard" as const, note: "MED NØGLER" },
    { ...c, note: "med nøgler og uden nøgler" },
    { ...c, note: "Andet" },
    { ...c, feedback: null },
  ];
  assert.deepEqual(contrastNotes(rows, "med nøgler", "uden nøgler"), {
    groups: [
      { count: 1, easy: 0 },
      { count: 1, easy: 1 },
    ],
    ambiguous: 1,
  });
  assert.equal(contrastNotes(rows, "A", " a "), null);
});
test("Variant og sted har hver deres forslag", () => {
  assert.equal(suggestion(data, "alone", "Hjemme", "Stol").level, 1);
  assert.equal(suggestion(data, "alone", "Hjemme", "Dør").gentle, true);
  assert.equal(suggestion(data, "alone", "Have", "Dør").last, undefined);
});
test("Første kladdetid skal være gyldig, og ældre data kan stadig læses", () => {
  assert.ok(readData(data));
  assert.throws(() =>
    readData({ ...data, drafts: { alone: { ...a, firstDraftAt: "fejl" } } }),
  );
});
