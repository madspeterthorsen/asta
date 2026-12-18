import { test } from "node:test";
import assert from "node:assert/strict";
import { initialState, STORAGE_KEY } from "../src/state/storage";
import {
  blankProfile,
  changeDay,
  initial,
  KEY,
  personalize,
  profileIssue,
  puppyAge,
  readData,
  recordTraining,
  trainingStatus,
  type Data,
} from "../src/features/astal/model";
import {
  PuppyStore,
  guestKey,
  guestOptions,
  type Storage,
} from "../src/features/account/store";
import {
  type Account,
  type CloudRecord,
  RevisionConflict,
  Reauthenticate,
  supabase,
} from "../src/features/account/supabase";

const day = "2026-12-16";
const luna = (name = "Luna") =>
  initial(
    {
      ...blankProfile(day),
      name,
      owner: "Maja",
      gender: "Hun",
      birth: "2026-10-07",
      arrival: "2026-11-29",
      household: ["no_garden"],
      topics: ["Alene hjemme"],
    },
    day,
  );
class Disk implements Storage {
  contents = new Map<string, string>();
  fails = false;
  async getItem(k: string) {
    return this.contents.get(k) ?? null;
  }
  async setItem(k: string, v: string) {
    if (this.fails) throw Error("disk");
    this.contents.set(k, v);
  }
}
function backend() {
  const database = new Map<string, CloudRecord>();
  const status = {
    offline: false,
    denied: false,
    writes: 0,
    losesNextReply: false,
  };
  const connect = (userId: string): Account => ({
    userId,
    email: userId + "@example.invalid",
    namespace: "test." + userId,
    async load() {
      if (status.offline) throw Error("Offline");
      return structuredClone(database.get(userId) ?? null);
    },
    async save(v, data) {
      if (status.offline) throw Error("Offline");
      if (status.denied) throw new Reauthenticate("Session udløbet");
      const old = database.get(userId);
      if (v.revision !== (old?.revision ?? 0) || v.id !== (old?.id ?? null))
        throw new RevisionConflict();
      const id = old?.id ?? "dog-" + userId;
      const revision = v.revision + 1;
      database.set(userId, { id, revision, data: structuredClone(data) });
      status.writes++;
      if (status.losesNextReply) {
        status.losesNextReply = false;
        throw Error("Svar forsvandt");
      }
      return { id, revision };
    },
    async signOut() {},
  });
  return { connect, status, database };
}
const settle = async (store: PuppyStore) => {
  if (store.snapshot().syncing) await store.sync();
};
test("samme alder, to hjemkomster og helt forskellige første dage", () => {
  const a = luna(),
    b = initial({ ...a.profile, arrival: "2026-12-15", topics: [] }, day);
  assert.equal(puppyAge(a.profile, day).weeks, 10);
  assert.equal(puppyAge(a.profile, day).daysHome, 17);
  assert.equal(puppyAge(b.profile, day).daysHome, 1);
  assert.equal(a.order[0], "alone");
  assert.equal(b.order[0], "settle");
  assert.equal(
    puppyAge(
      { ...a.profile, home: false, arrival: "", expectedArrival: "2026-12-19" },
      day,
    ).daysHome,
    null,
  );
  assert.equal(puppyAge(blankProfile(), day).weeks, null);
  assert.equal(
    puppyAge({ ...blankProfile(day), estimatedMonths: 2 }, "2027-01-15").weeks,
    12,
  );
  assert.ok(profileIssue({ ...a.profile, birth: "2026-02-31" }, day));
  assert.ok(profileIssue({ ...a.profile, arrival: "2026-09-10" }, day));
  assert.ok(profileIssue({ ...a.profile, arrival: "2026-12-17" }, day));
  assert.equal(profileIssue(a.profile, day), "");
});
test("personlige navne og pronominer følger profilen", () => {
  assert.equal(
    personalize("Asta og hendes legetøj. Hun leger.", {
      name: "Max",
      gender: "Han",
    }),
    "Max og hans legetøj. Han leger.",
  );
  assert.equal(
    personalize("Astas tæppe", { name: "Max", gender: "" }),
    "Max’ tæppe",
  );
  assert.equal(personalize("Hendes navn", luna().profile), "Hendes navn");
});
test("gentagelser samme dag tælles, sværhedsgrad følger hver øvelse og dagbogen bevares", () => {
  let d = recordTraining(luna(), "alone", "hard", day);
  d = recordTraining(d, "settle", "hard", day);
  d = recordTraining(d, "alone", "easy", day);
  assert.equal(trainingStatus(d, "alone").attempts, 2);
  assert.equal(trainingStatus(d, "alone").gentle, false);
  assert.equal(d.completed[2].minutes, 1);
  assert.equal(trainingStatus(d, "settle").gentle, true);
  assert.equal(trainingStatus(d, "recall").attempts, 0);
  d.diary.food = 3;
  d.postponed = ["name"];
  d.saved = ["toilet"];
  const next = changeDay(d, "2026-12-17");
  assert.deepEqual(next.postponed, []);
  assert.equal(next.diary.food, 0);
  assert.equal(next.diaryHistory[0].food, 3);
  assert.deepEqual(next.saved, ["toilet"]);
  assert.equal(trainingStatus(next, "alone").today, false);
});
test("to ældre profiler bevares separat og får ikke hinandens træning", async () => {
  const disk = new Disk();
  const old = initialState();
  old.dog.name = "Carlo";
  old.onboarding.completed = true;
  old.dog.household = ["dogs"];
  old.activity = [
    { dogId: old.dog.id, localDate: day, contentId: "name", timestamp: day },
  ];
  old.progress.ratings.name = "Svært";
  old.preferences.topics = ["Gåture"];
  const { version, diaryHistory, ...v1 } = luna();
  await disk.setItem(KEY, JSON.stringify(v1));
  await disk.setItem(STORAGE_KEY, JSON.stringify(old));
  const [a, b] = await guestOptions(disk);
  assert.equal(a.profile.name, "Luna");
  assert.equal(a.completed.length, 0);
  assert.equal(b.profile.name, "Carlo");
  assert.deepEqual(b.profile.household, ["dogs"]);
  assert.deepEqual(b.profile.topics, ["Gåture"]);
  assert.equal(b.completed[0].feedback, "hard");
  assert.deepEqual(b.previous?.progress, old.progress);
  assert.equal(disk.contents.size, 2);
});
test("ukendte versioner og ukendte øvelser må ikke erstatte gemte data", async () => {
  assert.throws(() => readData({ ...luna(), version: 3 }));
  assert.throws(() => readData({ ...luna(), order: ["__proto__"] }));
  const disk = new Disk();
  await disk.setItem(guestKey, "broken");
  const store = new PuppyStore(disk, null);
  await store.open();
  assert.equal(store.snapshot().ready, false);
  assert.equal(await store.create(luna()), false);
  assert.equal(await disk.getItem(guestKey), "broken");
});
test("gæst kan træne uden net. En skrivefejl giver ingen falsk succes", async () => {
  const disk = new Disk();
  const store = new PuppyStore(disk, null);
  await store.open();
  assert.equal(store.snapshot().current, null);
  assert.ok(await store.create(luna()));
  disk.fails = true;
  assert.equal(
    await store.update((d) => recordTraining(d, "alone", "hard", day)),
    false,
  );
  assert.equal(store.snapshot().current?.data.completed.length, 0);
  assert.ok(store.snapshot().localError);
  disk.fails = false;
  await Promise.all([
    store.update((d) => recordTraining(d, "alone", "hard", day)),
    store.update((d) => ({ ...d, saved: ["alone"] })),
  ]);
  const reopened = new PuppyStore(disk, null);
  await reopened.open();
  assert.equal(reopened.snapshot().current?.data.completed.length, 1);
  assert.deepEqual(reopened.snapshot().current?.data.saved, ["alone"]);
});
test("gæst importeres kun eksplicit. To konti og en ny telefon er uafhængige", async () => {
  const { connect, status } = backend(),
    disk = new Disk();
  const guest = new PuppyStore(disk, null);
  await guest.open();
  await guest.create(luna("Kira"));
  const a = new PuppyStore(disk, connect("a"));
  await a.open();
  assert.equal(a.snapshot().current, null);
  assert.equal(status.writes, 0);
  await a.create(luna());
  await settle(a);
  await a.update((d) => ({
    ...recordTraining(d, "alone", "hard", day),
    saved: ["firstNight"],
    postponed: ["name"],
  }));
  await settle(a);
  const b = new PuppyStore(disk, connect("b"));
  await b.open();
  assert.equal(b.snapshot().current, null);
  await b.create(luna("Carlo"));
  await settle(b);
  const otherPhone = new PuppyStore(new Disk(), connect("a"));
  await otherPhone.open();
  assert.deepEqual(otherPhone.snapshot().current, a.snapshot().current);
  assert.equal(await otherPhone.create(luna("Thea")), false);
  assert.equal((await guestOptions(disk))[0].profile.name, "Kira");
  assert.equal(b.snapshot().current?.data.profile.name, "Carlo");
});
test("intet nyt profiludkast må overskrive en konto, der ikke kunne hentes", async () => {
  const { connect, status } = backend();
  status.offline = true;
  const store = new PuppyStore(new Disk(), connect("a"));
  await store.open();
  assert.equal(store.snapshot().ready, false);
  assert.equal(await store.create(luna()), false);
  assert.equal(status.writes, 0);
});
test("offline ændringer overlever genstart og synkroniseres ved næste login", async () => {
  const { connect, status, database } = backend(),
    disk = new Disk();
  const a = new PuppyStore(disk, connect("a"));
  await a.open();
  await a.create(luna());
  await settle(a);
  status.offline = true;
  await a.update((d) => recordTraining(d, "toilet", "okay", day));
  await settle(a);
  assert.equal(a.snapshot().current?.dirty, true);
  assert.ok(a.snapshot().cloudError);
  a.close();
  status.offline = false;
  const reloaded = new PuppyStore(disk, connect("a"));
  await reloaded.open();
  assert.equal(database.get("a")?.data.completed.length, 1);
  assert.equal(reloaded.snapshot().current?.dirty, false);
});
test("tabt kvittering medfører ikke dobbelt træning", async () => {
  const { connect, status } = backend();
  const a = new PuppyStore(new Disk(), connect("a"));
  await a.open();
  status.losesNextReply = true;
  await a.create(recordTraining(luna(), "alone", "easy", day));
  await settle(a);
  assert.ok(a.snapshot().cloudError);
  await a.sync();
  assert.equal(a.snapshot().current?.dirty, false);
  assert.equal(status.writes, 1);
  assert.equal(a.snapshot().conflict, null);
});
test("forsinket svar kan ikke slette en ændring foretaget under kaldet", async () => {
  const { connect, database } = backend();
  const account = connect("a");
  let release!: () => void;
  const wait = new Promise<void>((r) => (release = r));
  const store = new PuppyStore(new Disk(), {
    ...account,
    save: async (v, d) => {
      await wait;
      return account.save(v, d);
    },
  });
  await store.open();
  await store.create(luna());
  await store.update((d) => ({ ...d, saved: ["alone"] }));
  release();
  await settle(store);
  assert.deepEqual(database.get("a")?.data.saved, ["alone"]);
  assert.equal(database.get("a")?.revision, 2);
});
for (const keep of ["remote", "local"] as const)
  test(
    "konflikt mellem to telefoner kræver et eksplicit valg · " + keep,
    async () => {
      const { connect, database } = backend();
      const disk = new Disk();
      const a = new PuppyStore(disk, connect("a"));
      await a.open();
      await a.create(luna());
      await settle(a);
      const b = new PuppyStore(new Disk(), connect("a"));
      await b.open();
      await b.update((d) => ({ ...d, saved: ["rest"] }));
      await settle(b);
      await a.update((d) => ({ ...d, saved: ["alone"] }));
      await settle(a);
      assert.deepEqual(database.get("a")?.data.saved, ["rest"]);
      assert.ok(a.snapshot().conflict);
      await a.resolve(keep);
      assert.equal(a.snapshot().conflict, null);
      assert.deepEqual(
        database.get("a")?.data.saved,
        keep === "remote" ? ["rest"] : ["alone"],
      );
      assert.ok([...disk.contents.keys()].some((s) => s.includes("backup")));
    },
  );
