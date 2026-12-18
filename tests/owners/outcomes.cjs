// Independent branches from the real daily fixture. They never overwrite its main path.
const assert = require("node:assert/strict");
const {
  pauseTraining,
  recordTraining,
  journal,
  readData,
  shiftDay,
  changeDay,
  suggestion,
} = require("../../src/features/astal/model.ts");
const {
  attemptComparison,
} = require("../../src/features/astal/attemptComparison.ts");
const { careSummary } = require("../../src/features/astal/careSummary.ts");
const {
  assignTask,
  readAssignments,
} = require("../../src/features/astal/familyTasks.ts");
const { searchHistory } = require("../../src/features/astal/historySearch.ts");
const { walkHistory } = require("../../src/features/astal/walkHistory.ts");
const {
  chooseHomeAdvice,
  changeAdvice,
  pinnedAdvice,
  findAdvice,
} = require("../../src/features/astal/homeAdvice.ts");
const { napWeek } = require("../../src/features/astal/napWeek.ts");
const { advise } = require("../../src/features/chat/advisor.ts");
const {
  practiceReview,
  planTomorrow,
} = require("../../src/features/astal/practiceReview.ts");
const reboot = (d) => readData(JSON.parse(JSON.stringify(d)));
module.exports = function branches(d, code, n) {
  const date = d.planDate,
    id = d.order[0] || "name",
    before = JSON.stringify(d),
    marker = "case" + code + "d" + n + "x";
  const review = practiceReview(d, id);
  assert.equal(
    review.recent,
    d.completed.filter((c) => c.date >= shiftDay(date, -29) && c.date <= date)
      .length,
  );
  if (review.pair) {
    const [a, b] = review.pair;
    assert.ok(a.date < b.date && a.date >= review.from);
    for (const k of ["place", "level", "id", "variation", "edition"])
      assert.equal(a[k], b[k]);
  }
  if (!review.planned) {
    const scheduled = reboot(planTomorrow(d, review.tomorrow, id));
    assert.equal(changeDay(scheduled, review.tomorrow).order[0], id);
  }
  const attempt = {
    date,
    id,
    at: date + "T09:00",
    level: 1,
    step: 0,
    note: marker,
    place: "Gård",
    variation: "Med nøgler",
  };
  const draft = reboot(pauseTraining(d, attempt, "draft"));
  assert.equal(draft.drafts[id].note, marker);
  assert.equal(searchHistory(draft, "kladde " + marker).length, 1);
  const [, month, day] = date.split("-");
  const memories = {
    ...draft,
    moments: [{ date, title: marker + " ved søen" }],
    events: [
      {
        kind: "note",
        key: marker,
        detail: marker + " ved søen",
        by: "Emil",
        at: date + "T11:05",
      },
    ],
  };
  const query = marker + ", søen " + Number(day) + "/" + Number(month);
  assert.equal(searchHistory(memories, query, "moment").length, 1);
  assert.equal(searchHistory(memories, query, "note", "Emil").length, 1);
  assert.equal(searchHistory(memories, query, "note", "Sara").length, 0);
  assert.equal(searchHistory(memories, marker, "training")[0].status, "Kladde");
  const later = changeDay(draft, shiftDay(date, 14));
  assert.equal(later.drafts[id].note, marker);
  assert.equal(later.postponed.length, 0);
  const stopped = reboot(pauseTraining(draft, attempt, "stop"));
  assert.equal(stopped.completed.length, d.completed.length);
  assert.equal(stopped.drafts[id], undefined);
  assert.equal(attemptComparison(stopped, id, "Gård", marker).stopped, 1);
  assert.equal(
    reboot(pauseTraining(draft, attempt, "discard")).drafts[id],
    undefined,
  );
  for (const [feedback, level] of [
    ["easy", 2],
    ["okay", 1],
    ["hard", 0],
  ]) {
    const done = reboot(recordTraining(draft, id, feedback, date, attempt));
    assert.equal(done.drafts[id], undefined);
    assert.equal(suggestion(done, id, "Gård").level, level);
    assert.deepEqual(suggestion(done, id, "Park"), suggestion(d, id, "Park"));
    assert.equal(
      searchHistory(done, marker, "easy").length,
      feedback === "easy" ? 1 : 0,
    );
    assert.equal(attemptComparison(done, id, "Gård", marker).count, 1);
  }
  // Persist the first draft across midnight and test a setback in the same context.
  const resumed = {
    ...attempt,
    firstDraftAt: attempt.at,
    date: later.planDate,
    at: later.planDate + "T09:10",
  };
  let timeline = later;
  for (const [i, rating] of ["hard", "easy", "hard"].entries()) {
    timeline = reboot(
      recordTraining(timeline, id, rating, later.planDate, {
        ...resumed,
        at: later.planDate + "T09:1" + i,
      }),
    );
  }
  const track = attemptComparison(
    timeline,
    id,
    "Gård",
    marker,
    attempt.variation,
  );
  assert.deepEqual(
    track.recent.map((r) => r.feedback),
    ["hard", "easy", "hard"],
  );
  assert.equal(track.lastEasy.at, later.planDate + "T09:11");
  assert.equal(track.last.firstDraftAt, attempt.at);
  assert.equal(track.draft, undefined);
  assert.equal(attemptComparison(timeline, id, "Park", marker).count, 0);
  const owners = readAssignments(
    JSON.stringify(assignTask({}, date, id, "Emil")),
  );
  const active = { ...draft, off: undefined, postponed: [] };
  assert.equal(
    careSummary(active, owners).tasks.find((t) => t.id === id)?.owner,
    "Emil",
  );
  assert.equal(careSummary({ ...active, off: date }, owners).tasks.length, 0);
  // Shift handover: change the agreement without rewriting who actually trained.
  const swapped = readAssignments(
    JSON.stringify(assignTask(owners, date, id, "Sara")),
  );
  const worked = { ...stopped, off: undefined, postponed: [] };
  const task = careSummary(worked, swapped, owners).tasks.find(
    (t) => t.id === id,
  );
  assert.equal(task.owner, "Sara");
  assert.equal(task.trainer, "Emil");
  assert.ok(task.stops >= 1);
  assert.equal(
    careSummary({ ...active, postponed: [id] }, swapped).postponed[0].id,
    id,
  );
  const overnight = changeDay(active, shiftDay(date, 1));
  assert.ok(careSummary(overnight, swapped).tasks.every((t) => !t.owner));
  assert.ok(
    careSummary(overnight, swapped).drafts.some((t) => t.at === attempt.at),
  );
  const first = {
      key: marker,
      at: date + "T15:00",
      kind: "toilet",
      route: marker,
      detail: "Tur",
    },
    second = { ...first, key: marker + "b" };
  const walks = reboot(journal(journal(d, first), second));
  assert.equal(walkHistory(walks.events, marker).walks.length, 2);
  const linked = reboot(
    journal(walks, {
      ...second,
      walkId: first.key,
      detail: "Tisset",
      route: undefined,
    }),
  );
  const linkedTrip = walkHistory(linked.events, marker);
  assert.equal(linkedTrip.walks.length, 1);
  assert.equal(linkedTrip.groups.get(first.key).length, 2);
  assert.equal(linked.diary.toilet, d.diary.toilet + 1);
  const overnightWalk = reboot(
    journal(linked, {
      ...second,
      walkId: first.key,
      detail: "Afføring",
      at: shiftDay(date, 1) + "T00:05",
      route: undefined,
    }),
  );
  assert.equal(walkHistory(overnightWalk.events, marker).counts.get(date), 1);
  assert.equal(journal(linked, second).diary.toilet, walks.diary.toilet);
  const corrected = journal(walks, {
    ...second,
    detail: "Uheld inde",
    route: undefined,
  });
  assert.equal(walkHistory(corrected.events, marker).walks.length, 1);
  assert.equal(journal(corrected, second).diary.toilet, walks.diary.toilet);
  assert.equal(journal(walks, second, true).diary.toilet, d.diary.toilet + 1);
  const sleep = {
    kind: "nap",
    at: shiftDay(date, -1) + "T23:10",
    detail: "",
    key: "a",
  };
  const accident = {
    kind: "toilet",
    at: date + "T00:15",
    detail: "Uheld inde",
    key: "b",
  };
  const events = [sleep, accident];
  assert.equal(napWeek(events, date).matches.length, 0);
  const fixed = [{ ...sleep, end: shiftDay(date, -1) + "T23:45" }, accident];
  assert.equal(napWeek(fixed, date).matches.length, 1);
  assert.match(
    advise({ ...d, events: fixed }, date, "Uheld efter lur de sidste syv dage?")
      .text,
    /1 af 1/,
  );
  const tips = chooseHomeAdvice(["Andet", marker], marker);
  assert.equal(reboot({ ...later, tips }).tips[0], marker);
  const selected = changeAdvice(
    changeAdvice({ ...d, tips }, marker, "pin"),
    marker,
    "helped",
  );
  const extra = changeAdvice(selected, "Nyt " + marker, "save");
  const back = reboot(changeDay(extra, shiftDay(date, 16)));
  assert.equal(pinnedAdvice(back), marker);
  assert.deepEqual(findAdvice(back, marker, true), [marker]);
  assert.equal(changeAdvice(back, "Nyt " + marker, "save"), back);
  assert.equal(pinnedAdvice(changeAdvice(back, marker, "remove")), null);
  assert.equal(JSON.stringify(d), before);
};
