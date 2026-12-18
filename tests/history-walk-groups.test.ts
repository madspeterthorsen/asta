import test from "node:test";
import assert from "node:assert/strict";
import { initial, type EventItem } from "../src/features/astal/model";
import { searchHistory } from "../src/features/astal/historySearch";

const start: EventItem = {
  kind: "toilet",
  at: "2026-12-31T23:55",
  key: "tur1",
  walkId: "tur1",
  route: "Gården",
  by: "Sara",
  detail: "Tur",
};
const next: EventItem = {
  ...start,
  at: "2027-01-01T00:05",
  key: "tur2",
  route: "Parken",
  by: "Emil",
  detail: "Begge dele",
};

test("Én gåtur kan søges med ruter, ledsagere, datoer og tider fra begge sider af midnat", () => {
  const data = { ...initial(), events: [next, start] };
  const result = searchHistory(
    data,
    "GA\u030ARDEN Parken Sara Emil tisset 23:55 00:05 01.01.2027",
  );
  assert.equal(result.length, 1);
  assert.equal(result[0].date, "2026-12-31");
  assert.equal(result[0].time, "23:55");
  assert.match(
    result[0].note,
    /Gården · Tur · Sara\n01.01.2027 kl. 00:05 · Parken · Tisset og afføring · Emil/,
  );
  assert.equal(searchHistory(data, "2027-01-01").length, 1);
  assert.equal(searchHistory(data, "", "all").length, 1);
  assert.equal(searchHistory(data, "", "easy").length, 0);
});
test("Rettelse, fortryd og selvstændige ture ændrer ikke den oprindelige søgehistorik", () => {
  const data = { ...initial(), events: [start, next] };
  const changed = { ...data, events: [start, { ...next, route: "Stranden" }] };
  assert.equal(searchHistory(changed, "Parken").length, 0);
  assert.equal(searchHistory(changed, "Stranden").length, 1);
  assert.equal(searchHistory(data, "Parken").length, 1);
  const extra = { ...next, key: "tur3", walkId: undefined };
  assert.equal(
    searchHistory({ ...data, events: [start, next, extra] }, "gåtur").length,
    2,
  );
});
