import { test } from "node:test";
import assert from "node:assert/strict";
import { careSummary, handoverKey } from "../src/features/astal/careSummary";
import { initial, type Data } from "../src/features/astal/model";
const day = "2026-12-17",
  prior = "2026-12-16",
  d: Data = { ...initial(undefined, day), order: ["meal", "name"] };
const wake = {
  kind: "nap" as const,
  key: "a",
  at: prior + "T23:40",
  end: day + "T00:10",
  detail: "hemmelig",
};
const pee = {
  kind: "toilet" as const,
  key: "b",
  at: prior + "T22:00",
  detail: "Begge dele",
  route: "privat",
};
test("Natlig overdragelse adskiller seneste tur og tissetur", () => {
  const before = careSummary({ ...d, events: [pee, wake] }, {});
  assert.match(before.afterNap!, /Ingen tur/);
  assert.equal(before.lastCare, wake.end);
  const after = careSummary(
    {
      ...d,
      events: [
        pee,
        wake,
        { ...pee, key: "c", detail: "Tur", at: day + "T00:30" },
      ],
    },
    {},
  );
  assert.equal(after.lastPee, pee.at);
  assert.match(after.result!, /ikke registreret/);
  assert.match(after.afterNap!, /^Tur registreret/);
  assert.doesNotMatch(JSON.stringify(after), /hemmelig|privat/);
});
test("Åben lur og samtidige registreringer giver ingen gættet rækkefølge", () => {
  assert.match(
    careSummary({ ...d, events: [{ ...wake, end: undefined }, pee] }, {})
      .afterNap!,
    /Sluttid mangler/,
  );
  assert.match(
    careSummary({ ...d, events: [wake, { ...pee, at: wake.end }] }, {})
      .afterNap!,
    /samme minut/,
  );
});
test("Pausedag og udskudt dag skelnes, aftaler blandes ikke med træner", () => {
  assert.equal(careSummary({ ...d, off: day }, {}).rest, true);
  const v = careSummary(
    {
      ...d,
      postponed: ["name"],
      completed: [
        {
          id: "meal",
          date: day,
          at: day + "T09:00",
          minutes: 1,
          feedback: "easy",
        },
      ],
      stopped: [
        {
          id: "meal",
          date: day,
          at: day + "T11:10",
          level: 0,
          place: "Have",
          step: 0,
          note: "privat",
        },
      ],
    },
    { [day + ":meal"]: "Sara" },
    { [day + ":meal"]: "Emil" },
  );
  assert.equal(v.postponed[0].status, "Udskudt");
  assert.equal(v.tasks[0].trainer, "Emil");
  assert.equal(v.tasks[0].owner, "Sara");
  assert.equal(v.tasks[0].lastStop, day + "T11:10");
  assert.equal(v.tasks[0].lastDone, day + "T09:00");
  assert.doesNotMatch(JSON.stringify(v), /privat/);
});
test("Passerbesked isoleres pr. dag og profil, gamle kladder bevares uden noter", () => {
  assert.notEqual(handoverKey("a", day), handoverKey("a", prior));
  assert.notEqual(handoverKey("a", day), handoverKey("b", day));
  const v = careSummary(
    {
      ...d,
      drafts: {
        alone: {
          id: "alone",
          date: prior,
          at: prior + "T12:00",
          step: 0,
          level: 0,
          place: "Have",
          note: "privat",
        },
      },
    },
    {},
  );
  assert.equal(v.drafts[0].place, "Have");
  assert.doesNotMatch(JSON.stringify(v), /privat/);
});
