import { test } from "node:test";
import assert from "node:assert/strict";
import { careSummary } from "../src/features/astal/careSummary";
import { initial, validEvent, type Data } from "../src/features/astal/model";
import { advise } from "../src/features/chat/advisor";
const date = "2026-12-17";
const data: Data = {
  ...initial(undefined, date),
  order: ["settle", "meal"],
  events: [
    {
      key: "a",
      at: date + "T09:10",
      kind: "toilet",
      detail: "Tur",
      by: "Emil",
      route: "Birk",
    },
    { key: "b", at: date + "T09:50", kind: "toilet", detail: "Uheld inde" },
    { key: "c", at: date + "T11:00", kind: "nap", detail: "privat note" },
    { key: "d", at: date + "T08:30", kind: "food", detail: "privat note" },
  ],
};
test("Pasning udelader private noter, rute og uheld fra sidste tur", () => {
  const view = careSummary(data, { [date + ":meal"]: "Sara" });
  assert.equal(view.care[0].at, date + "T09:10");
  assert.equal(view.care[0].by, "Emil");
  assert.equal(view.care[1].at, date + "T08:30");
  assert.equal(view.care[2].missing, true);
  assert.equal(view.tasks[1].owner, "Sara");
  assert.doesNotMatch(JSON.stringify(view), /privat note|Birk/);
  assert.equal(
    careSummary({ ...data, postponed: ["meal"] }, {}).tasks.length,
    1,
  );
});
test("Rute skal være tekst og høre til en tur", () => {
  const e = data.events![0];
  assert.ok(validEvent(e));
  assert.ok(!validEvent({ ...e, route: "a".repeat(81) }));
  assert.ok(!validEvent({ ...e, kind: "food" }));
});
test("Chatten bruger de nye knapnavne og markerer åben lur", () => {
  assert.match(
    advise(data, date, "Hvordan registrerer jeg en tur og tis?").text,
    /Toilet/,
  );
  assert.match(
    advise(data, date, "Uheld efter lur de sidste syv dage?").text,
    /mangler sluttid/,
  );
  assert.match(advise(data, date, "Uheld efter lur?").text, /Afslut lur/);
});