test("udløbet login giver ny godkendelse uden at miste lokale data", async () => {
  const { connect, status } = backend();
  const a = new PuppyStore(new Disk(), connect("a"));
  await a.open();
  status.denied = true;
  await a.create(luna());
  await settle(a);
  assert.ok(a.snapshot().expired);
  assert.ok(a.snapshot().current?.dirty);
});
test("Supabase HTTP · bekræft mail, log ind, forny session, læs, gem og log ud", async () => {
  const seen: string[] = [];
  const answer = (o: object) =>
    new Response(JSON.stringify(o), { status: 200 });
  const fake: typeof fetch = async (url, init) => {
    const path = String(url).split(".co")[1];
    seen.push(path);
    const headers = new Headers(init?.headers);
    assert.equal(headers.get("apikey"), "sb_publishable_test");
    if (path.includes("signup")) return answer({ id: "a" });
    if (path.includes("/token"))
      return answer({
        access_token: "access",
        refresh_token: "refresh",
        expires_in: path.includes("password") ? 20 : 3600,
        user: { id: "a", email: "a@example.invalid" },
      });
    assert.equal(headers.get("Authorization"), "Bearer access");
    if (path.startsWith("/rest/v1/asta_dogs")) return answer([]);
    if (path.endsWith("asta_save")) {
      const body = JSON.parse(String(init?.body));
      assert.deepEqual(Object.keys(body).sort(), [
        "p_data",
        "p_dog_id",
        "p_revision",
      ]);
      assert.equal(body.p_data.profile.name, "Luna");
      return answer({ revision: 1, id: "dog1" });
    }
    return new Response(null, { status: 204 });
  };
  const api = supabase(
    { url: "https://test.supabase.co", key: "sb_publishable_test" },
    fake,
  );
  assert.equal(
    await api.authenticate("signup", "a@example.invalid", "test-only"),
    null,
  );
  const acct = await api.authenticate(
    "login",
    "a@example.invalid",
    "test-only",
  );
  assert.ok(acct);
  const disk = new Disk();
  const store = new PuppyStore(disk, acct);
  await store.open();
  await store.create(luna());
  await settle(store);
  assert.equal(store.snapshot().current?.id, "dog1");
  await acct.signOut();
  assert.deepEqual(seen, [
    "/auth/v1/signup",
    "/auth/v1/token?grant_type=password",
    "/auth/v1/token?grant_type=refresh_token",
    "/rest/v1/asta_dogs?select=id,revision,data&owner_id=eq.a",
    "/rest/v1/rpc/asta_save",
    "/auth/v1/logout?scope=local",
  ]);
  const stored = [...disk.contents.values()].join("");
  assert.doesNotMatch(
    stored,
    /access_token|refresh_token|test-only|user@example.invalid/,
  );
  await assert.rejects(acct.load(), Reauthenticate);
});

