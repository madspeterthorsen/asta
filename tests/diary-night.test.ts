import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  journal,
  napConflict,
  recentStamp,
  type EventItem,
} from "../src/features/astal/model";
const sleep: EventItem = {
  kind: "nap",
  at: "2026-12-16T23:40",
  end: "2026-12-17T00:15",
  detail: "",
  key: "a",
};
test("Efterregistrering går korrekt tilbage over midnat", () => {
  assert.equal(
    recentStamp(30, new Date(2026, 11, 17, 0, 10)),
    "2026-12-16T23:40",
  );
});
test("Lure kan mødes men må ikke overlappe, en rettelse tæller ikke dobbelt", () => {
  assert.equal(napConflict(sleep, [sleep]), false);
  assert.equal(
    napConflict(
      { ...sleep, key: "b", at: "2026-12-17T00:10", end: undefined },
      [sleep],
    ),
    true,
  );
  assert.equal(
    napConflict(
      { ...sleep, key: "b", at: "2026-12-17T00:15", end: undefined },
      [sleep],
    ),
    false,
  );
});
test("Fortryd rettelse, sletning og oprettelse uden at miste andre hændelser", () => {
  const d = initial(undefined, "2026-12-17");
  const meal: EventItem = {
    kind: "food",
    at: "2026-12-17T09:30",
    detail: "",
    key: "b",
  };
  let state = journal(journal(d, sleep), meal);
  state = journal(state, { ...meal, at: "2026-12-16T23:30" });
  assert.equal(state.diary.food, 0);
  state = journal(state, meal);
  assert.equal(state.diary.food, 1);
  state = journal(journal(state, meal, true), meal);
  assert.equal(state.diary.food, 1);
  assert.deepEqual(journal(state, meal, true).events, [sleep]);
});
