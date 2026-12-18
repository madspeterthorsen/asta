import assert from "node:assert/strict";
import { test } from "node:test";
import { progressPeriods } from "../src/features/astal/progressPeriods";
import {
  initial,
  shiftDay,
  recordTraining,
  pauseTraining,
} from "../src/features/astal/model";
test("90 dage uden overlap, to forsøg samme dag, kladde og afbrudt", () => {
  const day = "2027-01-15";
  let d = initial(undefined, day);
  for (const n of [90, 89, 60, 59, 30, 29, 0, 0])
    d = recordTraining(d, "leash", "easy", shiftDay(day, -n));
  const a = {
    id: "meal" as const,
    date: day,
    place: "Have",
    step: 0,
    note: "",
    level: 0,
    at: day + "T11:00",
  };
  d = pauseTraining(pauseTraining(d, a, "stop"), a, "draft");
  const rows = progressPeriods(d, day);
  assert.deepEqual(
    rows.map((r) => r.done),
    [2, 2, 3],
  );
  assert.deepEqual(
    rows.map((r) => r.days),
    [2, 2, 2],
  );
  assert.deepEqual(
    rows.map((r) => r.stopped),
    [0, 0, 1],
  );
  assert.equal(rows[2].drafts, 1);
  assert.equal(rows[2].easy, 3);
});
