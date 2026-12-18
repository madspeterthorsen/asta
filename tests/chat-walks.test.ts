import { test } from "node:test";
import assert from "node:assert/strict";
import { initial, type EventItem } from "../src/features/astal/model";
import { advise } from "../src/features/chat/advisor";
const date = "2026-12-17";
const trip: EventItem = {
  kind: "toilet",
  at: "2026-12-16T23:55",
  key: "tur",
  detail: "Tur",
};
const pee = {
  ...trip,
  key: "tis",
  walkId: trip.key,
  detail: "Tisset",
  at: date + "T00:05",
};
const poo = { ...pee, key: "aff", detail: "Afføring", at: date + "T00:12" };
const accident = {
  ...trip,
  key: "uheld",
  detail: "Uheld inde",
  at: date + "T01:00",
};
const data = {
  ...initial(undefined, date),
  events: [pee, trip, poo, accident],
};
const ask = (q: string) => advise(data, date, q).text;
test("Chat tæller samlet tur på startdatoen, også efter midnat", () => {
  assert.match(ask("Hvor mange ture har vi gået?"), /1 tur /);
  assert.match(ask("Hvor mange gåture i dag?"), /0 ture i dag/);
  assert.match(ask("Hvor mange ture i går?"), /1 tur i går/);
  assert.match(ask("Hvor mange dage har vi været ude?"), /ture på 1 dag /);
  assert.match(
    ask("Hvor mange gange har vi været ude de sidste syv dage?"),
    /1 tur de seneste syv dage/,
  );
});
test("Chat bevarer tidspunkter for turens enkelte hændelser og forklarer tilføjelse", () => {
  assert.match(ask("Hvornår tissede hun sidst?"), /00:05/);
  assert.match(ask("Hvornår var vi sidst ude?"), /00:12/);
  assert.match(ask("Hvornår var vi sidst ude i går?"), /23:55/);
  assert.match(ask("Hvornår var sidste uheld?"), /01:00/);
  assert.match(
    ask("Hvordan registrerer jeg flere ting på samme tur?"),
    /Føj til tur/,
  );
});
