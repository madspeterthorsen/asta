import assert from "node:assert/strict";
import { test } from "node:test";
import { progressPeriods } from "../src/features/astal/progressPeriods";
import {
  initial,
  blankProfile,
  recordTraining,
  shiftDay,
} from "../src/features/astal/model";

const end = "2027-01-15";
test("Vis kun tiden siden hjemkomst, også ved en pause på en hel måned", () => {
  const arrival = shiftDay(end, -35);
  const d = initial({ ...blankProfile(end), arrival }, arrival);
  const rows = progressPeriods(
    recordTraining(d, "leash", "easy", arrival),
    end,
  );
  assert.deepEqual(
    rows.map((r) => [r.from, r.to, r.days]),
    [
      [arrival, shiftDay(end, -30), 1],
      [shiftDay(end, -29), end, 0],
    ],
  );
  assert.equal(rows[1].rated, 0);
});
test("Før hjemkomst er der ingen perioder, på første dag vises kun én dag", () => {
  const d = initial({ ...blankProfile(end), arrival: end }, end);
  assert.deepEqual(progressPeriods(d, shiftDay(end, -1)), []);
  const rows = progressPeriods(d, end);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].from, end);
  assert.equal(rows[0].to, end);
});
