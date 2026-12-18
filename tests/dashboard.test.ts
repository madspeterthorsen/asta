import test from "node:test";
import assert from "node:assert/strict";
import {
  blankProfile,
  changeDay,
  dailyGoal,
  initial,
  nextOrder,
  readData,
  recordTraining,
  recentDays,
  shiftDay,
} from "../src/features/astal/model";
import { overview, timeline } from "../src/features/widgets/snapshot";

const day = "2026-12-31";
const dog = () => ({
  ...blankProfile(day),
  name: "Luna",
  topics: ["Ro"],
  breed: "Min blanding",
});
test("Dagsmålet bestemmer planens længde og flyttede øvelser følger med over nytår", () => {
  for (const dailyGoal of [1, 2, 3] as const) {
    const data = initial({ ...dog(), dailyGoal }, day);
    assert.equal(data.order.length, dailyGoal);
    assert.equal(data.order[0], "settle");
    data.postponed = [data.order[dailyGoal - 1]];
    assert.equal(overview(data, day).planned.length, dailyGoal - 1);
    const preview = nextOrder(data, "2027-01-01");
    assert.equal(preview[0], data.postponed[0]);
    const next = changeDay(data, shiftDay(day, 1));
    assert.deepEqual(next.order, preview);
    assert.equal(next.order.length, dailyGoal);
    assert.deepEqual(next.postponed, []);
  }
});
test("En træningsdag kan indeholde flere gentagelser uden dobbelt point i planen", () => {
  let d = initial(dog(), day);
  d = recordTraining(d, "settle", "hard", day);
  d = recordTraining(d, "settle", "easy", day);
  d.diary.food = 2;
  const s = overview(d, day);
  assert.equal(s.active, 1);
  assert.equal(s.count, 1);
  assert.equal(s.days[6].entries.length, 2);
  const next = changeDay(d, "2027-01-01");
  assert.equal(recentDays(next, next.planDate)[5].diary?.food, 2);
  assert.equal(overview(next, "2027-01-07").active, 0);
});
test("Personlige valg og minder gemmes, ældre profiler kan stadig åbnes", () => {
  const d = initial(dog(), day);
  delete d.profile.dailyGoal;
  d.profile.activity = "Rolig start";
  assert.equal(dailyGoal(readData(d).profile), 3);
  d.profile.widgets = ["week", "milestone"];
  d.moments = [{ title: "En lun aften", date: day }];
  assert.deepEqual(readData(JSON.parse(JSON.stringify(d))), d);
  d.profile.widgets = ["plan", "plan"];
  assert.throws(() => readData(d));
});
test("iOS får kun tal og øvelsesnavn, nye data fra lokal midnat", () => {
  const d = recordTraining(initial(dog(), day), "settle", "easy", day);
  d.moments = [{ title: "Private noter", date: day }];
  const rows = timeline(d, new Date(2026, 11, 31, 23, 58));
  assert.equal(rows.length, 8);
  assert.equal(rows[1].date.getTime(), new Date(2027, 0, 1).getTime());
  assert.equal(rows[0].props.progress, "1 af 3 klaret");
  assert.equal(rows[1].props.progress, "0 af 3 klaret");
  assert.equal(rows[6].props.week, "1 dag");
  assert.equal(rows[7].props.week, "0 dage");
  assert.doesNotMatch(JSON.stringify(rows), /Luna|Private noter|Min blanding/);
});
