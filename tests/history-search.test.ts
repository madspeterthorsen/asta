import test from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  blankProfile,
  recordTraining,
} from "../src/features/astal/model";
import { searchHistory } from "../src/features/astal/historySearch";
const day = "2026-12-16";
test("Minder, afbrudte og afsluttede forsøg kan findes på tværs af uger uden at ændre data", () => {
  const data = recordTraining(
    initial(blankProfile(day), day),
    "name",
    "easy",
    day,
    { place: "Gård", note: "Otto ved døren" },
  );
  data.moments = [{ date: "2026-11-02", title: "Otto i gården" }];
  data.stopped = [
    {
      date: "2026-12-12",
      at: "2026-12-12T10:30",
      step: 0,
      id: "name",
      level: 0,
      place: "Gård",
      note: "Otto gik",
    },
  ];
  const before = JSON.stringify(data);
  assert.deepEqual(
    searchHistory(data, "  OTTO  gård ").map((r) => r.date),
    [day, "2026-12-12", "2026-11-02"],
  );
  assert.equal(searchHistory(data, "afbrudt Otto")[0].time, "10:30");
  assert.equal(searchHistory(data, "16.12.2026 let")[0].note, "Otto ved døren");
  assert.deepEqual(searchHistory(data, "  "), []);
  assert.deepEqual(searchHistory(data, "park"), []);
  assert.equal(JSON.stringify(data), before);
});

test("Søgning finder også variationsteksten vist i Fremskridt", () => {
  const data = recordTraining(
    initial(blankProfile(day), day),
    "bitework",
    "easy",
    day,
    { place: "Have", variation: "Tilbyd legetøjet før legen bliver vild." },
  );
  assert.equal(searchHistory(data, "have legetøjet").length, 1);
});
