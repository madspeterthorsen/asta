import { test } from "node:test";
import assert from "node:assert/strict";
import { initial, journal, type EventItem } from "../src/features/astal/model";
import { walkHistory } from "../src/features/astal/walkHistory";
const date = "2026-12-17";
const a: EventItem = {
  kind: "toilet",
  detail: "Tur",
  route: "Hækken med Birk",
  at: date + "T07:10",
  key: "a",
};
const b: EventItem = { ...a, key: "b", route: undefined, detail: "Begge dele" };
const c: EventItem = { ...a, key: "c", at: "2026-12-16T23:59" };
test("Flere ture i samme minut, datoer, søgning og adskillelse fra uheld", () => {
  const events = [
    c,
    a,
    b,
    { ...a, key: "d", detail: "Uheld inde" },
    { ...a, key: "e", kind: "note" as const },
  ];
  const { walks, counts } = walkHistory(events);
  assert.deepEqual(
    walks.map((e) => e.key),
    ["b", "a", "c"],
  );
  assert.equal(counts.get(date), 2);
  assert.equal(counts.size, 2);
  assert.equal(walkHistory(events, "BIRK hækken 16.12").walks[0].key, "c");
  assert.deepEqual(walkHistory(events, "tisset").walks, [b]);
  assert.equal(walkHistory([]).walks.length, 0);
});
test("Ret tur til uheld, fortryd, flyt tur, slet og gendan uden at miste ledsager", () => {
  let d = journal(journal(initial(undefined, date), a), b);
  d = journal(d, { ...a, detail: "Uheld inde", route: undefined });
  assert.deepEqual(walkHistory(d.events).walks, [b]);
  d = journal(d, a);
  assert.equal(walkHistory(d.events, "Birk").walks.length, 1);
  d = journal(d, { ...a, at: c.at });
  assert.equal(walkHistory(d.events).counts.size, 2);
  d = journal(d, b, true);
  assert.equal(walkHistory(d.events).walks.length, 1);
  d = journal(d, b);
  assert.equal(walkHistory(d.events).walks.length, 2);
});
