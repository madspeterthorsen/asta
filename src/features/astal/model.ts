import { isWalkEvent, walkKey } from "./walkHistory";
import { parseDate, localDate } from "../../domain/rules";
import type { Household, AppState } from "../../domain/models";
import { INFO, type LessonId } from "./knowledge";
export { INFO } from "./knowledge";
export const KEY = "astal.prototype.v1";
export type Feedback = "easy" | "okay" | "hard";
export type Completion = {
  firstDraftAt?: string;
  id: LessonId;
  feedback: Feedback | null;
  date: string;
  minutes: number;
  key?: string;
  at?: string;
  place?: string;
  note?: string;
  level?: number;
  variation?: string;
  edition?: string;
};
export const homeWidgets = [
  "plan",
  "week",
  "milestone",
  "diary",
  "latest",
] as const;
export type HomeWidget = (typeof homeWidgets)[number];
export const dailyGoal = (p: Profile) => p.dailyGoal ?? 3;
export const goalLabel = (n: number) => n + (n === 1 ? " øvelse" : " øvelser");
export type Profile = {
  name: string;
  owner: string;
  breed: string;
  birth: string;
  estimatedMonths: number | null;
  ageReference: string;
  gender: string;
  weight: string;
  arrival: string;
  expectedArrival: string;
  home: boolean;
  activity: string; // Kept for older v2 profiles.
  dailyGoal?: 1 | 2 | 3;
  widgets?: HomeWidget[];
  experience: string;
  household: Household[];
  background: string;
  family: boolean;
  topics: string[];
};
export type Diary = {
  date: string;
  toilet: number;
  food: number;
  rest: boolean;
};
export type EventItem = {
  walkId?: string;
  route?: string;
  key: string;
  at: string;
  kind: "toilet" | "food" | "nap" | "note";
  detail: string;
  end?: string;
  by?: string;
};
export type Attempt = {
  firstDraftAt?: string;
  short?: boolean;
  id: LessonId;
  step: number;
  date: string;
  place: string;
  note: string;
  level: number;
  at: string;
  edition?: string;
  variation?: string;
};
export type Data = {
  libraryLog?: import("../kb/library").PracticeLog[];
  events?: EventItem[];
  baseline?: Diary[];
  drafts?: Partial<Record<LessonId, Attempt>>;
  stopped?: Attempt[];
  scheduled?: Record<string, LessonId>;
  off?: string;
  ready?: string[];
  subtitles?: boolean;
  silent?: boolean;
  tips?: string[];
  homeTip?: string | null;
  helpfulTips?: string[];

  version: 2;
  profile: Profile;
  completed: Completion[];
  order: LessonId[];
  postponed: LessonId[];
  planDate: string;
  diary: Diary;
  diaryHistory: Diary[];
  saved: string[];
  moments?: { title: string; date: string }[];
  previous?: Pick<AppState, "progress" | "activity" | "preferences">;
};
export const today = () => localDate(new Date());
export const blankProfile = (date = today()): Profile => ({
  name: "",
  owner: "",
  breed: "",
  birth: "",
  gender: "",
  weight: "",
  arrival: "",
  expectedArrival: "",
  home: true,
  estimatedMonths: null,
  ageReference: date,
  activity: "",
  dailyGoal: 3,
  experience: "",
  household: [],
  background: "unknown",
  family: false,
  topics: [],
});
// New puppies and the demo start with the two guided video lessons.
export const starterProfile = (date = today()): Profile => ({
  ...blankProfile(date),
  dailyGoal: 2,
});
const usesVideoPlan = (p: Profile) => !p.topics.length && dailyGoal(p) === 2;
export function focusIds(p: Profile) {
  const match: Partial<Record<string, LessonId>> = {
    Hvalpebid: "bitework",
    Mad: "meal",
    Renlighed: "toilet",
    Kontakt: "name",
    Indkald: "recall",
    "Alene hjemme": "alone",
    Gåture: "leash",
    Ro: "settle",
    Socialisering: "socialization",
  };
  return [
    ...new Set(
      p.topics.flatMap((t) =>
        Object.hasOwn(match, t) && match[t] ? [match[t]] : [],
      ),
    ),
  ];
}
export function startingPlan(p: Profile, date = today()): LessonId[] {
  if (usesVideoPlan(p)) return ["leash", "settle"];
  const days = puppyAge(p, date).daysHome;
  const base: LessonId[] =
    days === null || days < 7
      ? ["settle", "toilet", "name"]
      : ["toilet", "name", "alone"];
  const chosen = focusIds(p);
  return Array.from(new Set([...chosen, ...base])).slice(0, dailyGoal(p));
}
export const initial = (profile = blankProfile(), date = today()): Data => ({
  version: 2,
  profile,
  completed: [],
  order: startingPlan(profile, date),
  postponed: [],
  planDate: date,
  diary: { date, toilet: 0, food: 0, rest: false },
  diaryHistory: [],
  saved: [],
});
export function ageInMonths(birth: string, date: string) {
  const [birthYear, birthMonth, birthDay] = birth.split("-").map(Number);
  const [year, month, day] = date.split("-").map(Number);
  const birthday = Math.min(birthDay, new Date(year, month, 0).getDate());
  return Math.max(
    0,
    (year - birthYear) * 12 + month - birthMonth - Number(day < birthday),
  );
}
// Calendar dates are independent of time zone offsets and summer time.
const daysSince = (date: string, from: string) =>
  Math.floor((Date.parse(date) - Date.parse(from)) / 86400000);
