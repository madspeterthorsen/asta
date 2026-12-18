import { parseDate } from "../../domain/rules";
import type { HistoryFilter } from "./historySearch";
import type { Data } from "./model";

export type SearchState = {
  query: string | null;
  filter: HistoryFilter;
  author: string;
  oldest: boolean;
  limit: number;
};
export type MemoryState = {
  note: string;
  dateInput?: string;
  edit: boolean;
  busy: boolean;
  feedback: string;
  all: boolean;
};
type WeekState = { choice: string | null; offset: number };
type Sections = {
  memory: MemoryState;
  week: WeekState;
  journeySearch: SearchState;
  progressSearch: SearchState;
};
const defaults: Sections = {
  memory: { note: "", edit: false, busy: false, feedback: "", all: false },
  week: { choice: null, offset: 0 },
  journeySearch: {
    query: null,
    filter: "all",
    author: "",
    oldest: false,
    limit: 4,
  },
  progressSearch: {
    query: null,
    filter: "all",
    author: "",
    oldest: false,
    limit: 4,
  },
};
export type DashboardSession = {
  state?: Partial<Sections>;
  listeners?: Set<() => void>;
};
export function sectionState<K extends keyof Sections>(
  session: DashboardSession,
  key: K,
) {
  function read(): Sections[K] {
    return session.state?.[key] ?? defaults[key];
  }
  function patch(changes: Partial<Sections[K]>) {
    session.state = { ...session.state, [key]: { ...read(), ...changes } };
    session.listeners?.forEach((fn) => fn());
  }
  function subscribe(fn: () => void) {
    const listeners = (session.listeners ??= new Set());
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }
  return { read, patch, subscribe };
}
type Moment = NonNullable<Data["moments"]>[number];
export function memoryDate(input: string, today: string) {
  const value = input.trim();
  if (!value) return today;
  const danish = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(value);
  const iso = danish
    ? danish[3] +
      "-" +
      danish[2].padStart(2, "0") +
      "-" +
      danish[1].padStart(2, "0")
    : value;
  return parseDate(iso) ? iso : null;
}
export function orderedMemories(moments: Moment[] = []) {
  return [...moments].sort((a, b) => b.date.localeCompare(a.date));
}
export function removeMemory(data: Data, target: Moment) {
  const index = data.moments?.indexOf(target) ?? -1;
  if (index < 0) return data;
  return { ...data, moments: data.moments?.filter((_, i) => i !== index) };
}
export async function saveMemory(
  session: DashboardSession,
  date: string,
  update: (fn: (old: Data) => Data) => Promise<boolean>,
) {
  const memory = sectionState(session, "memory");
  const { busy, note, dateInput = "" } = memory.read();
  const title = note.trim();
  if (busy || !title) return;
  const selected = memoryDate(dateInput, date);
  if (!selected || selected > date) {
    memory.patch({
      feedback: !selected
        ? "Skriv en gyldig dato som DD.MM.ÅÅÅÅ."
        : "Vælg i dag eller en tidligere dato.",
    });
    return;
  }
  memory.patch({ busy: true, feedback: "" });
  try {
    if (
      await update((old) => ({
        ...old,
        moments: orderedMemories([
          { date: selected, title },
          ...(old.moments ?? []),
        ]),
      }))
    ) {
      memory.patch({
        note: "",
        dateInput: "",
        busy: false,
        edit: false,
        feedback: "Minde gemt · " + selected.split("-").reverse().join("."),
        all: memory.read().all || selected !== date,
      });
      return;
    }
  } catch {
    /* The same draft remains available for retry. */
  }
  memory.patch({
    busy: false,
    feedback: "Kunne ikke gemme. Din tekst er bevaret. Prøv igen.",
  });
}

export function dayActivity(data: Data, date: string, completed: number) {
  const stopped = data.stopped?.filter((t) => t.date === date).length ?? 0;
  const drafts = Object.values(data.drafts ?? {}).filter(
    (t) => t?.date === date,
  ).length;
  const summary =
    [
      completed &&
        completed + (completed === 1 ? " gennemført" : " gennemførte"),
      stopped && stopped + (stopped === 1 ? " afbrudt" : " afbrudte"),
      drafts && drafts + (drafts === 1 ? " kladde" : " kladder"),
    ]
      .filter(Boolean)
      .join(" · ") || "Ingen træning registreret";
  return { completed, stopped, drafts, summary };
}
