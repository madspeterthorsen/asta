// Run from the Asta-projekt checkout with node --import tsx /path/to/run.cjs
const fs = require("fs"),
  assert = require("node:assert/strict"),
  load = (file) => require(process.cwd() + "/src/features/" + file + ".ts");
const {
  journal,
  pauseTraining,
  suggestion,
  blankProfile,
  initial,
  changeDay,
  shiftDay,
  startingPlan,
  nextOrder,
  profileIssue,
  readData,
  trainingStatus,
  recordTraining,
  INFO,
  puppyAge,
} = load("astal/model");
const { exerciseText, guides } = load("astal/knowledge");
const { overview, summary } = load("widgets/snapshot");
const { advise, greeting } = load("chat/advisor");
const branches = require("./outcomes.cjs");
const first = "2027-01-01",
  date = (n) => shiftDay(first, n - 1),
  ids = Object.keys(INFO),
  title = (id) => INFO[id].category;
const labels = {
  easy: "Let",
  okay: "Okay",
  hard: "Svært",
  stop: "Afbrudt",
  move: "Flyttet",
  skip: "Sprunget over",
  away: "Ikke åbnet",
};
const safecount = (x) => x?.length || 0;
const probes = [],
  cases = [],
  days = [],
  lessons = [],
  steps = [],
  findings = [],
  controls = [];
