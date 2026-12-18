import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  blankProfile,
  readData,
  recordTraining,
} from "../src/features/astal/model";
import { advise } from "../src/features/chat/advisor";
import {
  fallback,
  options,
  parseLibrary,
  ground,
  valid,
  retrieve,
  type Entry,
} from "../src/features/kb/library";
const dog = initial({ ...blankProfile(), name: "Max", topics: ["Gåture"] });
const fresh: Entry = {
  slug: "postkasse",
  version: 3,
  state: "live",
  doc: {
    kind: "exercise",
    topic: "Gåture",
    title: "Rolig postkasse",
    duration: 2,
    intro: "Gå en lille tur",
    steps: [{ title: "Postkasse", body: "Lad Asta kigge på afstand." }],
    supplies: [],
    note: "Hold pause",
    tags: ["postkasse"],
  },
};
const program: Entry = {
  slug: "walk",
  version: 1,
  state: "live",
  doc: { kind: "program", title: "Tur", lessons: ["leash", "postkasse"] },
};
const rows = [...fallback, fresh, program];
test("Bundtet indeholder alle 10 øvelser og 9 guides", () => {
  assert.equal(parseLibrary(fallback).length, 19);
  assert.equal(fallback.filter((r) => r.doc.kind === "exercise").length, 10);
});
test("Ingen kladder eller arkiverede råd i appen", () => {
  assert.throws(() => parseLibrary([{ ...fresh, state: "draft" }]));
  assert.deepEqual(parseLibrary([{ ...fresh, state: "archived" }]), []);
  assert.throws(() =>
    parseLibrary([{ ...fresh, doc: { ...fresh.doc, steps: [] } }]),
  );
  assert.equal(
    valid({ kind: "source", title: "Forkert", url: "javascript:alert()" }),
    false,
  );
});
test("Nyt øvelses-id findes gennem opslag og personaliseres", () => {
  const q = "Hvordan øver vi postkasse?";
  const a = ground(rows, q, dog, advise(dog, "2026-12-17", q));
  assert.match(a.text, /Max kigge/);
  assert.equal(a.referenceId, "postkasse");
  assert.equal(retrieve(rows, "xyzxyz").length, 0);
});
test("Sundhedsbesked og fagligt stop har forrang for søgeresultat", () => {
  const q = "Min hund kaster op ved en postkasse";
  const a = advise(dog, "2026-12-17", q);
  assert.equal(a.kind, "health");
  assert.equal(ground(rows, q, dog, a), a);
});
test("Tilpas forløb til fokus og vurdering. Gem ny øvelse på tværs af versioner", () => {
  const hard = recordTraining(dog, "leash", "hard", "2026-12-17");
  assert.equal(options(rows, hard)[0].next?.slug, "leash");
  assert.equal(options(rows, hard)[0].relevant, true);
  const easy = recordTraining(hard, "leash", "easy", "2026-12-17");
  assert.equal(options(rows, easy)[0].next?.slug, "postkasse");
  const saved = readData({
    ...easy,
    libraryLog: [
      {
        slug: "postkasse",
        version: 3,
        title: "Rolig postkasse",
        date: "2026-12-17",
        feedback: "easy",
      },
    ],
  });
  assert.equal(options(rows, saved)[0].done, 2);
  assert.equal(options([...fallback, program], saved).length, 0);
  assert.equal(saved.libraryLog?.[0].version, 3);
});
test("En revideret øvelse ændrer trinsvaret og viser den rigtige version", () => {
  const v = fallback.find((r) => r.slug === "name")!;
  const copy = structuredClone(v);
  copy.version = 4;
  copy.doc.steps![0].body = "Sæt dig hos Asta.";
  const q = "Vis mig første trin";
  const reply = advise(dog, "2026-12-17", q, { topic: "name", step: 0 });
  const got = ground([copy], q, dog, reply);
  assert.equal(got.text, "Sæt dig hos Max.");
  assert.match(got.reference!, /v4/);
});
