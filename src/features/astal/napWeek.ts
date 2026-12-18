import { shiftDay, type EventItem } from "./model";

// Count a nap once, on waking. Keep the previous evening for matches
// on the first morning, even if it belongs to another week.
export function napWeek(events: EventItem[] = [], end: string) {
  const start = shiftDay(end, -6);
  const inside = (stamp: string) => stamp >= start && stamp.slice(0, 10) <= end;
  const yesterday = shiftDay(start, -1);
  const completed = events
    .filter(
      (e) =>
        e.kind === "nap" &&
        e.end &&
        e.end >= yesterday &&
        e.end.slice(0, 10) <= end,
    )
    .sort((a, b) => b.end!.localeCompare(a.end!));
  const naps = completed.filter((e) => inside(e.end!));
  const open = events.filter((e) => e.kind === "nap" && !e.end && inside(e.at));
  const accidents = events
    .filter(
      (e) => e.kind === "toilet" && e.detail === "Uheld inde" && inside(e.at),
    )
    .sort((a, b) => b.at.localeCompare(a.at))
    .map((item) => {
      const time = Date.parse(item.at);
      const nap = completed.find((e) => {
        const delta = time - Date.parse(e.end!);
        return delta >= 0 && delta <= 30 * 60000;
      });
      return { item, nap };
    });
  const matches = accidents.filter((a) => a.nap);
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = shiftDay(end, -i);
    return {
      date,
      naps: naps.filter((n) => n.end!.startsWith(date)),
      accidents: accidents.filter((a) => a.item.at.startsWith(date)),
      open: open.filter((n) => n.at.startsWith(date)),
    };
  });
  return {
    days,
    start,
    end,
    naps,
    open,
    accidents,
    matches,
    matchedNaps: new Set(matches.map((a) => a.nap!.key)).size,
  };
}
