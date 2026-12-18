import type { Focus } from "./advisor";

// Each dog has a separate chat component. Drafts only live for this session.
export function draftKey(source?: Focus) {
  return JSON.stringify([
    source?.topic,
    source?.step,
    !!source?.whiningOnDeparture,
  ]);
}

export class ChatDrafts {
  private drafts = new Map<string, string>();
  private current = draftKey();
  // undefined means the current chat was reopened. An empty string is a new context.
  switchTo(key: string, text: string) {
    if (key === this.current) return undefined;
    if (text) this.drafts.set(this.current, text);
    else this.drafts.delete(this.current);
    this.current = key;
    return this.drafts.get(key) ?? "";
  }
}

export function chatFooter(
  main: boolean,
  keyboard: boolean,
  returnToLesson: boolean,
) {
  if (!main || keyboard) return "hidden";
  return returnToLesson ? "resume" : "tabs";
}

export function lessonBack(
  saving: boolean,
  stopping: boolean,
  active: boolean,
) {
  if (saving) return "wait";
  if (stopping) return "resume";
  return active ? "confirm" : "leave";
}