export function puppyAge(p: Profile, date = today()) {
  const days = p.birth
    ? daysSince(date, p.birth)
    : p.estimatedMonths !== null
      ? Math.floor(p.estimatedMonths * 30.4375) +
        daysSince(date, p.ageReference)
      : null;
  const weeks = days === null ? null : Math.max(0, Math.floor(days / 7));
  const months = p.birth
    ? ageInMonths(p.birth, date)
    : days === null
      ? null
      : Math.max(0, Math.floor(days / 30.4375));
  const daysHome =
    p.home && p.arrival ? Math.max(0, daysSince(date, p.arrival)) : null;
  const label =
    weeks === null || months === null
      ? "Alder ukendt"
      : (p.birth ? "" : "Ca. ") +
        (months >= 3 ? months + " måneder" : weeks + " uger");
  return { weeks, months, label, daysHome };
}
export function profileIssue(p: Profile, date = today()) {
  if (!p.name.trim() || p.name.length > 100) return "Skriv hundens navn.";
  if (p.birth && (!parseDate(p.birth) || p.birth > date))
    return "Tjek fødselsdatoen. Den må senest være i dag.";
  if (
    p.estimatedMonths !== null &&
    (!Number.isFinite(p.estimatedMonths) ||
      p.estimatedMonths < 0 ||
      p.estimatedMonths > 360 ||
      !parseDate(p.ageReference))
  )
    return "Skriv en alder mellem 0 og 360 måneder.";
  if (
    p.arrival &&
    (!parseDate(p.arrival) || p.arrival > date || p.arrival < p.birth)
  )
    return "Hjemkomst skal ligge mellem fødslen og i dag.";
  if (
    p.expectedArrival &&
    (!parseDate(p.expectedArrival) || (!p.home && p.expectedArrival < p.birth))
  )
    return "Tjek den forventede hjemkomst og fødselsdatoen.";
  if (
    p.weight &&
    (!/^\d+([,.]\d+)?$/.test(p.weight) ||
      !(Number(p.weight.replace(",", ".")) > 0))
  )
    return "Skriv en positiv vægt i kg.";
  return "";
}
export function shiftDay(day: string, by: number) {
  const d = new Date(day + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + by);
  return d.toISOString().slice(0, 10);
}
export function nextOrder(data: Data, day: string) {
  // Keep the chosen focus and alternate one familiar exercise with a new one.
  const base = startingPlan(data.profile, day);
  if (usesVideoPlan(data.profile) && !data.scheduled?.[day] && !data.postponed.length) {
    return base;
  }
  const length = dailyGoal(data.profile);
  const pool: LessonId[] = [
    "settle",
    "name",
    "toilet",
    "alone",
    "handling",
    "recall",
    "socialization",
    "leash",
    "meal",
    "bitework",
  ];
  const rotation = Math.floor(Date.parse(day) / 86400000) % pool.length;
  const rotated = [...pool.slice(rotation), ...pool.slice(0, rotation)];
  const f = focusIds(data.profile);
  const position = f.indexOf(data.order[0]);
  const keep = f.length
    ? [...f.slice(position + 1), ...f.slice(0, position + 1)]
    : base.slice(0, length - 1);
  // After a successful focus day, rotate a supporting lesson into the next plan.
  const primary = keep[0];
  const last = primary
    ? [...data.completed].reverse().find((c) => c.id === primary)
    : undefined;
  if (
    f.length === 1 &&
    last?.feedback === "easy" &&
    data.order[0] === primary
  ) {
    const support: Record<LessonId, LessonId[]> = {
      settle: ["handling", "name"],
      meal: ["settle", "name"],
      bitework: ["settle", "handling"],
      alone: ["settle", "handling"],
      toilet: ["name", "leash"],
      name: ["recall", "handling"],
      recall: ["name", "leash"],
      handling: ["settle", "name"],
      leash: ["name", "recall"],
      socialization: ["leash", "name"],
    };
    const turns = data.completed.filter(
      (c) => c.id === primary && c.feedback === "easy",
    ).length;
    keep.unshift(support[primary][(turns - 1) % 2]);
  }
  const retry = new Set<LessonId>();
  for (const entry of data.completed) {
    if (entry.date !== data.planDate) continue;
    if (entry.feedback === "hard") retry.add(entry.id);
    else retry.delete(entry.id);
  }
  return [
    ...new Set([
      ...(data.scheduled?.[day] ? [data.scheduled[day]] : []),
      ...data.postponed,
      ...retry,
      ...keep,
      ...rotated,
      ...base,
    ]),
  ].slice(0, length);
}
export function recentDays(d: Data, day: string) {
  const log = [...d.diaryHistory, d.diary];
  return Array.from({ length: 7 }, (_, i) => {
    const date = shiftDay(day, i - 6),
      entries = d.completed.filter((c) => c.date === date);
    return {
      date,
      entries,
      diary: log.find((l) => l.date === date),
      minutes: entries.reduce((n, x) => n + x.minutes, 0),
    };
  });
}
export function changeDay(d: Data, date = today()): Data {
  if (d.planDate === date && d.diary.date === date) return d;
  const log = d.diary;
  const past =
    log.date !== date && (log.rest || log.food || log.toilet)
      ? [...d.diaryHistory.filter((r) => r.date !== log.date), log]
      : d.diaryHistory;
  return {
    ...d,
    planDate: date,
    order: d.planDate < date ? nextOrder(d, date) : d.order,
    postponed: d.planDate === date ? d.postponed : [],
    diary:
      log.date === date
        ? log
        : (past.find((x) => x.date === date) ?? {
            date,
            toilet: 0,
            food: 0,
            rest: false,
          }),
    diaryHistory: past.filter((x) => x.date !== date),
  };
}
export function trainingStatus(data: Data, id: LessonId) {
  const records = data.completed.filter((c) => c.id === id);
  const last = records[records.length - 1] ?? null;
  return {
    attempts: records.length,
    last,
    gentle: last?.feedback === "hard",
    today: records.some((r) => r.date === data.planDate),
    postponed: data.postponed.includes(id),
  };
}
export function recordTraining(
  data: Data,
  id: LessonId,
  feedback: Feedback,
  date = today(),
  details?: Partial<Attempt>,
): Data {
  const day = changeDay(data, date);
  const minutes =
    (details?.short ?? trainingStatus(day, id).gentle) ? 1 : INFO[id].minutes;
  return {
    ...day,
    drafts: { ...day.drafts, [id]: undefined },
    completed: [...day.completed, { ...details, id, date, feedback, minutes }],
  };
}
export function personalize(text: string, p: Pick<Profile, "name" | "gender">) {
  const name = p.name.trim() || "din hund";
  const own = /[sxz]$/i.test(name) ? name + "’" : name + "s";
  const male = /^(han|hanhund)$/i.test(p.gender),
    female = /^(hun|tæve)$/i.test(p.gender);
  return text.replace(/\b(Astas|Asta|[Hh]endes|[Hh]ende|[Hh]un)\b/g, (word) => {
    if (word === "Asta") return name;
    if (word === "Astas") return own;
    if (female) return word;
    const lower = word.toLowerCase();
    if (!male) return lower === "hendes" ? own : name;
    const translated =
      lower === "hun" ? "han" : lower === "hende" ? "ham" : "hans";
    return word.startsWith("H")
      ? translated[0].toUpperCase() + translated.slice(1)
      : translated;
  });
}
const nonnegative = (n: unknown) =>
  typeof n === "number" && Number.isSafeInteger(n) && n >= 0;
