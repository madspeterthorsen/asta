import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ageDays,
  ageLabel,
  complete,
  coursePercent,
  dailyCount,
  localDate,
  parseDate,
  recommendations,
  stage,
} from "../src/domain/rules";
import { initialState, decodeState } from "../src/state/storage";
import { courses, content } from "../src/content";
const clock = () => new Date(2026, 8, 14, 12);
test("Asta fixture: 13 full weeks, puppy, household retained", () => {
  const s = initialState();
  s.dog = {
    ...s.dog,
    name: "Asta",
    birthDate: "2026-06-14",
    breed: "Maltipoo",
    sex: "female",
    household: ["cats", "no_garden"],
  };
  assert.equal(ageDays(s.dog, clock), 92);
  assert.equal(ageLabel(s.dog, clock), "13 uger");
  assert.equal(stage(s.dog, clock), "puppy");
  assert.equal(recommendations(s.dog, clock)[0], "puppy");
});
test("unknown future dog, young dog, adult, and growing estimate", () => {
  const d = initialState().dog;
  assert.equal(ageDays(d, clock), null);
  assert.equal(
    recommendations({ ...d, alreadyHome: false }, clock)[0],
    "new-home",
  );
  assert.equal(recommendations(d, clock)[0], "adult");
  assert.equal(
    recommendations(
      { ...d, estimatedMonths: 9, ageReferenceDate: "2026-09-14" },
      clock,
    )[0],
    "young",
  );
  assert.equal(
    recommendations(
      { ...d, estimatedMonths: 48, ageReferenceDate: "2026-09-14" },
      clock,
    )[0],
    "adult",
  );
  assert.equal(
    ageLabel(
      { ...d, estimatedMonths: 9, ageReferenceDate: "2025-09-14" },
      clock,
    ),
    "20 måneder",
  );
  assert.equal(parseDate("2026-02-30"), null);
  assert.equal(parseDate("nonsense"), null);
});
test("completion is idempotent per dog and local day, repeat tomorrow preserves course percent", () => {
  let s = initialState();
  s = complete(s, "name", clock);
  s = complete(s, "name", clock);
  assert.equal(dailyCount(s, clock), 1);
  assert.equal(s.progress.completed.length, 1);
  assert.equal(s.activity.length, 1);
  const before = coursePercent(courses[1], s.progress.completed);
  const tomorrow = () => new Date(2026, 8, 15, 0, 1);
  s = complete(s, "name", tomorrow);
  assert.equal(dailyCount(s, tomorrow), 1);
  assert.equal(s.activity.length, 2);
  assert.equal(coursePercent(courses[1], s.progress.completed), before);
});
test("local midnight uses local calendar, not ISO date", () => {
  const before = () => new Date(2026, 8, 14, 23, 59);
  const after = () => new Date(2026, 8, 15, 0, 1);
  let s = complete(initialState(), "name", before);
  s = complete(s, "name", after);
  assert.equal(s.activity[0].localDate, "2026-09-14");
  assert.equal(s.activity[1].localDate, "2026-09-15");
  assert.equal(localDate(after()), "2026-09-15");
});
test("hydration preserves onboarding, exercise position, preferences and completion", () => {
  let s = initialState();
  s.onboarding.step = 9;
  s.preferences.topics = ["Ro"];
  s.progress.current = { id: "name", step: 2 };
  s.progress.completed = ["prepare"];
  assert.deepEqual(decodeState(JSON.stringify(s)), s);
  assert.deepEqual(decodeState(null).progress.completed, []);
  assert.throws(() => decodeState("{bad"));
  assert.throws(() => decodeState('{"version":99}'));
  assert.throws(() => decodeState('{"version":1}'));
});
test("content integrity: stable IDs, full courses, actionable exercises", () => {
  assert.equal(new Set(content.map((c) => c.id)).size, content.length);
  assert.equal(courses.find(c => c.id === "arrival")!.chapters.length, 6);
  for (const course of courses)
    for (const chapter of course.chapters) {
      assert.ok(chapter.items.length);
      for (const id of chapter.items)
        assert.ok(content.some((i) => i.id === id));
    }
  assert.ok(
    content.filter((i) => i.kind === "exercise" && i.steps.length >= 3)
      .length >= 3,
  );
  assert.equal(
    coursePercent(
      courses[1],
      courses[1].chapters.flatMap((c) => c.items),
    ),
    100,
  );
});

test("reading another article preserves a paused exercise until that exercise finishes", () => {
  const s = initialState();
  s.progress.current = { id: "adult-mat", step: 2 };
  const afterReading = complete(s, "routine", clock);
  assert.deepEqual(afterReading.progress.current, { id: "adult-mat", step: 2 });
  assert.deepEqual(
    decodeState(JSON.stringify(afterReading)).progress.current,
    s.progress.current,
  );
  const afterExercise = complete(afterReading, "adult-mat", clock);
  assert.equal(afterExercise.progress.current, null);
});

test("library searches lesson text, ranks titles first and keeps topic filtering", async () => {
  const { searchContent } = await import("../src/content");
  assert.ok(searchContent("belønninger").length > 0);
  assert.equal(searchContent("  ET NEMT INDKALD  ")[0]?.id, "return");
  const matches = searchContent("ro", "Ro");
  assert.ok(matches.length > 0);
  assert.ok(matches.every((item) => item.tags.includes("Ro")));
  assert.equal(searchContent("xyzikkeetord").length, 0);
  assert.equal(searchContent("").length, content.length);
});

test("arrival recommendations respect the coming dog's life stage", () => {
  const dog = { ...initialState().dog, alreadyHome: false, ageReferenceDate: "2026-09-14" };
  assert.equal(recommendations({ ...dog, estimatedMonths: 3 }, clock)[0], "arrival");
  assert.deepEqual(recommendations({ ...dog, estimatedMonths: 9 }, clock).slice(0, 2), ["new-home", "young"]);
  assert.deepEqual(recommendations({ ...dog, estimatedMonths: 48 }, clock).slice(0, 2), ["new-home", "adult"]);
  const shared = complete(initialState(), "prepare", clock);
  const home = courses.find(c => c.id === "new-home")!;
  const puppy = courses.find(c => c.id === "arrival")!;
  assert.equal(coursePercent(home, shared.progress.completed), 17);
  assert.equal(coursePercent(puppy, shared.progress.completed), 17);
});
