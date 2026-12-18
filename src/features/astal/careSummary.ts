import { INFO, newest, type Data } from "./model";
import { isWalkEvent, walkKey } from "./walkHistory";
import type { LessonId } from "./knowledge";
import type { Assignments } from "./familyTasks";

export function taskStatus(d: Data, id: LessonId) {
  const done = d.completed.some((c) => c.id === id && c.date === d.planDate);
  const stopped = d.stopped?.some((a) => a.id === id && a.date === d.planDate);
  if (d.postponed.includes(id)) return "Udskudt";
  if (done) return "Gennemført";
  if (d.drafts?.[id]) return "Kladde";
  return stopped ? "Afbrudt" : "Planlagt";
}

export const handoverKey = (key: string, date: string) =>
  "asta.pasning.1." + key + "." + date;
export function careSummary(
  d: Data,
  assignments: Assignments,
  trainers: Assignments = {},
) {
  const events = newest(d.events);
  const outside = events.filter(isWalkEvent);
  // “Senest ude” refers to the latest observation, not the start of the walk.
  const trip = outside[0];
  const sameWalk = trip
    ? outside.filter((e) => walkKey(e) === walkKey(trip))
    : [];
  const isPee = (e: typeof trip) =>
    e.detail === "Tisset" || e.detail === "Begge dele";
  const pee = outside.find(isPee);
  const tripPee = sameWalk.find(isPee);
  const stool = sameWalk.find(
    (e) => e.detail === "Afføring" || e.detail === "Begge dele",
  );
  const nap = events.find((e) => e.kind === "nap");
  const care = (["toilet", "food", "nap"] as const).map((kind) => {
    const e = kind === "toilet" ? trip : events.find((e) => e.kind === kind);
    const title = {
      food: "Seneste måltid",
      toilet: "Senest ude",
      nap: "Seneste lur",
    }[kind];
    return {
      title,
      at: e?.at,
      by: e?.by,
      end: e?.end,
      missing: kind === "nap" && !!e && !e.end,
    };
  });
  const lastCare = care
    .flatMap((c) => (c.at ? [c.end || c.at] : []))
    .sort()
    .at(-1);
  const result = !trip
    ? undefined
    : tripPee && stool
      ? "Tisset og afføring"
      : tripPee
        ? "Tisset"
        : stool
          ? "Afføring · tis ikke registreret på denne tur"
          : "Tur · tis ikke registreret på denne tur";
  // Handover already renders the exact last pee time separately if it differs.
  const earlierStool =
    stool && stool.at !== trip.at
      ? " · Afføring " +
        (stool.at.slice(0, 10) === trip.at.slice(0, 10)
          ? ""
          : stool.at.slice(0, 10).split("-").reverse().join(".") + " ") +
        "kl. " +
        stool.at.slice(11, 16)
      : "";
  const afterNap = !nap
    ? undefined
    : !nap.end
      ? "Sluttid mangler. Vi kan ikke se, om turen var efter luren."
      : !trip || trip.at < nap.end
        ? "Ingen tur registreret siden opvågning."
        : trip.at === nap.end
          ? "Tur og opvågning er registreret samme minut."
          : "Tur registreret efter opvågning.";
  const rest = d.off === d.planDate;
  const rows = d.order.map((id) => {
    const key = d.planDate + ":" + id;
    const done = d.completed.filter(
      (c) => c.id === id && c.date === d.planDate,
    );
    const stops = (d.stopped ?? []).filter(
      (a) => a.id === id && a.date === d.planDate,
    );
    return {
      id,
      title: INFO[id].category,
      owner: assignments[key],
      trainer: done.length || stops.length ? trainers[key] : undefined,
      status: taskStatus(d, id),
      done: done.length,
      stops: stops.length,
      lastDone: done
        .map((e) => e.at)
        .filter(Boolean)
        .sort()
        .at(-1),
      lastStop: stops
        .map((e) => e.at)
        .sort()
        .at(-1),
    };
  });
  const tasks = rest ? [] : rows.filter((t) => t.status !== "Udskudt");
  const postponed = rows.filter((t) => t.status === "Udskudt");
  const drafts = Object.values(d.drafts ?? {}).flatMap((a) =>
    a ? [{ title: INFO[a.id].category, at: a.at, place: a.place }] : [],
  );
  return {
    care,
    tasks,
    postponed,
    drafts,
    rest,
    lastCare,
    result: result && result + earlierStool,
    lastPee: pee?.at,
    afterNap,
  };
}
