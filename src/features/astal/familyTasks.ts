import { INFO, type LessonId } from "./knowledge";
import { parseDate } from "../../domain/rules";

export type Assignments = Record<string, string>;
export const familyKey = (localKey: string) => "asta.tasks.1." + localKey;

export function readAssignments(raw: string | null): Assignments {
  if (raw === null) return {};
  const data = JSON.parse(raw);
  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data) ||
    !Object.entries(data).every(([key, name]) => {
      const [date, id, ...rest] = key.split(":");
      return (
        !rest.length &&
        /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        !!parseDate(date) &&
        Object.hasOwn(INFO, id) &&
        typeof name === "string" &&
        !!name.trim() &&
        name.length <= 32
      );
    })
  )
    throw new Error("Kan ikke læse fordelingen.");
  return data;
}

// Keep this out of the account record and the shared journal.
export function assignTask(
  previous: Assignments,
  date: string,
  id: LessonId,
  person: string,
): Assignments {
  const key = date + ":" + id;
  const next = { ...previous };
  const name = person.trim();
  if (name.length > 32) throw new Error("Navnet må højst være 32 tegn.");
  if (name) next[key] = name;
  else delete next[key];
  return next;
}

import { nextOrder, shiftDay, type Data } from "./model";

export function familyPlan(data: Data, tomorrow: boolean) {
  const date = tomorrow ? shiftDay(data.planDate, 1) : data.planDate;
  const paused = data.off === date;
  const ids = paused ? [] : tomorrow ? nextOrder(data, date) : data.order;
  return { date, paused, ids };
}

export const trainerKey = (localKey: string) => familyKey(localKey) + ".done";
