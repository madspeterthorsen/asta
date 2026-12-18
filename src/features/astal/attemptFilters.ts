import type { Completion } from "./model";

// Preserve the selected variant when switching places. A missing variant
// must give an empty result, never the ratings of unrelated attempts.
export function attemptFilters(
  variants: string[],
  query: string,
  selected?: string,
) {
  const search = query.trim();
  return {
    selected,
    missing: !!selected && !variants.includes(selected),
    description: [
      selected && "Variant · " + selected,
      search && "Søgning · “" + search + "”",
    ]
      .filter(Boolean)
      .join("\n"),
  };
}

export function ratingDate(
  item: Pick<Completion, "date" | "at">,
  otherDate: string,
) {
  const date = item.date.split("-").reverse().join(".");
  if (item.date !== otherDate) return date;
  return (
    date + (item.at ? " kl. " + item.at.slice(11, 16) : " · uden klokkeslæt")
  );
}
