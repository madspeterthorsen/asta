import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  journal,
  type Data,
  type EventItem,
} from "../src/features/astal/model";
import {
  saveJournalChange,
  walkMessage,
} from "../src/features/astal/journalChange";
import { walkHistory } from "../src/features/astal/walkHistory";
const a: EventItem = {
  key: "a",
  detail: "Tur",
  kind: "toilet",
  at: "2026-12-17T11:00",
  route: "Gård",
};
const b = { ...a, key: "b", route: "By" };
function fixture() {
  let state = journal(journal(initial(undefined, "2026-12-17"), a), b);
  return {
    get: () => state,
    update: async (fn: (data: Data) => Data) => {
      state = fn(state);
      return true;
    },
  };
}
test("Dobbelt gemning, gammel fortrydelse og slettet måltur afvises", async () => {
  const { update, get } = fixture();
  const edited = { ...a, route: "Park" };
  assert.equal(await saveJournalChange(update, edited, a, false), "saved");
  assert.equal(await saveJournalChange(update, edited, a, false), "stale");
  assert.equal(await saveJournalChange(update, b, b, true), "saved");
  assert.equal(
    await saveJournalChange(update, { ...a, walkId: b.key }, edited, false, b),
    "stale",
  );
  assert.equal(
    await saveJournalChange(update, { ...a, route: "Skov" }, edited, false),
    "saved",
  );
  assert.equal(await saveJournalChange(update, a, edited, false), "stale");
  assert.equal(get().events![0].route, "Skov");
});
test("Slet og fortryd bevarer turnumre ved ens klokkeslæt", async () => {
  const { update, get } = fixture();
  await saveJournalChange(update, a, a, true);
  await saveJournalChange(update, a, undefined, false, undefined, 0);
  assert.equal(walkHistory(get().events).numberByKey.get("a"), 1);
  assert.deepEqual(get().events, [a, b]);
});
test("Fejlet gemning giver ikke succesbesked", async () => {
  assert.equal(
    await saveJournalChange(async () => false, a, a, false),
    "failed",
  );
  assert.equal(
    await saveJournalChange(
      async () => {
        throw Error("disk");
      },
      a,
      a,
      false,
    ),
    "failed",
  );
  assert.match(
    walkMessage({ ...a, at: "2026-12-11T16:30" }, a, false),
    /11.12 kl. 16:30/,
  );
  assert.match(walkMessage(b, a, false), /By/);
});