const texts = (x: unknown): x is string[] =>
  Array.isArray(x) && x.every((s) => typeof s === "string");
const knownLesson = (id: unknown) =>
  typeof id === "string" && Object.hasOwn(INFO, id);
const validDay = (v: unknown) => typeof v === "string" && !!parseDate(v);
const validLog = (r: Diary) =>
  r &&
  validDay(r.date) &&
  nonnegative(r.food) &&
  nonnegative(r.toilet) &&
  typeof r.rest === "boolean";
// Cloud snapshots and local snapshots go through the same checks before entering the UI.
export function readData(value: unknown): Data {
  const d = value as Data;
  const p = d?.profile;
  if (
    !p ||
    (d.silent !== undefined && typeof d.silent !== "boolean") ||
    (d.subtitles !== undefined && typeof d.subtitles !== "boolean") ||
    (d.off !== undefined && !validDay(d.off)) ||
    (d.events !== undefined &&
      (!Array.isArray(d.events) || !d.events.every(validEvent))) ||
    (d.baseline !== undefined &&
      (!Array.isArray(d.baseline) || !d.baseline.every(validLog))) ||
    (d.scheduled !== undefined &&
      (!d.scheduled ||
        Array.isArray(d.scheduled) ||
        typeof d.scheduled !== "object" ||
        !Object.entries(d.scheduled).every(
          ([day, id]) => validDay(day) && knownLesson(id),
        ))) ||
    (d.ready !== undefined && !texts(d.ready)) ||
    (d.tips !== undefined && !texts(d.tips)) ||
    (d.homeTip != null && typeof d.homeTip !== "string") ||
    (d.helpfulTips !== undefined && !texts(d.helpfulTips)) ||
    (d.stopped !== undefined &&
      (!Array.isArray(d.stopped) || !d.stopped.every(validAttempt))) ||
    (d.drafts !== undefined &&
      (!d.drafts ||
        Array.isArray(d.drafts) ||
        typeof d.drafts !== "object" ||
        !Object.entries(d.drafts).every(
          ([id, a]) =>
            knownLesson(id) &&
            (a === undefined || (a.id === id && validAttempt(a))),
        ))) ||
    d.version !== 2 ||
    !texts([
      p.name,
      p.owner,
      p.breed,
      p.birth,
      p.gender,
      p.weight,
      p.arrival,
      p.activity,
      p.background,
      p.experience,
      p.expectedArrival,
      p.ageReference,
    ]) ||
    !p.name.trim() ||
    (p.dailyGoal !== undefined && ![1, 2, 3].includes(p.dailyGoal)) ||
    (p.widgets !== undefined &&
      (!Array.isArray(p.widgets) ||
        !p.widgets.every((w) => homeWidgets.includes(w)) ||
        new Set(p.widgets).size !== p.widgets.length)) ||
    (d.moments !== undefined &&
      (!Array.isArray(d.moments) ||
        !d.moments.every(
          (m) =>
            m &&
            typeof m.title === "string" &&
            m.title.trim() &&
            m.title.length <= 100 &&
            validDay(m.date),
        ))) ||
    !texts(p.topics) ||
    !texts(p.household) ||
    !p.household.every((h) =>
      ["cats", "dogs", "children", "no_garden"].includes(h),
    ) ||
    typeof p.family !== "boolean" ||
    typeof p.home !== "boolean" ||
    !validDay(p.ageReference) ||
    (p.estimatedMonths !== null &&
      (!Number.isFinite(p.estimatedMonths) ||
        p.estimatedMonths < 0 ||
        p.estimatedMonths > 360)) ||
    ![p.birth, p.arrival, p.expectedArrival].every(
      (v) => v === "" || validDay(v),
    ) ||
    !validDay(d.planDate) ||
    !validLog(d.diary) ||
    !Array.isArray(d.diaryHistory) ||
    !d.diaryHistory.every(validLog) ||
    !texts(d.saved) ||
    !texts(d.order) ||
    !d.order.every(knownLesson) ||
    !texts(d.postponed) ||
    !d.postponed.every(knownLesson) ||
    (d.libraryLog !== undefined &&
      (!Array.isArray(d.libraryLog) ||
        !d.libraryLog.every(
          (x) =>
            x &&
            typeof x.slug === "string" &&
            typeof x.title === "string" &&
            validDay(x.date) &&
            Number.isInteger(x.version) &&
            ["easy", "okay", "hard"].includes(x.feedback),
        ))) ||
    !Array.isArray(d.completed) ||
    !d.completed.every(
      (r) =>
        r &&
        knownLesson(r.id) &&
        texts([
          r.place ?? "",
          r.note ?? "",
          r.variation ?? "",
          r.edition ?? "",
        ]) &&
        (r.level === undefined || [0, 1, 2].includes(r.level)) &&
        ["easy", "okay", "hard", null].includes(r.feedback) &&
        (r.firstDraftAt === undefined || validTime(r.firstDraftAt)) &&
        validDay(r.date) &&
        nonnegative(r.minutes),
    )
  )
    throw Error(
      "Den gemte hundeprofil kan ikke læses. Oplysningerne er bevaret.",
    );
  return d;
}
export function fromPrototype(raw: string, date = today()): Data {
  const previous = JSON.parse(raw);
  if (!previous?.profile || previous.version !== undefined)
    throw Error("Ukendt lokal version");
  return readData({
    ...initial(blankProfile(date), date),
    ...previous,
    version: 2,
    profile: { ...blankProfile(date), ...previous.profile },
    planDate: previous.planDate || date,
  });
}
export function fromEarlierApp(s: AppState, date = today()): Data {
  const dog = s.dog;
  const d = initial(
    {
      ...blankProfile(date),
      name: dog.name.trim(),
      birth: dog.birthDate,
      estimatedMonths: dog.estimatedMonths,
      ageReference: dog.ageReferenceDate || date,
      gender: dog.sex === "male" ? "Han" : dog.sex === "female" ? "Hun" : "",
      breed: dog.breed,
      home: dog.alreadyHome,
      arrival: dog.alreadyHome ? dog.arrivalDate : "",
      expectedArrival: dog.expectedArrivalDate,
      background: dog.background,
      household: dog.household,
      family: s.onboarding.family,
      topics: s.preferences.topics,
    },
    date,
  );
  d.previous = {
    progress: s.progress,
    activity: s.activity,
    preferences: s.preferences,
  };
  const map: Partial<Record<string, LessonId>> = {
    name: "name",
    settle: "settle",
    handling: "handling",
    return: "recall",
    explore: "socialization",
  };
  // Preserve earlier articles, partial lessons and unmapped exercises separately. Never invent a date or difficulty.
  const events = s.activity.filter(
    (e) => e.dogId === dog.id && Object.hasOwn(map, e.contentId),
  );
  for (const [index, e] of events.entries()) {
    const id = map[e.contentId];
    if (!id) continue;
    const rating = events
      .slice(index + 1)
      .some((l) => l.contentId === e.contentId)
      ? null
      : s.progress.ratings[e.contentId];
    const feedback =
      rating === "Let"
        ? "easy"
        : rating === "Passende"
          ? "okay"
          : rating === "Svært"
            ? "hard"
            : null;
    d.completed.push({ id, date: e.localDate, feedback, minutes: 3 });
  }
  return readData(d);
}

