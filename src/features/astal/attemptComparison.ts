import type { Attempt, Completion, Data } from "./model";
import type { LessonId } from "./knowledge";

const fold = (s: string) => s.normalize("NFC").toLocaleLowerCase("da").trim();
type Entry = Completion | Attempt;
function chronological(a: Entry, b: Entry) {
  return a.date.localeCompare(b.date) || (a.at ?? "").localeCompare(b.at ?? "");
}
export function historyEntries(data: Data) {
  const counts = new Map<string, number>();
  return [
    ...data.completed.map((item) => {
      const key = item.date + ":" + item.id;
      const dayNumber = (counts.get(key) ?? 0) + 1;
      counts.set(key, dayNumber);
      return { item, status: "Gennemført" as const, dayNumber };
    }),
    ...(data.stopped ?? []).map((item) => ({
      item,
      status: "Afbrudt" as const,
      dayNumber: undefined,
    })),
    ...Object.values(data.drafts ?? {}).flatMap((item) =>
      item ? [{ item, status: "Kladde" as const, dayNumber: undefined }] : [],
    ),
  ]
    .sort((a, b) => chronological(a.item, b.item))
    .reverse();
}
export function attemptComparison(
  data: Data,
  id: LessonId,
  place: string,
  query = "",
  variation?: string,
) {
  const needle = fold(query);
  const scoped = historyEntries(data).filter(
    ({ item: a }) => a.id === id && (a.place || "Hjemme") === place,
  );
  const variants = [
    ...new Set(
      scoped.map((r) => r.item.variation).filter((v): v is string => !!v),
    ),
  ];
  const entries = scoped
    .map((r, i) => ({ ...r, number: scoped.length - i }))
    .filter(
      ({ item: a }) =>
        (variation === undefined || a.variation === variation) &&
        (!needle ||
          [a.note, a.variation, a.edition].some(
            (v) => v && fold(v).includes(needle),
          )),
    );
  const done = entries.flatMap((r) =>
    r.status === "Gennemført" ? [r.item] : [],
  );
  const stopped = entries.flatMap((r) =>
    r.status === "Afbrudt" ? [r.item] : [],
  );
  const draft = entries.find((r) => r.status === "Kladde")?.item;
  const rated = done.filter((a) => a.feedback);
  return {
    entries,
    variants,
    count: done.length,
    rated: rated.length,
    easy: rated.filter((a) => a.feedback === "easy").length,
    first: done.at(-1),
    last: done[0],
    stopped: stopped.length,
    lastStopped: stopped[0],
    draft,
    lastEasy: rated.find((a) => a.feedback === "easy"),
    recent: rated.slice(0, 3).reverse(),
    firstRated: rated.at(-1),
    lastRated: rated[0],
  };
}

// Compare two conditions recorded explicitly in notes. Never infer absence from a missing word.
export function contrastNotes(done: Completion[], left: string, right: string) {
  const a = fold(left),
    b = fold(right);
  if (!a || !b || a === b) return null;
  const groups = [
    { count: 0, easy: 0 },
    { count: 0, easy: 0 },
  ];
  let ambiguous = 0;
  for (const row of done) {
    if (!row.feedback) continue;
    const note = fold(row.note ?? "");
    const x = note.includes(a),
      y = note.includes(b);
    if (x && y) ambiguous++;
    else if (x || y) {
      const group = groups[x ? 0 : 1];
      group.count++;
      if (row.feedback === "easy") group.easy++;
    }
  }
  return { groups, ambiguous };
}
