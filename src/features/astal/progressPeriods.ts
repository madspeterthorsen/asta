import { shiftDay, type Data } from "./model";

// Rolling windows, oldest first. Never infer activity on days without a log.
export function progressPeriods(d: Data, end: string) {
  const arrival = d.profile.home ? d.profile.arrival : "";
  return [2, 1, 0].flatMap((offset) => {
    const to = shiftDay(end, -30 * offset),
      start = shiftDay(to, -29);
    if (arrival > to) return [];
    const from = arrival > start ? arrival : start;
    const inside = (row: { date: string }) =>
      row.date >= from && row.date <= to;
    const done = d.completed.filter(inside);
    const days = new Set(done.map((c) => c.date)).size;
    const rated = done.filter((c) => c.feedback);
    return {
      from,
      to,
      days,
      done: done.length,
      easy: rated.filter((c) => c.feedback === "easy").length,
      rated: rated.length,
      stopped: (d.stopped ?? []).filter(inside).length,
      drafts: Object.values(d.drafts ?? {}).filter((a) => a && inside(a))
        .length,
    };
  });
}
