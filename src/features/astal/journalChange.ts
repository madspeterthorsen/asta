import { journal, type EventItem, type Data } from "./model";
import { walkKey } from "./walkHistory";
type Update = (fn: (d: Data) => Data) => Promise<boolean>;

// Check inside the serialized write, not just against the screen that opened the editor.
export async function saveJournalChange(
  update: Update,
  item: EventItem,
  expected: EventItem | undefined,
  remove: boolean,
  target?: EventItem,
  restoreIndex?: number,
) {
  let applied = false;
  try {
    const ok = await update((d) => {
      const current = d.events?.find((e) => e.key === item.key);
      if (current !== expected) return d;
      if (
        target &&
        !d.events?.some((e) => e === target && walkKey(e) === walkKey(item))
      )
        return d;
      const next = journal(d, item, remove);
      if (
        !remove &&
        !expected &&
        next !== d &&
        next.events &&
        restoreIndex !== undefined &&
        restoreIndex >= 0
      ) {
        const restored = next.events.pop();
        if (restored) next.events.splice(restoreIndex, 0, restored);
      }
      applied = next !== d;
      return next;
    });
    return !ok ? "failed" : applied ? "saved" : "stale";
  } catch {
    return "failed";
  }
}
export function walkMessage(
  e: EventItem,
  original: EventItem | undefined,
  remove: boolean,
) {
  const when =
    e.at.slice(8, 10) + "." + e.at.slice(5, 7) + " kl. " + e.at.slice(11);
  if (remove) return "Registrering slettet · " + when;
  if (original && original.at !== e.at) return "Flyttet til " + when;
  if (e.detail === "Uheld inde") return "Uheld inde gemt · " + when;
  if (original && original.route !== e.route)
    return e.route ? "Rute ændret til " + e.route : "Rute fjernet";
  if (!original && e.walkId) return "Føjet til tur · " + when;
  return (original ? "Ændring gemt" : "Tur gemt") + " · " + when;
}
