import assert from "node:assert/strict";
import test from "node:test";
import {
  assignTask,
  readAssignments,
  familyKey,
} from "../src/features/astal/familyTasks";

test("Sara og Emil kan fordele, genåbne, bytte og fjerne ansvar uden at ændre andre aftaler", () => {
  const date = "2026-12-17";
  const sara = assignTask({}, date, "meal", " Sara ");
  const both = assignTask(sara, date, "bitework", "Emil");
  const restored = readAssignments(JSON.stringify(both));
  assert.deepEqual(restored, {
    "2026-12-17:meal": "Sara",
    "2026-12-17:bitework": "Emil",
  });
  const changed = assignTask(restored, date, "meal", "Emil");
  const removed = assignTask(changed, date, "bitework", "");
  assert.deepEqual(removed, { "2026-12-17:meal": "Emil" });
  assert.deepEqual(sara, { "2026-12-17:meal": "Sara" });
  assert.equal(Object.hasOwn(restored, "2026-12-18:meal"), false);
  assert.notEqual(familyKey("guest"), familyKey("other"));
});
test("Ugyldige eller ukendte lokale aftaler bliver ikke tolket som en tom fordeling", () => {
  assert.deepEqual(readAssignments(null), {});
  for (const value of [
    "",
    "null",
    "[]",
    '{"2026-12-17:ukendt":"Sara"}',
    '{"2026-12-17:meal":false}',
    '{"2026-12-17:meal":"  "}',
  ])
    assert.throws(() => readAssignments(value));
});
