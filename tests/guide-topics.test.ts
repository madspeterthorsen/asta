import { test } from "node:test";
import assert from "node:assert/strict";
import { fallback, type Entry } from "../src/features/kb/library";
import {
  categoryIcons,
  featuredGuides,
  guideTopics,
  guideIcon,
  matchesLibrary,
} from "../src/features/kb/guideTopics";

const rows: Entry[] = require("../admin/knowledge/articles.json").map(
  (r: Entry) => ({ ...r, state: "live", version: 1 }),
);
test("Udvalgte viser tre faste guides både med og uden forbindelse", () => {
  assert.deepEqual(
    featuredGuides(rows).map((x) => x.row?.slug),
    ["viden-ankomst", "viden-line", "viden-ro"],
  );
  assert.deepEqual(
    featuredGuides(fallback).map((x) => x.id),
    ["arrival", "walks", "rest"],
  );
  const partial = featuredGuides(rows.filter((x) => x.slug !== "viden-line"));
  assert.equal(partial.length, 3);
  assert.equal(partial[1].row, undefined);
  assert.equal(partial[1].id, "walks");
});
test("Alle vidensbankens guides har et ikon og kan åbnes via et emne", () => {
  for (const r of rows) {
    const labels = guideTopics(r);
    assert.ok(
      labels.some(
        (label) =>
          Object.hasOwn(categoryIcons, label) && matchesLibrary(r, "", label),
      ),
      r.slug,
    );
    assert.notEqual(guideIcon(r.slug), "book", r.slug);
    assert.ok(matchesLibrary(r, r.doc.title.toLowerCase(), "Alle"), r.slug);
  }
  for (const r of fallback.filter((r) => r.doc.kind === "guide"))
    assert.notEqual(guideIcon(r.slug), "book");
});
test("Emner og søgning kan finde guides uden for de tre udvalgte", () => {
  const bite = rows.find((x) => x.slug === "viden-bid")!;
  assert.ok(matchesLibrary(bite, "bukseben", "Alle"));
  assert.ok(matchesLibrary(bite, "", "Adfærd"));
  assert.equal(matchesLibrary(bite, "", "Mad"), false);
  assert.equal(
    matchesLibrary({ ...bite, state: "archived" }, "", "Alle"),
    false,
  );
  assert.equal(guideIcon("ny-artikel", "Mad"), "food");
});
