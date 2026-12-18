import test from "node:test";
import assert from "node:assert/strict";
import { initial } from "../src/features/astal/model";
import {
  memoryDate,
  orderedMemories,
  removeMemory,
  saveMemory,
  sectionState,
  type DashboardSession,
} from "../src/features/astal/dashboardSession";
const today = "2026-12-17";
test("Mindedato accepterer danske datoer, skudår og blank som i dag", () => {
  assert.equal(memoryDate("", today), today);
  assert.equal(memoryDate("9/1/2026", today), "2026-01-09");
  assert.equal(memoryDate("29.02.2024", today), "2024-02-29");
  assert.equal(memoryDate("29.02.2025", today), null);
  assert.equal(memoryDate("2025-01-31", today), "2025-01-31");
});
test("Fremtid, ugyldig dato og skrivefejl bevarer mindekladde og dato", async () => {
  const session: DashboardSession = {};
  const state = sectionState(session, "memory");
  state.patch({ note: "Otto", edit: true });
  let calls = 0;
  for (const dateInput of ["18.12.2026", "31.11.2026", "15.12.2026"]) {
    state.patch({ dateInput });
    await saveMemory(session, today, async () => {
      calls++;
      return false;
    });
    assert.equal(state.read().note, "Otto");
    assert.equal(state.read().dateInput, dateInput);
    assert.ok(state.read().feedback);
  }
  assert.equal(calls, 1);
});
test("Tilbageført minde gemmes kronologisk, sletning rammer kun det valgte minde", async () => {
  const session: DashboardSession = {};
  const first = { date: "2026-12-14", title: "Otto" },
    second = { ...first },
    latest = { date: today, title: "Skov" };
  let data = { ...initial(), moments: [first, latest, second] };
  sectionState(session, "memory").patch({
    note: "Fred",
    dateInput: "15.12.2026",
  });
  await saveMemory(session, today, async (fn) => {
    data = fn(data) as typeof data;
    return true;
  });
  assert.deepEqual(data.moments, [
    latest,
    { date: "2026-12-15", title: "Fred" },
    first,
    second,
  ]);
  assert.equal(sectionState(session, "memory").read().dateInput, "");
  assert.equal(removeMemory(data, first).moments?.[2], second);
  assert.equal(removeMemory(data, { ...first }), data);
  assert.equal(orderedMemories([first, latest])[0], latest);
});
