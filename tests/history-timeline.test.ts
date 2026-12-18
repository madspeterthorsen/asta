import test from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  blankProfile,
  recordTraining,
} from "../src/features/astal/model";
import { searchHistory } from "../src/features/astal/historySearch";
const day = "2026-12-16";
test("Otto kan findes på tværs af dagbog, rute, kladde, afbrudt træning og minde", () => {
  const data = initial(blankProfile(day), day);
  const walk = {
    kind: "toilet" as const,
    at: day + "T13:00",
    detail: "Tur",
    key: "tur",
    route: "Ottos sti",
  };
  data.events = [
    walk,
    { kind: "note", at: day + "T14:00", detail: "Otto sov", key: "note" },
  ];
  const draft = {
    id: "name" as const,
    at: day + "T12:00",
    date: day,
    place: "Have",
    step: 0,
    note: "Otto",
    level: 1,
  };
  data.drafts = { name: draft };
  data.stopped = [{ ...draft, at: day + "T10:00" }];
  data.moments = [{ date: "2026-11-02", title: "Otto ankom" }];
  assert.deepEqual(
    searchHistory(data, "Otto").map((r) => r.status || r.label),
    ["Dagbogsnote", "Gåtur", "Kladde", "Afbrudt", "Minde"],
  );
  assert.equal(searchHistory(data, "Otto kladde")[0].time, "12:00");
  assert.equal(searchHistory(data, "", "all").length, 5);
  assert.equal(searchHistory(data, "", "easy").length, 0);
});
test("Gik godt viser kun Let og kan kombineres med et søgeord", () => {
  const data = recordTraining(
    initial(blankProfile(day), day),
    "name",
    "easy",
    day,
    { note: "Otto" },
  );
  data.completed.push(
    { ...data.completed[0], feedback: "hard" },
    { ...data.completed[0], feedback: null },
  );
  assert.equal(searchHistory(data, "gennemført").length, 3);
  const rows = searchHistory(data, "otto", "easy");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].status, "Gennemført");
  assert.equal(rows[0].rating, "Let");
  assert.equal(searchHistory(data, "park", "easy").length, 0);
});

test("Ture uden rute findes, uheld tæller ikke som ture", () => {
  const data = initial(blankProfile(day), day);
  data.events = ["Tur", "Uheld inde"].map((detail, i) => ({
    kind: "toilet",
    at: day + "T13:00",
    detail,
    key: String(i),
  }));
  assert.equal(searchHistory(data, "gåtur").length, 1);
});
