import type { LessonId } from "./knowledge";
export type TaskEdit = {
  id: LessonId;
  actual: boolean;
  original: string;
  name: string;
};
export type TaskEdits = Record<string, TaskEdit | undefined>;

// A temporary field belongs to its date. Never copy a name onto a different day.
export function updateTaskEdit(
  edits: TaskEdits,
  date: string,
  edit?: TaskEdit,
): TaskEdits {
  const next = { ...edits };
  if (edit) next[date] = edit;
  else delete next[date];
  return next;
}
export function changedTask(edit?: TaskEdit) {
  return !!edit && edit.name.trim() !== edit.original;
}
export function taskNameIssue(name: string) {
  return name.trim().length > 32 ? "Brug højst 32 tegn, fx et fornavn." : "";
}
