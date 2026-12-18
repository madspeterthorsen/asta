import { variations, type Edition } from "./coaching";
import type { LessonId } from "./knowledge";
import { suggestion, type Completion, type Data } from "./model";

export const variantName = (level: number) =>
  level === 0 ? "Basis" : "Variant " + level;

function knownLevel(entry: Completion) {
  const values = variations[entry.id];
  if (entry.edition) return undefined;
  if (entry.variation) {
    const index = values.indexOf(entry.variation);
    return index < 0 ? undefined : index;
  }
  return entry.level !== undefined && values[entry.level]
    ? entry.level
    : undefined;
}

// A saved variant and a suggested next step are different things.
export function practiceContext(
  data: Data | undefined,
  id: LessonId,
  place: string,
  edition?: Edition,
  chosen?: number,
) {
  const rows = (data?.completed ?? []).filter(
    (c) => c.id === id && (c.place || "Hjemme") === place,
  );
  const recent = rows.at(-1);
  const version = edition
    ? edition.title + " · v" + edition.version
    : undefined;
  const level = chosen ?? (id === "settle" || edition ? 0 : knownStart(rows));
  const variation = edition?.body ?? variations[id][level];
  const advice = !data
    ? undefined
    : id === "settle"
      ? suggestion(data, id, place)
      : suggestion(
          { ...data, completed: rows.filter((c) => c.edition === version) },
          id,
          place,
          variation,
        );
  const other =
    recent && recent !== advice?.last && id !== "settle" ? recent : undefined;
  const otherLevel = other && knownLevel(other);
  const otherLabel =
    other &&
    (other.edition ||
      (otherLevel === undefined ? "Andet forsøg" : variantName(otherLevel)));
  return { level, advice, other, otherLabel };
}

function knownStart(rows: Completion[]) {
  for (let i = rows.length - 1; i >= 0; i--) {
    const level = knownLevel(rows[i]);
    if (level !== undefined) return level;
  }
  return 0;
}
