import test from "node:test";
import assert from "node:assert/strict";
import { initial, type Data } from "../src/features/astal/model";
import { searchHistory } from "../src/features/astal/historySearch";
const date = "2027-01-16";
const data: Data = {
  ...initial(),
  moments: [{ date, title: "Otto ved søen" }],
  events: [
    {
      kind: "note",
      key: "1",
      at: date + "T11:00",
      detail: "Emil og Otto ved søen",
      by: "Sara",
    },
    {
      kind: "note",
      key: "2",
      at: date + "T10:00",
      detail: "Otto raslet",
      by: "Emil",
    },
    {
      kind: "toilet",
      key: "3",
      at: date + "T23:59",
      detail: "Tur",
      route: "Otto",
      by: "Emil",
    },
    {
      kind: "toilet",
      key: "4",
      walkId: "3",
      at: "2027-01-17T00:05",
      detail: "Tisset",
    },
  ],
};
test("Navn i fritekst er ikke en afsender", () => {
  assert.deepEqual(
    searchHistory(data, "Otto", "note", "Emil").map((r) => r.time),
    ["10:00"],
  );
  assert.equal(searchHistory(data, "Emil noter").length, 2);
  assert.equal(searchHistory(data, "Let").length, 0);
});
test("Minder viser kun minder selv ved fælles ord og dato", () => {
  assert.deepEqual(
    searchHistory(data, "”søen, Otto” 16. jan.", "moment").map((r) => r.note),
    ["Otto ved søen"],
  );
  assert.equal(searchHistory(data, "Otto", "easy").length, 0);
  assert.equal(searchHistory(data, "Otto minder").length, 1);
});
test("Nattur findes samlet via begge døgn og beholder startdato", () => {
  const rows = searchHistory(data, "Otto 16/1 17. januar", "walk");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].date, date);
});
