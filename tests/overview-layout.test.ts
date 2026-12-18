import test from "node:test";
import assert from "node:assert/strict";
import {
  stackWidgets,
  weekSpoken,
  latestDiary,
} from "../src/features/astal/overviewLayout";
import { initial, recentDays } from "../src/features/astal/model";
test("Smalle skærme og stor systemtekst skifter til én kolonne", () => {
  assert.equal(stackWidgets(320, 1), true);
  assert.equal(stackWidgets(390, 1), false);
  assert.equal(stackWidgets(390, 1.2), true);
  assert.equal(stackWidgets(768, 2), true);
});
test("Ugens oplæsning omfatter samtlige datoer, også ved årsskifte og afbrudt træning", () => {
  const data = initial();
  data.stopped = [
    {
      date: "2027-01-01",
      at: "2027-01-01T10:00",
      id: "name",
      step: 0,
      note: "",
      place: "Sti",
      level: 0,
    },
  ];
  const days = recentDays(data, "2027-01-02");
  const spoken = weekSpoken(data, days);
  for (const d of days)
    assert.ok(spoken.includes(d.date.split("-").reverse().join(".")));
  assert.match(spoken, /01.01.2027, 1 afbrudt/);
});
test("Kompakt dagbog viser tid og navn uden privat notetekst", () => {
  const data = initial();
  data.events = [
    {
      kind: "note",
      key: "n",
      at: "2027-01-01T11:00",
      detail: "Hemmelig",
      by: "Emil",
    },
    { kind: "food", key: "f", at: "2027-01-01T10:10", detail: "" },
  ];
  assert.equal(latestDiary(data), "Note · 01.01.2027 kl. 11:00 · Emil");
});
