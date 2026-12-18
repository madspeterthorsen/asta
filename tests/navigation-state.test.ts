import test from "node:test";
import assert from "node:assert/strict";
import {
  exerciseAction,
  walkHeading,
  initialToiletDetail,
} from "../src/features/astal/navigationState";
test("Forsiden skelner mellem genoptagelse og første start", () => {
  assert.equal(exerciseAction(true, 5), "Fortsæt øvelse");
  assert.equal(exerciseAction(false, 5), "Start øvelse · ca. 5 min.");
});
test("Dagbogens overskrift følger handlingen ved rettelser og uheld", () => {
  assert.equal(walkHeading(false, false, "Tur"), "Ny tur");
  assert.equal(walkHeading(true, false, "Tisset"), "Føj til tur");
  assert.equal(walkHeading(false, true, "Tur"), "Ret tur");
  assert.equal(walkHeading(false, false, "Uheld inde"), "Uheld inde");
  assert.equal(walkHeading(true, true, "Uheld inde"), "Ret uheld");
});

test("Toilet kræver et valg, mens Ny tur er bevidst valgt og Føj til tur venter på hændelsen", () => {
  assert.equal(initialToiletDetail("journal"), "");
  assert.equal(
    walkHeading(false, false, initialToiletDetail("journal")),
    "Toilet",
  );
  assert.equal(initialToiletDetail("newWalk"), "Tur");
  assert.equal(initialToiletDetail("addToWalk"), "");
  assert.equal(
    walkHeading(true, false, initialToiletDetail("addToWalk")),
    "Føj til tur",
  );
});
