import test from "node:test";
import assert from "node:assert/strict";
import {
  blankProfile,
  changeDay,
  focusIds,
  initial,
  journal,
  matches,
  nextOrder,
  pauseTraining,
  readData,
  recordTraining,
  shiftDay,
  suggestion,
  validEvent,
  type Attempt,
  type EventItem,
} from "../src/features/astal/model";
import { PuppyStore } from "../src/features/account/store";
import { catalog } from "../src/features/astal/coaching";
import { overview } from "../src/features/widgets/snapshot";
import { advise } from "../src/features/chat/advisor";
import { localProfile } from "../src/features/chat/transport";
const day = "2026-12-16",
  tom = shiftDay(day, 1);
const dog = () =>
  initial(
    {
      ...blankProfile(day),
      name: "Luna",
      dailyGoal: 1,
      topics: ["Mad", "Hvalpebid"],
    },
    day,
  );
const a: Attempt = {
  id: "meal",
  date: day,
  step: 2,
  place: "Have",
  level: 0,
  note: "Min egen note",
  at: day + "T09:00",
};
test("Dagens fokus roterer og et planlagt besøg overlever genstart", () => {
  const d = dog();
  assert.deepEqual(focusIds(d.profile), ["meal", "bitework"]);
  assert.deepEqual(d.order, ["meal"]);
  assert.deepEqual(nextOrder(d, tom), ["bitework"]);
  assert.deepEqual(
    changeDay(readData({ ...d, scheduled: { [tom]: "alone" } }), tom).order,
    ["alone"],
  );
  assert.equal(overview({ ...d, off: day }, day).planned.length, 0);
  assert.equal(
    overview(changeDay({ ...d, off: day }, tom), tom).planned.length,
    1,
  );
});
test("Tre tilbagemeldinger har hver sin konsekvens, afhængigt af sted", () => {
  const d = recordTraining(dog(), "meal", "easy", day, a);
  const e = recordTraining(d, "meal", "hard", day, { ...a, place: "By" });
  const f = recordTraining(e, "meal", "okay", day, { ...a, place: "Hjemme" });
  assert.equal(suggestion(f, "meal", "Have").level, 1);
  assert.ok(suggestion(f, "meal", "By").gentle);
  assert.equal(suggestion(f, "meal", "Hjemme").level, 0);
  assert.equal(suggestion(f, "meal", "Hjemme").gentle, false);
  assert.doesNotMatch(JSON.stringify(localProfile(f)), /Min egen note/);
});
test("Kladde overlever lukning og afbrudt træning giver hverken minutter eller point", async () => {
  let raw: string | null = null;
  const device = {
    getItem: async () => raw,
    setItem: async (k: string, s: string) => {
      raw = s;
    },
  };
  const first = new PuppyStore(device, null);
  await first.open();
  await first.create(dog());
  await first.update((d) => pauseTraining(d, a, "draft"));
  first.close();
  const second = new PuppyStore(device, null);
  await second.open();
  const d = second.snapshot().current!.data;
  assert.equal(d.drafts?.meal?.step, 2);
  const stop = pauseTraining(d, a, "stop");
  assert.equal(stop.stopped?.length, 1);
  assert.equal(overview(stop, day).minutes, 0);
  assert.equal(overview(stop, day).count, 0);
  const done = recordTraining(d, "meal", "easy", day, a);
  assert.equal(done.drafts?.meal, undefined);
  assert.equal(done.completed.length, 1);
});
test("To lure, midnat, ret tidspunkt og fortryd uden tab af gamle dagstal", () => {
  const original = dog();
  original.diary.food = 1;
  original.diary.rest = true;
  const first: EventItem = {
    key: "first",
    at: day + "T10:00",
    kind: "nap",
    end: day + "T10:40",
    detail: "",
  };
  const second: EventItem = {
    ...first,
    key: "overnight",
    at: day + "T23:53",
    end: tom + "T00:15",
  };
  let d = changeDay(journal(journal(original, first), second), tom);
  assert.equal(readData(JSON.parse(JSON.stringify(d))).events?.length, 2);
  assert.ok(!validEvent({ ...first, end: day + "T09:59" }));
  assert.ok(!validEvent({ ...first, at: day + "T24:00" }));
  const meal: EventItem = {
    key: "food",
    at: tom + "T07:15",
    kind: "food",
    detail: "",
  };
  d = journal(d, meal);
  assert.equal(d.diary.food, 1);
  d = journal(d, { ...meal, at: day + "T18:12" });
  assert.equal(d.diary.food, 0);
  assert.equal(d.diaryHistory[0].food, 2);
  d = journal(d, meal, true);
  assert.equal(d.diaryHistory[0].food, 1);
});
test("Chatten kræver bekræftet udfald og viser kilde og tid", () => {
  const ask = "Hvornår tissede Luna sidst?";
  const walk: EventItem = {
    kind: "toilet",
    key: "walk",
    detail: "Tur",
    at: day + "T14:37",
  };
  const d = journal(dog(), walk);
  assert.match(advise(d, day, ask).text, /ingen/);
  const saved = journal(d, { ...walk, detail: "Tisset" });
  assert.match(advise(saved, day, ask).text, /Dagbog.*\n.*14:37/);
  assert.equal(
    advise(saved, day, "Luna kan ikke tisse, hvornår tissede hun sidst?").kind,
    "health",
  );
  assert.match(advise(dog(), day, ask).text, /ingen/);
});
test("Hverdagsord og kun gyldige katalogversioner", () => {
  assert.ok(matches("bitework", "ærme"));
  assert.ok(matches("bitework", "nap"));
  assert.ok(matches("toilet", "uheld"));
  const row = {
    lesson: "meal",
    slug: "dagens-mad",
    version: 1,
    title: "Test",
    body: "Kort tekst.",
  };
  assert.deepEqual(catalog([row]), [row]);
  assert.throws(() => catalog([row, row]));
  assert.throws(() => catalog([{ ...row, lesson: "ukendt" }]));
});
test("Ved ét fokus giver Let et nyt forslag og Okay en gentagelse", () => {
  const d = initial({ ...dog().profile, topics: ["Ro"] }, day);
  assert.equal(
    nextOrder(recordTraining(d, "settle", "okay", day), tom)[0],
    "settle",
  );
  assert.notEqual(
    nextOrder(recordTraining(d, "settle", "easy", day), tom)[0],
    "settle",
  );
  assert.equal(
    nextOrder(recordTraining(d, "settle", "hard", day), tom)[0],
    "settle",
  );
});

