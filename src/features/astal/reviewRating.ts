import type { Completion, Data } from "./model";

export function dayAttempts(completed: Completion[], day: string) {
  const counts = new Map<string, number>();
  return completed.flatMap((item, index) => {
    if (item.date !== day) return [];
    const number = (counts.get(item.id) ?? 0) + 1;
    counts.set(item.id, number);
    return [{ item, index, number }];
  });
}

// Historical entries can be identical down to the minute and have no unique ID.
// If sync replaced the selected row while editing, ask for a new selection.
export async function saveRating(
  update: (fn: (old: Data) => Data) => Promise<boolean>,
  index: number,
  item: Completion,
  feedback: Completion["feedback"],
) {
  let applied = false;
  try {
    const saved = await update((old) => {
      if (old.completed[index] !== item) return old;
      const completed = old.completed.slice();
      completed[index] = { ...item, feedback };
      applied = true;
      return { ...old, completed };
    });
    return !saved ? "error" : applied ? "saved" : "stale";
  } catch {
    return "error";
  }
}
