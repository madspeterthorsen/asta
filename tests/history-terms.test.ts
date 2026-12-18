import test from "node:test";
import assert from "node:assert/strict";
import { historyMatcher } from "../src/features/astal/historyTerms";

test("Dansk dato og ISO kan kombineres med flere søgeord på samme tur", () => {
  for (const date of [
    "16/1",
    "16. jan.",
    "16. januar 2027",
    "16.01.2027",
    "2027-01-16",
  ]) {
    assert.ok(
      historyMatcher(date + ", går bir")("Birk · Ga\u030Arden", [
        "2027-01-15",
        "2027-01-16",
      ]),
      date,
    );
    assert.ok(!historyMatcher(date)("", ["2027-01-06"]), date);
  }
  assert.ok(!historyMatcher("16. jan. 2026")("", ["2027-01-16"]));
  assert.ok(!historyMatcher("1/1")("11/1", ["2027-01-11"]));
  assert.ok(!historyMatcher("dag 1")("dag 11", []));
});

test("Let er et selvstændigt ord og tid bevarer kolon", () => {
  assert.ok(historyMatcher("  ")("", []));
  assert.ok(!historyMatcher("let")("Toilettræning", []));
  assert.ok(historyMatcher("LET, 09:16")("Let! 09:16", []));
  assert.ok(!historyMatcher("09:16")("16 09", []));
});
