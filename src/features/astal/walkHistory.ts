import type { EventItem } from "./model";

export const walkKey = (event: EventItem) => event.walkId || event.key;

export function isWalkEvent(event: EventItem) {
  return event.kind === "toilet" && event.detail !== "Uheld inde";
}

const fold = (text: string) => text.normalize("NFC").toLocaleLowerCase("da");

function searchableText(e: EventItem) {
  return [
    e.at.slice(0, 10).split("-").reverse().join("."),
    e.at,
    e.route,
    e.by,
    e.detail === "Begge dele" ? "Tisset og afføring" : e.detail,
  ].join(" ");
}

export function walkHistory(events: EventItem[] = [], query = "") {
  const words = fold(query).trim().split(/\s+/).filter(Boolean);
  const groups = new Map<string, EventItem[]>();
  // Stable order keeps independent walks in the same minute distinct.
  const sorted = events
    .filter(isWalkEvent)
    .sort((a, b) => a.at.localeCompare(b.at));
  for (const e of sorted) {
    const key = walkKey(e);
    const group = groups.get(key);
    if (group) group.push(e);
    else groups.set(key, [e]);
  }

  const walks: EventItem[] = [];
  const counts = new Map<string, number>();
  const numberByKey = new Map<string, number>();
  const dayNumbers = new Map<string, number>();
  for (const [key, items] of groups) {
    const first = items[0];
    const date = first.at.slice(0, 10);
    // Number all walks before filtering so a search cannot renumber them.
    const number = (dayNumbers.get(date) ?? 0) + 1;
    dayNumbers.set(date, number);
    numberByKey.set(key, number);
    if (words.length) {
      const text = fold(items.map(searchableText).join(" "));
      if (!words.every((word) => text.includes(word))) continue;
    }
    walks.push(first);
    counts.set(date, (counts.get(date) ?? 0) + 1);
  }
  return { walks: walks.reverse(), counts, groups, numberByKey };
}