for (let i = 1; i <= 10; i++) {
  const code = String(i).padStart(2, "0"),
    f = __dirname + "/" + code + ".cjs";
  assert.ok(fs.existsSync(f));
  const a = require(f),
    {
      owner,
      dog,
      breed,
      gender,
      weeks,
      homeDay,
      topics,
      goal,
      household,
      family,
      experience,
      story,
      verdict,
    } = a;
  const p = {
    ...blankProfile(first),
    owner,
    name: dog,
    breed,
    gender,
    birth: shiftDay(first, -7 * weeks),
    home: homeDay <= 1,
    arrival: homeDay <= 1 ? date(homeDay) : "",
    expectedArrival: homeDay > 1 ? date(homeDay) : "",
    topics,
    dailyGoal: goal,
    household,
    family,
    experience,
    background: i === 8 ? "yes" : "unknown",
  };
  const profile = {
    code,
    owner,
    dog,
    breed,
    gender,
    weeks,
    homeDay,
    topics,
    goal,
    household,
    family,
    experience,
    story,
    verdict,
  };
  cases.push(profile);
  assert.equal(profileIssue(p, first), "");
  let d = initial(p, first),
    prev = "",
    attempts = {},
    seen = new Set(),
    last = {},
    daysOpen = 0;
  for (let n = 1; n <= 90; n++) {
    const x = a.day(n),
      dt = date(n),
      active = x.open;
    assert.ok(
      x.need &&
        x.surface &&
        typeof active === "boolean" &&
        Number.isInteger(x.budget),
      code + n,
    );
    // On closed days, compute a reference only and don't change the persisted data.
    let s = changeDay(d, dt),
      changes = [];
    if (
      active &&
      ((!s.profile.home && n >= homeDay) || x.newGoal || x.newTopics)
    ) {
      const pro = { ...s.profile };
      if (!pro.home && n >= homeDay) {
        pro.home = true;
        pro.arrival = date(homeDay);
        changes.push("Bekræftet hjemkomst");
      }
      if (x.newGoal) {
        pro.dailyGoal = x.newGoal;
        changes.push("Nyt mål");
      }
      if (x.newTopics) {
        pro.topics = x.newTopics;
        changes.push("Nyt fokus");
      }
      if (
        pro.dailyGoal !== s.profile.dailyGoal ||
        pro.home !== s.profile.home ||
        pro.topics.join("|") !== s.profile.topics.join("|")
      )
        s = { ...s, profile: pro, order: startingPlan(pro, dt), postponed: [] };
    }
    assert.equal(profileIssue(s.profile, dt), "");
    const base = { code, owner, dog, n, dt },
      plan = overview(s, dt).planned;
    const head = plan[0] || "",
      rep = !!(active && head && prev === head);
    const day = {
      ...base,
      open: active,
      age: puppyAge(s.profile, dt).weeks,
      home: s.profile.home,
      goal: s.profile.dailyGoal,
      topics: s.profile.topics.join(" · "),
      changes: changes.join(" · "),
      need: x.need,
      surface: x.surface,
      budget: active ? x.budget : 0,
      plan: plan.map(title).join(" · "),
      first: head ? title(head) : "",
      repeat: rep,
      food: 0,
      toilet: 0,
      rest: 0,
      flag: false,
      chat: "",
      response: "",
      start: summary(s, dt).label,
      attempt: 0,
      finish: 0,
      aborted: 0,
      move: 0,
      repeatEasy: 0,
      minutes: 0,
    };
    if (active) {
      daysOpen++;
      if (head) prev = head;
      if (x.surface === "Chat") {
        const res = advise(s, dt, x.need, greeting(s).focus);
        day.chat = res.kind;
        day.response = res.text;
      }
      for (const field of ["toilet", "food", "rest"]) {
        day[field] = x[field] || 0;
        // Deterministic fixtures only. A recorded outing never asserts that the dog peed.
        for (let j = 0; j < day[field]; j++) {
          const at = dt + "T" + String(6 + (j % 16)).padStart(2, "0");
          s = journal(s, {
            key: dt + field + j,
            kind: field === "rest" ? "nap" : field,
            detail: field === "toilet" ? "Tur" : "",
            at: at + ":00",
            end: field === "rest" ? at + ":30" : undefined,
          });
        }
      }
      day.flag = s.diary.rest;
    }
    // Independent counterfactual probes. They never alter the main scenario.
    for (const id of ids) {
      const status = trainingStatus(s, id);
      const probe = {
        ...base,
        id,
        title: title(id),
        home: s.profile.home,
        open: active,
        position: plan.indexOf(id) + 1,
        prev: labels[status.last?.feedback] || "",
        priorTries: status.attempts,
        gentle: status.gentle,
      };
      if (s.profile.home) {
        for (const fb of ["easy", "okay", "hard"]) {
          const test = recordTraining(s, id, fb, dt),
            next = changeDay(test, date(n + 1));
          probe[fb] = next.order.map(title).join(" · ");
          probe["simple" + fb] = trainingStatus(next, id).gentle;
        }
        probe.match =
          probe.easy === probe.okay && probe.simpleeasy === probe.simpleokay;
      }
      probes.push(probe);
    }
    function visit(id, k, extra) {
      assert.ok(INFO[id], code + n + " " + id);
      const status = trainingStatus(s, id),
        key = id + Number(status.gentle),
        attempted = !!(active && (extra || k < x.budget));
      let result = active ? (x.move ? "move" : "skip") : "away";
      if (attempted) {
        attempts[id] = (attempts[id] || 0) + 1;
        day.attempt++;
        result = a.result(n, id, attempts[id], status.gentle, extra);
      }
      assert.ok(labels[result], code + " " + n + result);
      const saved = ["hard", "easy", "okay"].includes(result),
        same = attempted && seen.has(key),
        afterEasy =
          attempted && status.last?.feedback === "easy" && last[id] === key;
      if (result === "move") {
        day.move++;
        s = { ...s, postponed: [...new Set([...s.postponed, id])] };
      }
      if (result === "stop") {
        day.aborted++;
        const prior = s.completed.length;
        s = pauseTraining(
          s,
          {
            id,
            step: 0,
            date: dt,
            place: "Hjemme",
            note: "",
            at: dt + "T12:00",
            level: 0,
          },
          "stop",
        );
        assert.equal(s.completed.length, prior);
      }
      const minutes = saved ? (status.gentle ? 1 : INFO[id].minutes) : 0;
      if (saved) {
        s = recordTraining(s, id, result, dt, {
          level: suggestion(s, id, "Hjemme").level,
          place: "Hjemme",
        });
        day.finish++;
        day.minutes += minutes;
        last[id] = key;
      }
      if (afterEasy) day.repeatEasy++;
      const row = {
        ...base,
        id,
        title: title(id),
        slot: extra ? "Udforsk" : String(k + 1),
        result: labels[result],
        attempted,
        saved,
        gentle: status.gentle,
        same,
        afterEasy: !!afterEasy,
        minutes,
        attemptNo: attempted ? attempts[id] : 0,
        prior: labels[status.last?.feedback] || "",
        format: id === "settle" ? "Video" : "Trin",
      };
      lessons.push(row);
      if (attempted) {
        seen.add(key);
        const flow =
          id === "settle"
            ? ["Udstyr", "Lydintro", "Video", "Nu er det din tur"]
            : exerciseText[id].steps
                .slice(0, status.gentle ? 1 : 4)
                .map((t) => t.title.replace(/Asta/g, dog));
        // For stops, exact stage is unknown. Don't make one up.
        if (saved)
          flow.forEach((stage, j) =>
            steps.push({
              ...base,
              title: title(id),
              attemptNo: row.attemptNo,
              stage: j + 1,
              content: stage,
              format: row.format,
            }),
          );
      }
    }
    plan.forEach((id, k) => visit(id, k, false));
    if (active && x.extra && s.profile.home) visit(x.extra, -1, true);
    const end = overview(s, dt);
    day.widget = summary(s, dt).progress;
    day.week = end.active;
    day.weekmin = end.minutes;
    day.next = s.profile.home
      ? nextOrder(s, date(n + 1))
          .map(title)
          .join(" · ")
      : "";
    if (active) d = readData(JSON.parse(JSON.stringify(s)));
    branches(s, code, n);
    days.push(day);
  }
  for (const issue of a.findings) {
    const day = days.find((x) => x.code === code && x.n === issue.day);
    assert.ok(day);
    findings.push({ code, owner, dog, ...issue, scene: day.need });
  }
  console.log(
    code,
    owner,
    dog,
    daysOpen,
    "åbningsdage, registreringer",
    safecount(d.events),
    "afbrudte",
    safecount(d.stopped),
  );
}
const topics = [
  "Renlighed",
  "Kontakt",
  "Alene hjemme",
  "Gåture",
  "Ro",
  "Socialisering",
  "Mad",
  "Hvalpebid",
  "Indkald",
];
for (const topic of topics)
  for (const goal of [1, 2, 3])
    for (const fb of ["easy", "okay", "hard"]) {
      let s = initial(
        {
          ...blankProfile(first),
          name: "Asta",
          birth: shiftDay(first, -56),
          arrival: first,
          dailyGoal: goal,
          topics: [topic],
        },
        first,
      );
      const z = [],
        mix = new Set(),
        blocks = [];
      for (let n = 1; n <= 90; n++) {
        s = changeDay(s, date(n));
        z.push(title(s.order[0]));
        blocks.push(s.order.map(title).join(" · "));
        for (const id of s.order) {
          mix.add(id);
          s = recordTraining(s, id, fb, date(n));
        }
      }
      const lead = z.filter((t) => t === z[0]).length;
      controls.push({
        topic,
        goal,
        feedback: labels[fb],
        start: z[0],
        lead,
        heads: new Set(z).size,
        unique: mix.size,
        plans: new Set(blocks).size,
        day1: blocks[0],
        day2: blocks[1],
        day30: blocks[29],
        day90: blocks[89],
        series: blocks,
      });
    }