test("Kladder og afbrudte forsøg vises hver for sig på den rigtige dato", () => {
  const d = pauseTraining(dog(), a, "stop");
  const mixed = pauseTraining(
    d,
    { ...a, date: tom, at: tom + "T08:30", note: "Genoptag her" },
    "draft",
  );
  const yesterday = advise(
    mixed,
    tom,
    "Jeg vil spørge om det ufærdige forsøg fra i går.",
  );
  assert.equal(yesterday.kind, "progress");
  assert.match(
    advise(
      mixed,
      tom,
      "Kan jeg få hjælp til præcis det trin hvor jeg tabte hende i går?",
    ).text,
    /Trin 3/,
  );
  assert.match(yesterday.text, /Afbrudt.*16\/12\/2026.*Have.*Min egen note/);
  assert.doesNotMatch(yesterday.text, /Genoptag her|Fortsæt ·/);
  assert.match(
    advise(mixed, tom, "Hvor er min kladde i dag?").text,
    /Genoptag her\n.*Fortsæt ·/,
  );
  assert.match(advise(d, tom, "Hvor er min kladde?").text, /ingen kladder/);
  assert.equal(advise(d, tom, "Afbrudt forsøg, hun kaster op").kind, "health");
});

test("Stedets niveau overlever genstart uden at påvirke andre steder", () => {
  const d = readData(
    JSON.parse(
      JSON.stringify(
        recordTraining(dog(), "name", "easy", day, { place: "Park", level: 0 }),
      ),
    ),
  );
  assert.ok(d);
  assert.equal(suggestion(d, "name", "Park").level, 1);
  for (const place of ["Gård", "Sti", "Opgang", "Hjemme"])
    assert.equal(suggestion(d, "name", place).level, 0);
});
