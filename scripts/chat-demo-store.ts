import { PuppyStore } from "../src/features/account/store";
import {
  initial,
  blankProfile,
  recordTraining,
} from "../src/features/astal/model";
import { localDate } from "../src/domain/rules";

// A new in-memory guest on each page load. Dates stay correct whenever the demo opens.
export async function makeDemoStore(now = new Date()) {
  const ago = (days: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - days);
    return localDate(d);
  };
  const store = new PuppyStore(
    {
      async getItem() {
        return null;
      },
      async setItem() {},
    },
    null,
  );
  const demo = initial(
    {
      ...blankProfile(ago(0)),
      name: "Luna",
      birth: ago(70),
      arrival: ago(17),
      home: true,
      gender: "Hun",
      topics: ["Alene hjemme"],
    },
    ago(0),
  );
  const history = recordTraining(
    recordTraining(demo, "alone", "hard", ago(2)),
    "alone",
    "hard",
    ago(1),
  );
  await store.open();
  const ok = await store.create(history);
  if (!ok || !store.snapshot().current)
    throw Error("Kunne ikke åbne øveprofilen.");
  return store;
}
