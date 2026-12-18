import { items } from "../content";
import type { AppState, DogProfile, Course } from "./models";
export type Clock = () => Date;
export const systemClock: Clock = () => new Date();
export const stages = [
  { id: "puppy", label: "Hvalp", until: 5 },
  { id: "young", label: "Unghund", until: 24 },
  { id: "adult", label: "Voksen", until: Infinity },
] as const;
export function localDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function parseDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(y, m - 1, d, 12);
  return localDate(date) === value ? date : null;
}
export function ageDays(
  dog: DogProfile,
  clock: Clock = systemClock,
): number | null {
  const now = clock();
  const birth = parseDate(dog.birthDate);
  const ref = parseDate(dog.ageReferenceDate);
  const serial = (d: Date) =>
    Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  if (birth)
    return Math.max(0, Math.floor((serial(now) - serial(birth)) / 86400000));
  if (dog.estimatedMonths !== null && ref)
    return Math.max(
      0,
      Math.floor(
        dog.estimatedMonths * 30.4375 + (serial(now) - serial(ref)) / 86400000,
      ),
    );
  return null;
}
export function stage(dog: DogProfile, clock: Clock = systemClock) {
  const days = ageDays(dog, clock);
  return days === null
    ? "unknown"
    : stages.find((s) => days / 30.4375 < s.until)!.id;
}
export function ageLabel(dog: DogProfile, clock: Clock = systemClock) {
  const days = ageDays(dog, clock);
  if (days === null) return "Alder ukendt";
  if (days < 140) return `${Math.floor(days / 7)} uger`;
  if (days < 731) return `${Math.floor(days / 30.4375)} måneder`;
  return `${Math.floor(days / 365.25)} år`;
}
export const dogName = (dog: DogProfile) => dog.name.trim() || "din hund";
export function recommendations(dog: DogProfile, clock: Clock = systemClock) {
  const s = stage(dog, clock);
  if (!dog.alreadyHome) {
    if (s === "puppy") return ["arrival", "puppy", "adult"];
    return ["new-home", s === "young" ? "young" : "adult", "arrival"];
  }
  return s === "puppy"
    ? ["puppy", "arrival", "adult"]
    : s === "young"
      ? ["young", "adult", "arrival"]
      : ["adult", "young", "arrival"];
}
export function recommendedTopics(dog: DogProfile) {
  return [
    ...dog.household.map(
      (h) =>
        ({
          cats: "Kat i hjemmet",
          no_garden: "Toiletvaner",
          children: "Børn",
          dogs: "Andre hunde",
        })[h],
    ),
    "Ro",
    "Kontakt",
  ];
}
export function coursePercent(course: Course, completed: string[]) {
  const ids = [...new Set(course.chapters.flatMap((c) => c.items))];
  return Math.round(
    (ids.filter((id) => completed.includes(id)).length / ids.length) * 100,
  );
}
export function dailyCount(state: AppState, clock: Clock = systemClock) {
  return new Set(
    state.activity
      .filter(
        (e) => e.dogId === state.dog.id && e.localDate === localDate(clock()),
      )
      .map((e) => e.contentId),
  ).size;
}
export function complete(
  state: AppState,
  id: string,
  clock: Clock = systemClock,
): AppState {
  const now = clock(),
    day = localDate(now);
  return {
    ...state,
    progress: {
      ...state.progress,
      completed: [...new Set([...state.progress.completed, id])],
      latestFeedback: items[id]?.kind === "exercise" ? null : state.progress.latestFeedback,
      current:
        state.progress.current?.id === id ? null : state.progress.current,
    },
    activity: state.activity.some(
      (e) =>
        e.dogId === state.dog.id && e.contentId === id && e.localDate === day,
    )
      ? state.activity
      : [
          ...state.activity,
          {
            dogId: state.dog.id,
            contentId: id,
            timestamp: now.toISOString(),
            localDate: day,
          },
        ],
  };
}

// Arrival chapters are editorial recommendations, separate from age stages.
export function arrivalChapter(
  dog: DogProfile,
  clock: Clock = systemClock,
): string {
  if (!dog.alreadyHome) return "before";
  const arrival = parseDate(dog.arrivalDate);
  if (!arrival) return "days";
  const now = clock();
  const days = Math.floor(
    (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) -
      Date.UTC(arrival.getFullYear(), arrival.getMonth(), arrival.getDate())) /
      86400000,
  );
  return days < 1 ? "door" : days < 7 ? "days" : "weeks";
}