export function validTime(v: string) {
  return (
    typeof v === "string" &&
    /^\d{4}-\d\d-\d\dT([01]\d|2[0-3]):[0-5]\d$/.test(v) &&
    validDay(v.slice(0, 10))
  );
}
function validAttempt(a: Attempt) {
  return (
    !!a &&
    knownLesson(a.id) &&
    validDay(a.date) &&
    nonnegative(a.step) &&
    nonnegative(a.level) &&
    a.level <= 2 &&
    texts([a.place, a.note, a.edition ?? "", a.variation ?? ""]) &&
    (a.firstDraftAt === undefined || validTime(a.firstDraftAt)) &&
    validTime(a.at)
  );
}
export function validEvent(e: EventItem) {
  return (
    !!e &&
    texts([e.key, e.detail, e.by ?? ""]) &&
    (e.walkId === undefined ||
      (e.kind === "toilet" &&
        typeof e.walkId === "string" &&
        !!e.walkId.trim())) &&
    (e.route === undefined ||
      (e.kind === "toilet" &&
        typeof e.route === "string" &&
        e.route.length <= 80)) &&
    validTime(e.at) &&
    ["toilet", "nap", "food", "note"].includes(e.kind) &&
    (e.end === undefined ||
      (e.kind === "nap" && validTime(e.end) && e.end >= e.at))
  );
}
export function nowStamp() {
  const now = new Date();
  return localDate(now) + "T" + now.toTimeString().slice(0, 5);
}
export function newest(events: EventItem[] = []) {
  return [...events].reverse().sort((a, b) => b.at.localeCompare(a.at));
}
export function journal(d: Data, item: EventItem, remove = false): Data {
  if (!validEvent(item)) return d;
  const events = [...(d.events ?? [])];
  const index = events.findIndex((e) => e.key === item.key);
  if (index === -1) {
    if (!remove) events.push(item);
  } else if (remove) events.splice(index, 1);
  else events[index] = item;
  const baseline = d.baseline ?? [...d.diaryHistory, d.diary];
  const rows = new Map(baseline.map((row) => [row.date, { ...row }]));
  const firstDates = new Map<string, string>();
  for (const e of events) {
    const date = e.at.slice(0, 10),
      row = rows.get(date) ?? { date, toilet: 0, food: 0, rest: false };
    if (isWalkEvent(e)) {
      const key = walkKey(e);
      const old = firstDates.get(key);
      if (!old || date < old) firstDates.set(key, date);
    }
    if (e.kind === "food") row.food++;
    if (e.kind === "nap") row.rest = true;
    rows.set(date, row);
  }
  for (const start of firstDates.values()) rows.get(start)!.toilet++;
  const date = d.diary.date;
  return {
    ...d,
    baseline,
    events,
    diary: rows.get(date) ?? { date, toilet: 0, food: 0, rest: false },
    diaryHistory: [...rows.values()].filter((r) => r.date !== date),
  };
}
export function suggestion(
  d: Data,
  id: LessonId,
  place: string,
  variation?: string,
) {
  const last = [...d.completed]
    .reverse()
    .find(
      (c) =>
        c.id === id &&
        (c.place || "Hjemme") === place &&
        (variation === undefined || c.variation === variation),
    );
  const level = last?.level ?? 0;
  return {
    last,
    level: Math.max(
      0,
      Math.min(
        2,
        level +
          (last?.feedback === "easy" ? 1 : last?.feedback === "hard" ? -1 : 0),
      ),
    ),
    gentle: last?.feedback === "hard" && level === 0,
  };
}
export function pauseTraining(
  d: Data,
  a: Attempt,
  mode: "draft" | "stop" | "discard",
): Data {
  return {
    ...d,
    drafts: { ...d.drafts, [a.id]: mode === "draft" ? a : undefined },
    stopped: mode === "stop" ? [...(d.stopped ?? []), a] : d.stopped,
  };
}
export const ratings = { easy: "Let", okay: "Okay", hard: "Svært" };
export const situations: Record<LessonId, string> = {
  bitework: "ærme bukseben nap napper bider hænder bideri leg",
  meal: "mad spiser foder madskål fodring",
  toilet: "uheld tisser tisset renlighed tis inde",
  settle: "sover lur ro tæppe falde ned",
  alone: "alene hjemme piver går væk",
  handling: "poter pels børste",
  name: "kontakt navn",
  recall: "kom kalde",
  leash: "trækker snor tur line",
  socialization: "bange lyd by socialisering",
};
export function matches(id: LessonId, q: string) {
  return (
    INFO[id].category +
    " " +
    INFO[id].title +
    " " +
    INFO[id].area +
    " " +
    situations[id]
  )
    .toLowerCase()
    .includes(q);
}

export function recentStamp(minutes: number, now = new Date()) {
  const d = new Date(now.getTime() - minutes * 60000);
  return localDate(d) + "T" + d.toTimeString().slice(0, 5);
}

export function napConflict(item: EventItem, events: EventItem[]) {
  if (item.kind !== "nap") return false;
  return events.some(
    (e) =>
      e.kind === "nap" &&
      e.key !== item.key &&
      ((!e.end && !item.end) ||
        ((!e.end || item.at < e.end) && (!item.end || e.at < item.end))),
  );
}
