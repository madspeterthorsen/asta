import type { AppState } from "../domain/models";
import { items } from "../content";
import { localDate } from "../domain/rules";
export const STORAGE_KEY = "asta.local.v1";
export function initialState(): AppState {
  return {
    version: 1,
    dog: {
      id: "dog-local",
      name: "",
      birthDate: "",
      estimatedMonths: null,
      ageReferenceDate: localDate(new Date()),
      breed: "Ukendt",
      sex: "unknown",
      background: "unknown",
      alreadyHome: true,
      arrivalDate: "",
      expectedArrivalDate: "",
      household: [],
    },
    onboarding: { step: 0, completed: false, family: false },
    preferences: {
      topics: [],
      familyDismissed: false,
      reminders: false,
      notificationPermission: "not_requested",
      marketing: false,
    },
    progress: {
      dogId: "dog-local",
      completed: [],
      current: null,
      selectedCourse: "",
      ratings: {},
    },
    activity: [],
    membership: { kind: "none" },
  };
}
export function decodeState(raw: string | null): AppState {
  if (raw === null) return initialState();
  const s = JSON.parse(raw);
  const base = initialState();
  if (!s || s.version !== 1)
    throw Error("Denne gemte version kan ikke åbnes. Dine data er bevaret.");
  if (
    !s.dog ||
    typeof s.dog.id !== "string" ||
    typeof s.dog.name !== "string" ||
    !Array.isArray(s.dog.household) ||
    !s.onboarding ||
    !Number.isInteger(s.onboarding.step) ||
    s.onboarding.step < 0 ||
    s.onboarding.step > 16 ||
    typeof s.onboarding.completed !== "boolean" ||
    !s.preferences ||
    !Array.isArray(s.preferences.topics) ||
    !s.progress ||
    !Array.isArray(s.progress.completed) ||
    !Array.isArray(s.activity)
  )
    throw Error("De gemte data kunne ikke læses. Dine data er bevaret.");
  const stringArray = (v: unknown): v is string[] =>
    Array.isArray(v) && v.every((x) => typeof x === "string");
  const requiredStrings = [
    s.dog.birthDate,
    s.dog.ageReferenceDate,
    s.dog.breed,
    s.dog.background,
    s.dog.arrivalDate,
    s.dog.expectedArrivalDate,
    s.progress.selectedCourse,
  ];
  if (
    requiredStrings.some((v) => typeof v !== "string") ||
    !["female", "male", "unknown"].includes(s.dog.sex) ||
    typeof s.dog.alreadyHome !== "boolean" ||
    !(
      s.dog.estimatedMonths === null ||
      (Number.isFinite(s.dog.estimatedMonths) &&
        s.dog.estimatedMonths >= 0 &&
        s.dog.estimatedMonths <= 360)
    ) ||
    !stringArray(s.dog.household) ||
    s.dog.household.some(
      (h: string) => !["cats", "dogs", "children", "no_garden"].includes(h),
    ) ||
    !stringArray(s.preferences.topics) ||
    !stringArray(s.progress.completed) ||
    s.progress.dogId !== s.dog.id ||
    !s.progress.ratings ||
    typeof s.progress.ratings !== "object" ||
    [
      s.preferences.reminders,
      s.preferences.marketing,
      s.preferences.familyDismissed,
      s.onboarding.family,
    ].some((v) => typeof v !== "boolean") ||
    !["not_requested", "granted", "denied"].includes(
      s.preferences.notificationPermission,
    ) ||
    !s.membership ||
    !["none", "development_demo"].includes(s.membership.kind) ||
    s.activity.some(
      (e: any) =>
        !e ||
        typeof e.contentId !== "string" ||
        typeof e.dogId !== "string" ||
        typeof e.timestamp !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(e.localDate),
    ) ||
    (s.progress.latestFeedback != null &&
      (!items[s.progress.latestFeedback.contentId] ||
        items[s.progress.latestFeedback.contentId].kind !== "exercise" ||
        !["Let", "Passende", "Svært"].includes(
          s.progress.latestFeedback.rating,
        ) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(s.progress.latestFeedback.localDate))) ||
    (s.progress.current !== null &&
      (!s.progress.current ||
        !items[s.progress.current.id] ||
        !Number.isInteger(s.progress.current.step) ||
        s.progress.current.step < 0 ||
        s.progress.current.step >= items[s.progress.current.id].steps.length))
  ) {
    throw Error("De gemte data kunne ikke læses. Dine data er bevaret.");
  }
  return {
    ...base,
    ...s,
    dog: { ...base.dog, ...s.dog },
    preferences: { ...base.preferences, ...s.preferences },
    progress: { ...base.progress, ...s.progress },
  };
}
