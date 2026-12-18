import test from "node:test";
import assert from "node:assert/strict";
import { betaStore, betaDog } from "../src/features/account/beta";
import { advise, greeting, profileLine } from "../src/features/chat/advisor";
import {
  initial,
  starterProfile,
  recordTraining,
  nextOrder,
  blankProfile,
  today,
  puppyAge,
  shiftDay,
} from "../src/features/astal/model";

test("Direkte til forsiden giver Luna og to forsøg uden konto", async () => {
  const store = betaStore();
  await store.open();
  assert.equal(store.account, null);
  assert.ok(await store.create(betaDog()));
  const d = store.snapshot().current!.data;
  assert.equal(d.completed.length, 2);
  assert.equal(greeting(d).focus?.topic, "alone");
  assert.match(advise(d, today(), "Hvem er jeg?").text, /ikke angivet/);
  assert.equal(
    advise(d, today(), "Hun piver stadig", greeting(d).focus).exercise,
    "alone",
  );
});

test("Ny onboarding får egen chatprofil uden demoens historik", async () => {
  const demo = betaStore();
  await demo.open();
  await demo.create(betaDog());
  const store = betaStore();
  await store.open();
  assert.equal(store.snapshot().current, null);
  assert.ok(
    await store.create(
      initial({ ...blankProfile(), name: "Max", owner: "Ida" }),
    ),
  );
  const d = store.snapshot().current!.data;
  assert.equal(d.completed.length, 0);
  assert.match(advise(d, today(), "Hvad hedder jeg?").text, /Ida.*Max/);
  assert.doesNotMatch(greeting(d).body, /Luna/);
});

test("Testprofilen starter altid på dag 3 i første uge, også over årsskiftet", () => {
  for (const date of ["2027-01-01", "2026-03-30", "2026-12-17"]) {
    const d = betaDog(date);
    assert.equal(puppyAge(d.profile, date).daysHome, 2);
    assert.equal(d.planDate, date);
    assert.match(profileLine(d, date), /Dag 3 hjemme/);
    assert.deepEqual(d.completed.map((x) => x.date).sort(), [
      shiftDay(date, -2),
      shiftDay(date, -1),
    ]);
  }
});

test("Ny profil og Luna får snor først og derefter tæppet", () => {
  const date = "2026-12-17";
  const fresh = initial({ ...starterProfile(date), name: "Fie" }, date);
  for (const data of [fresh, betaDog(date)]) {
    assert.deepEqual(data.order, ["leash", "settle"]);
    const done = recordTraining(data, "leash", "easy", date);
    assert.deepEqual(
      done.order.filter(
        (id) => !done.completed.some((c) => c.date === date && c.id === id),
      ),
      ["settle"],
    );
    assert.deepEqual(nextOrder(done, shiftDay(date, 1)), ["leash", "settle"]);
  }
});
