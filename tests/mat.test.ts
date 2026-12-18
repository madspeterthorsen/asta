import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { caption, duration, variants } from "../src/features/astal/matSteps";

test("De fem bud deler materiale med én samlet video og dansk intro", () => {
  assert.equal(new Set(variants).size, 5);
  const clip = readFileSync("assets/training/mat/demo.mp4");
  assert.ok(clip.includes("vide") && clip.includes("soun"));
  assert.ok(readFileSync("assets/training/mat/intro.mp3").length > 60000);
});
test("Teksten i lydløs tilstand viser først handlingen og derefter belønningen", () => {
  assert.match(caption(0), /selv gå/);
  assert.match(caption(duration - 0.1), /godbid/);
});