test("ny profil uden hjemkomstdato starter med ro, valgte emner har forrang", () => {
  const profile = { ...blankProfile(day), name: "Max" };
  assert.deepEqual(initial(profile, day).order, ["settle", "toilet", "name"]);
  const custom = initial({ ...profile, topics: ["Gåture", "Ro"] }, day);
  assert.deepEqual(custom.order, ["leash", "settle", "toilet"]);
  assert.equal(personalize("Astas rejse", profile), "Max’ rejse");
});

import { changeAdvice, pinnedAdvice } from "../src/features/astal/homeAdvice";
test("To gemtryk, fyldt telefon, gentagelse og genstart bevarer det valgte råd", async () => {
  const disk = new Disk(),
    store = new PuppyStore(disk, null);
  await store.open();
  assert.ok(await store.create({ ...luna(), tips: ["Døren"] }));
  const save = () => store.update((d) => changeAdvice(d, "Ærmet", "save"));
  disk.fails = true;
  assert.equal(await save(), false);
  assert.deepEqual(store.snapshot().current?.data.tips, ["Døren"]);
  disk.fails = false;
  assert.deepEqual(await Promise.all([save(), save()]), [true, true]);
  const next = new PuppyStore(disk, null);
  await next.open();
  const d = next.snapshot().current!.data;
  assert.equal(pinnedAdvice(d), "Døren");
  assert.deepEqual(d.tips, ["Ærmet", "Døren"]);
});
