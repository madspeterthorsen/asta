import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  type Data,
  type Completion,
} from "../src/features/astal/model";
import { dayAttempts, saveRating } from "../src/features/astal/reviewRating";
const date = "2026-12-17";
const item: Completion = {
  date,
  id: "name",
  minutes: 1,
  feedback: null,
  at: date + "T09:00",
  place: "Have",
};
function sample(): Data {
  return {
    ...initial(undefined, date),
    completed: [
      { ...item, date: "2026-12-16" },
      { ...item },
      { ...item, id: "meal" },
      { ...item },
    ],
  };
}
test("To ens forsøg samme minut kan vurderes separat og vurderingen kan fjernes", async () => {
  let d = sample();
  const rows = dayAttempts(d.completed, date);
  assert.deepEqual(
    rows.map((r) => r.number),
    [1, 1, 2],
  );
  const update = async (fn: (v: Data) => Data) => {
    d = fn(d);
    return true;
  };
  assert.equal(
    await saveRating(update, rows[2].index, rows[2].item, "easy"),
    "saved",
  );
  assert.deepEqual(
    d.completed.map((c) => c.feedback),
    [null, null, null, "easy"],
  );
  assert.equal(await saveRating(update, 3, d.completed[3], null), "saved");
  assert.equal(d.completed[3].feedback, null);
});
test("Afvist skrivning og ændret rækkefølge må ikke bekræfte en rettelse", async () => {
  const d = sample(),
    row = d.completed[1];
  assert.equal(
    await saveRating(
      async (fn) => {
        fn(d);
        return false;
      },
      1,
      row,
      "easy",
    ),
    "error",
  );
  assert.equal(
    await saveRating(
      async () => {
        throw Error("disk");
      },
      1,
      row,
      "easy",
    ),
    "error",
  );
  const changed = { ...d, completed: d.completed.slice(1) };
  assert.equal(
    await saveRating(
      async (fn) => {
        assert.equal(fn(changed), changed);
        return true;
      },
      1,
      row,
      "easy",
    ),
    "stale",
  );
  assert.equal(row.feedback, null);
});

import { attemptComparison } from "../src/features/astal/attemptComparison";
test("Filtreret historik beholder samme forsøgsnummer som dagsvisningen", () => {
  const d = sample();
  d.completed[1].place = "By";
  d.completed[3].note = "ved døren";
  const c = attemptComparison(d, "name", "Have", "døren");
  assert.equal(c.entries.length, 1);
  assert.equal(c.entries[0].dayNumber, 2);
  assert.equal(
    c.entries[0].dayNumber,
    dayAttempts(d.completed, date)[2].number,
  );
});