assert.equal(days.length, 900);
assert.equal(probes.length, 900 * ids.length);
for (const topic of topics) {
  const c = controls.filter((row) => row.topic === topic && row.goal === 1);
  assert.equal(
    c[0].start,
    title(startingPlan({ ...blankProfile(first), topics: [topic] }, first)[0]),
  );
  assert.notEqual(c[0].day2, c[1].day2);
}
console.log(
  days.length,
  "ejerdage",
  probes.length,
  "øvelsesopslag",
  controls.length,
  "planforløb",
);

if (process.argv.includes("--summary")) {
  const byOwner = cases.map(({ code, owner, dog }) => {
    const series = days.filter((d) => d.code === code),
      visits = lessons.filter((l) => l.code === code);
    return {
      code,
      owner,
      dog,
      days: series.length,
      active: series.filter((d) => d.open).length,
      outcomes: Object.fromEntries(
        Object.values(labels).map((label) => [
          label,
          visits.filter((v) => v.result === label).length,
        ]),
      ),
      checkpoints: series
        .filter((d) => [1, 30, 60, 90].includes(d.n))
        .map(({ n, need, open, plan, attempt, finish, aborted, next }) => ({
          n,
          need,
          open,
          plan,
          attempt,
          finish,
          aborted,
          next,
        })),
    };
  });
  console.log(JSON.stringify(byOwner, null, 2));
}
