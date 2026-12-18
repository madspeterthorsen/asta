import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  shiftDay,
  type Completion,
} from "../src/features/astal/model";
import {
  practiceReview,
  planTomorrow,
  nextStep,
} from "../src/features/astal/practiceReview";
const day = "2026-12-17",
  base = initial(undefined, day);
const done: Completion = {
  id: "leash",
  level: 1,
  place: "Have",
  date: day,
  feedback: "easy",
  minutes: 3,
};
const earlier = {
  ...done,
  feedback: "hard" as const,
  date: shiftDay(day, -29),
};
test("30 dage, uden kladder og gentagelser som ekstra dage", () => {
  const d = {
    ...base,
    completed: [done, earlier, done, { ...done, date: shiftDay(day, -30) }],
  };
  const r = practiceReview(d, "leash");
  assert.equal(r.active, 2);
  assert.equal(r.recent, 3);
  assert.equal(r.prior, 1);
  assert.deepEqual(r.pair, [earlier, done]);
  assert.equal(r.latest, done);
});
test("Ingen konklusion ved ændret sted, niveau, manglende vurdering, version eller pause", () => {
  for (const a of [
    { place: "By" },
    { level: 0 },
    { feedback: null },
    { variation: "Andet" },
    { edition: "v2" },
    { date: day },
    { date: shiftDay(day, -30) },
  ]) {
    assert.equal(
      practiceReview({ ...base, completed: [{ ...earlier, ...a }, done] }).pair,
      undefined,
    );
  }
  assert.equal(practiceReview(base).latest, undefined);
});
test("Et svært forsøg giver et konkret lettere trin til samme øvelse", () => {
  assert.match(nextStep(earlier), /første skridt/);
  assert.match(nextStep(done), /to rolige skridt/);
});
test("Mindst nylige fokus foreslås, og kun et aktivt valg ændrer morgendagen", () => {
  const d = {
    ...base,
    profile: { ...base.profile, topics: ["Gåture", "Kontakt"] },
    completed: [done],
  };
  const r = practiceReview(d);
  assert.equal(r.suggested, "name");
  const chosen = planTomorrow(d, r.tomorrow, "leash");
  assert.equal(practiceReview(chosen).suggested, "leash");
  assert.equal(planTomorrow(chosen, r.tomorrow, "name"), chosen);
  assert.equal(planTomorrow(chosen, day, "name"), chosen);
  assert.equal(
    planTomorrow(chosen, r.tomorrow, "leash", "leash").scheduled?.[r.tomorrow],
    undefined,
  );
  assert.equal(d.scheduled?.[r.tomorrow], undefined);
});
import { wrapNavigation } from "../src/features/astal/overviewLayout";
test("Bundmenu følger både faktisk tekstbredde og systemets tekstskalering", () => {
  assert.equal(wrapNavigation(320, 1, 58), false);
  assert.equal(wrapNavigation(320, 1, 87), true);
  assert.equal(wrapNavigation(390, 1, 87), true);
  assert.equal(wrapNavigation(390, 1.5, 0), true);
  assert.equal(wrapNavigation(680, 1.5, 87), false);
});
