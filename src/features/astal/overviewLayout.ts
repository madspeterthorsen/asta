import { dayActivity } from "./dashboardSession";
import { newest, type Data } from "./model";

export function stackWidgets(width: number, fontScale: number) {
  // 48 pt page margins, 10 pt gutter and at least 150 pt per card at normal size.
  return width < 58 + 300 * Math.max(1, fontScale) || fontScale >= 1.3;
}
export function weekSpoken(
  data: Data,
  days: { date: string; entries: unknown[] }[],
) {
  return days
    .map(
      ({ date, entries }) =>
        date.split("-").reverse().join(".") +
        ", " +
        dayActivity(data, date, entries.length).summary,
    )
    .join(". ");
}

export function latestDiary(data: Data) {
  const e = newest(data.events)[0];
  if (!e) return "Ingen registreringer endnu";
  const label =
    e.kind === "food"
      ? "Måltid"
      : e.kind === "nap"
        ? "Lur"
        : e.kind === "note"
          ? "Note"
          : e.detail || "Toilet";
  const stamp = (at: string) =>
    at.slice(0, 10).split("-").reverse().join(".") + " kl. " + at.slice(11, 16);
  const end =
    e.kind === "nap"
      ? e.end
        ? " til " +
          (e.end.slice(0, 10) === e.at.slice(0, 10)
            ? e.end.slice(11, 16)
            : stamp(e.end))
        : " · sluttid mangler"
      : "";
  return [label, stamp(e.at) + end, e.by].filter(Boolean).join(" · ");
}

export function wrapNavigation(width: number, scale: number, longest: number) {
  const cell = Math.min(width, 680) / 5;
  return Math.max(longest, 58 * scale) + 4 > cell;
}
