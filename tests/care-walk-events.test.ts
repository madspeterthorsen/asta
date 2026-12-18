import test from "node:test";
import assert from "node:assert/strict";
import { initial, type EventItem } from "../src/features/astal/model";
import { careSummary } from "../src/features/astal/careSummary";
const day = "2026-12-17";
const pee: EventItem = {
  kind: "toilet",
  at: day + "T09:10",
  detail: "Tisset",
  key: "a",
  by: "Nadia",
  route: "privat",
};
const poop: EventItem = {
  ...pee,
  at: day + "T09:11",
  detail: "Afføring",
  key: "b",
  walkId: "a",
  by: "Sara",
};
const view = (...events: EventItem[]) =>
  careSummary({ ...initial(undefined, day), events }, {});
test("Pasning samler tis og afføring uden at flytte tissetiden eller dele ruten", () => {
  const v = view(poop, pee);
  assert.equal(v.result, "Tisset og afføring");
  assert.equal(v.lastPee, pee.at);
  assert.equal(v.care[0].at, poop.at);
  assert.equal(v.care[0].by, "Sara");
  assert.doesNotMatch(JSON.stringify(v), /privat/);
});
test("Pasning skelner selvstændige ture i samme minut og ignorerer uheld", () => {
  const v = view(
    pee,
    { ...poop, walkId: undefined, at: pee.at },
    { ...poop, key: "c", detail: "Uheld inde", walkId: undefined },
  );
  assert.match(v.result!, /tis ikke registreret på denne tur/);
  assert.equal(v.lastPee, pee.at);
  assert.equal(v.care[0].at, pee.at);
});
test("Pasning angiver begge datoer for samme tur hen over midnat", () => {
  const v = view(
    { ...poop, at: "2026-12-16T23:58" },
    { ...pee, at: day + "T00:02" },
  );
  assert.match(v.result!, /Tisset og afføring.*16.12.2026 kl. 23:58/);
  assert.equal(v.lastPee, day + "T00:02");
  assert.equal(v.lastCare, v.lastPee);
  assert.equal(v.care[0].at, v.lastPee);
});
