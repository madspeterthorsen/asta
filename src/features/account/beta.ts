import {
  starterProfile,
  changeDay,
  initial,
  recordTraining,
  shiftDay,
  today,
} from "../astal/model";
import { PuppyStore } from "./store";

export function betaStore() {
  const local = new Map<string, string>();
  return new PuppyStore(
    {
      async getItem(key) {
        return local.get(key) ?? null;
      },
      async setItem(key, value) {
        local.set(key, value);
      },
    },
    null,
  );
}
export function betaDog(date = today()) {
  const p = {
    ...starterProfile(date),
    name: "Luna",
    gender: "Hun",
    birth: shiftDay(date, -91),
    arrival: shiftDay(date, -2),
    experience: "Min første hund",
  };
  const first = recordTraining(
    initial(p, p.arrival),
    "alone",
    "hard",
    shiftDay(date, -2),
  );
  return changeDay(
    recordTraining(first, "alone", "hard", shiftDay(date, -1)),
    date,
  );
}

export const beta = process.env.EXPO_PUBLIC_ASTA_BETA === "1";
export const sampleDog = betaDog;
