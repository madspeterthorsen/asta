import test from "node:test";
import assert from "node:assert/strict";
import { initial } from "../src/features/astal/model";
import { advise } from "../src/features/chat/advisor";

const date = "2026-12-17";
const base = initial(undefined, date);
const data = {
  ...base,
  profile: { ...base.profile, home: true, name: "Liv", gender: "Hun" as const },
};
const ask = (text: string) =>
  advise(data, date, text, { topic: "name", step: 1 });

test("Mikkel dag 68 – tur med en anden hund bryder tidligere navnetræning", () => {
  for (const q of [
    "Kan jeg justere øvelsen efter, at Liv går sammen med en anden hund?",
    "Hvordan øver vi, når jeg går med begge hunde?",
    "Vi går tur med to hunde",
    "To hunde på samme tur",
    "Hvordan går jeg tur med mine to hunde?",
  ]) {
    const result = ask(q);
    assert.equal(result.exercise, "leash", q);
    assert.deepEqual(result.focus, { topic: "leash" });
    assert.equal(result.article, "walks");
    assert.match(result.text, /Liv/);
    assert.match(result.text, /anden hund/);
  }
});
test("Sikkerhed og dagbog bevarer forrang ved fælles gåtur", () => {
  assert.equal(ask("Liv halter når vi går med to hunde").kind, "health");
  assert.equal(
    ask("To hunde på samme tur. Liv kan ikke få luft.").kind,
    "health",
  );
  assert.equal(
    ask("To hunde på samme tur. Hvordan registrerer jeg det?").kind,
    "progress",
  );
  assert.equal(ask("Hun tisser når vi går med begge hunde").article, "toilet");
  assert.equal(ask("Liv piver når jeg går").article, "alone");
  assert.equal(ask("Vi leger sammen.").kind, "clarify");
  assert.equal(ask("Kan vi prøve det samme?").exercise, "name");
});
