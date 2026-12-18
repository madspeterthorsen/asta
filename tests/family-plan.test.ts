import assert from "node:assert/strict";
import test from "node:test";
import { initial, changeDay, type Data } from "../src/features/astal/model";
import {
  assignTask,
  familyPlan,
  familyKey,
  trainerKey,
  readAssignments,
} from "../src/features/astal/familyTasks";
const day = "2026-12-31",
  tom = "2027-01-01";
const d: Data = {
  ...initial(undefined, day),
  order: ["meal", "name"],
  postponed: ["meal"],
  scheduled: { [tom]: "leash" },
};
test("Morgendagens aftaler følger næste dags rækkefølge og respekterer pause", () => {
  const paused = { ...d, off: day };
  assert.deepEqual(familyPlan(paused, false).ids, []);
  const plan = familyPlan(paused, true);
  assert.equal(plan.date, tom);
  assert.deepEqual(plan.ids, changeDay(paused, tom).order);
  assert.equal(plan.ids[0], "leash");
  const postponed = familyPlan({ ...d, scheduled: {} }, true);
  assert.equal(postponed.ids[0], "meal");
  assert.equal(familyPlan({ ...d, off: tom }, true).paused, true);
});
test("Sara og Emil kan aftale ansvar i morgen uden at ændre dagens faktiske træner", () => {
  const assigned = assignTask(
    assignTask({}, day, "meal", "Sara"),
    tom,
    "meal",
    "Emil",
  );
  const done = assignTask({}, day, "meal", "Emil");
  assert.notEqual(familyKey("guest"), trainerKey("guest"));
  assert.equal(readAssignments(JSON.stringify(done))[day + ":meal"], "Emil");
  assert.equal(assigned[day + ":meal"], "Sara");
  assert.equal(assigned[tom + ":meal"], "Emil");
  assert.equal(done[tom + ":meal"], undefined);
});
