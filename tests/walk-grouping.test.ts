import test from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  journal,
  validEvent,
  type EventItem,
} from "../src/features/astal/model";
import { walkHistory, walkKey } from "../src/features/astal/walkHistory";
const date = "2026-12-17";
const start: EventItem = {
  key: "a",
  kind: "toilet",
  at: "2026-12-16T23:55",
  route: "Gård med Birk",
  detail: "Tur",
};
const next: EventItem = {
  key: "b",
  kind: "toilet",
  walkId: start.key,
  at: date + "T00:05",
  by: "Mikkel",
  detail: "Tisset",
};
const other: EventItem = { ...next, walkId: undefined, key: "c" };
test("Søgning kombinerer rute, ledsager, resultat og tidspunkt uden at skille natlig tur", () => {
  const items = [
    next,
    other,
    start,
    { ...next, key: "d", detail: "Uheld inde" },
  ];
  const snapshot = JSON.stringify(items);
  const { counts, walks, groups } = walkHistory(
    items,
    "gÅrd birK Mikkel TISSET 17.12",
  );
  assert.deepEqual(walks, [start]);
  assert.deepEqual(groups.get(walkKey(start)), [start, next]);
  assert.equal(counts.get("2026-12-16"), 1);
  assert.equal(counts.has(date), false);
  assert.equal(walkHistory(items, "uheld").walks.length, 0);
  assert.equal(JSON.stringify(items), snapshot);
});
test("Dagbog tæller kun turens første dato og genberegner ved fjernelse, rettelse og fortryd", () => {
  let d = journal(journal(initial(undefined, date), next), start);
  assert.equal(d.diary.toilet, 0);
  assert.equal(
    d.diaryHistory.find((day) => day.date === "2026-12-16")?.toilet,
    1,
  );
  d = journal(d, start, true);
  assert.equal(d.diary.toilet, 1);
  d = journal(d, start);
  assert.equal(d.diary.toilet, 0);
  d = journal(d, { ...start, detail: "Uheld inde" });
  assert.equal(d.diary.toilet, 1);
  d = journal(d, start);
  d = journal(d, { ...next, walkId: undefined });
  assert.equal(d.diary.toilet, 1);
  assert.equal(walkHistory(d.events).walks.length, 2);
});
test("Samme minut og ældre data bevarer turens nummer ved redigering og søgning", () => {
  const a = { ...other, route: "Først" };
  const b = { ...other, key: "d", route: "Sidst" };
  let d = journal(journal(initial(undefined, date), a), b);
  d = journal(d, { ...a, by: "Sara" });
  const view = walkHistory(d.events, "sidst");
  assert.equal(view.numberByKey.get(b.key), 2);
  assert.equal(view.counts.get(date), 1);
  assert.equal(d.diary.toilet, 2);
  assert.equal(walkKey(a), a.key);
});
test("Tur-id skal være en ikke-tom streng på en toiletregistrering", () => {
  assert.ok(validEvent(start));
  assert.ok(validEvent(next));
  assert.ok(!validEvent({ ...next, walkId: "  " }));
  assert.ok(!validEvent({ ...next, kind: "food" }));
});
