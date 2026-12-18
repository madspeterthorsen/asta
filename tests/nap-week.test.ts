import { test } from "node:test";
import assert from "node:assert/strict";
import { napWeek } from "../src/features/astal/napWeek";
import type { EventItem } from "../src/features/astal/model";
const nap = (at: string, end?: string): EventItem => ({
  key: at,
  kind: "nap",
  at,
  end,
  detail: "",
});
const accident = (at: string): EventItem => ({
  key: at,
  kind: "toilet",
  at,
  detail: "Uheld inde",
});
const week = (...events: EventItem[]) => napWeek(events, "2027-01-07");
const sleep = nap("2026-12-31T23:40", "2027-01-01T00:10");
test("Lur over nytår tæller kun på opvågningsdagen", () => {
  assert.equal(week(sleep).naps.length, 1);
  assert.equal(napWeek([sleep], "2026-12-31").naps.length, 0);
});
test("Første dag kan kobles til sidste uges opvågning", () => {
  const w = week(
    nap("2026-12-31T22:00", "2026-12-31T23:55"),
    accident("2027-01-01T00:10"),
  );
  assert.equal(w.matches.length, 1);
  assert.equal(w.naps.length, 0);
});
test("Flere uheld efter én lur, inklusive 0 og 30, men ikke 31 minutter eller før", () => {
  const w = week(
    sleep,
    ...["09", "10", "20", "40", "41"].map((m) =>
      accident("2027-01-01T00:" + m),
    ),
  );
  assert.equal(w.matches.length, 3);
  assert.equal(w.matchedNaps, 1);
});
test("Ingen sluttid giver ingen beregnet opvågning, rettelse opdaterer tallet", () => {
  const a = accident("2027-01-01T00:20"),
    n = nap("2027-01-01T00:00");
  const w = week(n, a);
  assert.equal(w.open.length, 1);
  assert.equal(w.matches.length, 0);
  assert.equal(week({ ...n, end: sleep.end }, a).matches.length, 1);
});
test("Ude, andre uger og tomme uger giver ingen falske uheld", () => {
  assert.equal(
    week(
      { ...accident("2027-01-01T00:15"), detail: "Tur" },
      accident("2026-12-31T23:59"),
      accident("2027-01-08T00:00"),
    ).accidents.length,
    0,
  );
  assert.equal(week().naps.length, 0);
});
test("Samme uheld tæller én gang ved to nylige lure", () => {
  const last = nap("2027-01-01T00:11", "2027-01-01T00:18");
  const w = week(last, sleep, accident("2027-01-01T00:20"));
  assert.equal(w.matches.length, 1);
  assert.equal(w.matches[0].nap, last);
});
test("Syv datoer viser både tomme dage, åbne lure og uheld efter midnat", () => {
  const w = week(
    nap("2027-01-03T11:00"),
    nap("2027-01-01T22:30", "2027-01-01T23:58"),
    accident("2027-01-02T00:01"),
  );
  assert.equal(w.days.length, 7);
  assert.equal(w.days[6].naps.length, 1);
  assert.equal(w.days[5].accidents[0].nap?.end, "2027-01-01T23:58");
  assert.equal(w.days[4].open.length, 1);
  assert.equal(w.days[0].accidents.length, 0);
});
