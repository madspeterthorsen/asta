import assert from "node:assert/strict";
import { test } from "node:test";
import {
  attemptFilters,
  ratingDate,
} from "../src/features/astal/attemptFilters";
import { attemptComparison } from "../src/features/astal/attemptComparison";
import { initial, type Completion } from "../src/features/astal/model";

test("Stedskift udvider ikke en variant til alle forsøg. Nulstilling viser det nye sted", () => {
  const entry: Completion = {
    id: "name",
    date: "2026-12-17",
    place: "Have",
    variation: "Med line",
    feedback: "easy",
    minutes: 2,
  };
  const data = {
    ...initial(),
    completed: [entry, { ...entry, place: "By", variation: "Uden line" }],
  };
  const city = attemptComparison(data, "name", "By");
  const filters = attemptFilters(city.variants, "  bil  ", "Med line");
  assert.equal(filters.missing, true);
  assert.match(filters.description, /Med line/);
  assert.match(filters.description, /“bil”/);
  assert.equal(
    attemptComparison(data, "name", "By", "", filters.selected).count,
    0,
  );
  assert.equal(
    attemptComparison(data, "name", "Have", "", filters.selected).count,
    1,
  );
  const reset = attemptFilters(city.variants, "");
  assert.equal(reset.description, "");
  assert.equal(
    attemptComparison(data, "name", "By", "", reset.selected).count,
    1,
  );
});
test("Vurderinger samme dag viser tid når den kendes og opfinder ingen tid for ældre forsøg", () => {
  const date = "2026-12-17";
  assert.equal(
    ratingDate({ date, at: date + "T09:05" }, date),
    "17.12.2026 kl. 09:05",
  );
  assert.equal(
    ratingDate({ date, at: date + "T16:30" }, date),
    "17.12.2026 kl. 16:30",
  );
  assert.equal(ratingDate({ date }, date), "17.12.2026 · uden klokkeslæt");
  assert.equal(
    ratingDate({ date, at: date + "T16:30" }, "2026-12-18"),
    "17.12.2026",
  );
});
