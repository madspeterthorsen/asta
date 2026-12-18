import test from "node:test";
import assert from "node:assert/strict";
import {
  changedTask,
  updateTaskEdit,
  taskNameIssue,
} from "../src/features/astal/taskEditor";
import { assignTask } from "../src/features/astal/familyTasks";

test("Skift mellem i dag og i morgen bevarer det ugemte navn på rette dag", () => {
  const d = "2026-12-17",
    tomorrow = "2026-12-18";
  const first = updateTaskEdit({}, d, {
    id: "meal",
    actual: false,
    original: "Emil",
    name: "Sara Henriette Madsen-Thomsen",
  });
  const both = updateTaskEdit(first, tomorrow, {
    id: "meal",
    actual: false,
    original: "Sara",
    name: "Emil Alexander Nielsen-Hansen",
  });
  assert.equal(changedTask(both[d]), true);
  assert.equal(first[tomorrow], undefined);
  const after = updateTaskEdit(both, tomorrow);
  assert.equal(after[d]?.name, first[d]?.name);
  assert.equal(changedTask(after[tomorrow]), false);
  assert.equal(changedTask({ ...first[d]!, name: " Emil " }), false);
});
test("Lange navne får feedback ved samme grænse som lokal lagring", () => {
  const full = "A".repeat(32);
  assert.equal(taskNameIssue(" " + full + " "), "");
  assert.ok(taskNameIssue(full + "B"));
  assert.throws(() => assignTask({}, "2026-12-17", "meal", full + "B"));
});
