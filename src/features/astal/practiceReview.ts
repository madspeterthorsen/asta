import { variations } from "./coaching";
import {
  INFO,
  focusIds,
  ratings,
  shiftDay,
  type Completion,
  type Data,
} from "./model";
import type { LessonId } from "./knowledge";
export const shortDate = (date: string) => date.split("-").reverse().join(".");
function comparable(a: Completion, b: Completion) {
  return (
    !!a.place &&
    a.place === b.place &&
    a.id === b.id &&
    a.level === b.level &&
    a.variation === b.variation &&
    a.edition === b.edition &&
    (!!a.variation || a.level !== undefined)
  );
}
export function practiceReview(d: Data, id?: LessonId) {
  const lastDay = d.planDate;
  const rows = d.completed
    .filter((c) => c.date <= lastDay)
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) || (a.at ?? "").localeCompare(b.at ?? ""),
    );
  const latest = rows.filter((c) => c.id === id).at(-1);
  const from = shiftDay(lastDay, -29);
  const recent = rows.filter((c) => c.date >= from);
  const prior = rows.filter(
    (c) => c.date >= shiftDay(from, -30) && c.date < from,
  );
  const rated = recent.filter((c) => c.feedback);
  // Compare the newest rating with the most recent matching attempt on an earlier day.
  const candidates = [...rated].reverse();
  const latestByLesson = new Set<LessonId>();
  let pair: [Completion, Completion] | undefined;
  for (const end of candidates) {
    if (latestByLesson.has(end.id)) continue;
    latestByLesson.add(end.id);
    const start = [...rated]
      .reverse()
      .find((c) => c.date < end.date && c.feedback && comparable(c, end));
    if (start) {
      pair = [start, end];
      break;
    }
  }
  const active = new Set(recent.map((c) => c.date)).size;
  const tomorrow = shiftDay(lastDay, 1);
  const focus = focusIds(d.profile);
  const planned = d.scheduled?.[tomorrow];
  const lastById = new Map(rows.map((c) => [c.id, c]));
  const leastRecent = [...focus].sort(
    (a, b) =>
      rows.map((c) => c.id).lastIndexOf(a) -
      rows.map((c) => c.id).lastIndexOf(b),
  )[0];
  const suggested =
    planned ?? leastRecent ?? pair?.[1].id ?? rows.at(-1)?.id ?? d.order[0];
  return {
    latest,
    active,
    recent: recent.length,
    prior: prior.length,
    pair,
    from,
    tomorrow,
    planned,
    suggested,
    focus,
    lastSelected: (key: LessonId) => lastById.get(key),
  };
}
export function resultLine(c: Completion) {
  return [
    shortDate(c.date),
    c.place,
    c.feedback ? ratings[c.feedback] : "Ikke vurderet",
  ]
    .filter(Boolean)
    .join(" · ");
}
export function nextStep(c: Completion) {
  if (!c.feedback) return "Vurdér forsøget i Fremskridt, når du har tid.";
  const level = c.level ?? 0;
  if (c.edition || (c.variation && c.variation !== variations[c.id][level])) {
    return c.feedback === "hard"
      ? "Prøv den enkleste variant samme sted."
      : "Gentag samme variant, hvis I er klar.";
  }
  const action = c.feedback === "hard" ? Math.max(0, level - 1) : level;
  return (
    (c.feedback === "hard"
      ? "Gør det lettere. "
      : c.feedback === "easy"
        ? "Gentag det, der gik godt. "
        : "Prøv igen i samme tempo. ") +
    (variations[c.id][action] ?? variations[c.id][0])
  );
}
export function planTomorrow(
  d: Data,
  day: string,
  id: LessonId,
  expected?: LessonId,
) {
  if (
    shiftDay(d.planDate, 1) !== day ||
    d.scheduled?.[day] !== expected ||
    !Object.hasOwn(INFO, id)
  )
    return d;
  const scheduled = { ...d.scheduled };
  if (expected === id) delete scheduled[day];
  else scheduled[day] = id;
  return { ...d, scheduled };
}
