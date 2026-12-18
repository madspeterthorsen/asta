import { test } from "node:test";
import assert from "node:assert/strict";
import {
  changeAgeMode,
  firstFocus,
} from "../src/features/account/profileChoices";
import { blankProfile, startingPlan } from "../src/features/astal/model";
const day = "2026-12-17";
test("To tryk på samme aldersvalg nulstiller hverken dato eller cirka-alder", () => {
  for (const mode of ["Dato", "Cirka", "Ved ikke"] as const) {
    assert.equal(changeAgeMode(mode, mode, day), null);
  }
  assert.deepEqual(changeAgeMode("Dato", "Cirka", day), {
    birth: "",
    estimatedMonths: null,
    ageReference: day,
  });
});
test("Idas første fokus skifter direkte og bevarer resten af listen", () => {
  const p = {
    ...blankProfile(day),
    topics: ["Renlighed", "Ældre emne", "Ro", "Gåture"],
    dailyGoal: 1 as const,
  };
  assert.deepEqual(startingPlan(p, day), ["toilet"]);
  const topics = firstFocus(p.topics, "Ro");
  assert.deepEqual(topics, ["Ro", "Renlighed", "Ældre emne", "Gåture"]);
  assert.deepEqual(startingPlan({ ...p, topics }, day), ["settle"]);
  assert.deepEqual(
    startingPlan(
      { ...p, topics: firstFocus(topics, "Gåture"), dailyGoal: 3 },
      day,
    ),
    ["leash", "settle", "toilet"],
  );
  assert.equal(firstFocus(topics, "Ro"), topics);
  assert.equal(firstFocus(topics, "Kontakt"), topics);
  assert.equal(p.topics[0], "Renlighed");
});
