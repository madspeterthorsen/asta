import test from "node:test";
import assert from "node:assert/strict";
import { initial } from "../src/features/astal/model";
import {
  dayActivity,
  sectionState,
  saveMemory,
  type DashboardSession,
} from "../src/features/astal/dashboardSession";

const date = "2026-12-17";
test("Minde og søgninger følger hver sin fane ved genåbning", () => {
  const session: DashboardSession = {};
  sectionState(session, "memory").patch({ note: "Ved porten", edit: true });
  sectionState(session, "journeySearch").patch({
    filter: "moment",
    query: "gården",
    oldest: true,
    limit: 10,
  });
  sectionState(session, "progressSearch").patch({
    filter: "note",
    author: "Emil",
  });
  assert.equal(sectionState(session, "memory").read().note, "Ved porten");
  assert.equal(sectionState(session, "journeySearch").read().query, "gården");
  assert.equal(sectionState(session, "journeySearch").read().author, "");
  assert.equal(sectionState(session, "progressSearch").read().query, null);
  assert.equal(sectionState({}, "memory").read().note, "");
});
test("Gemmefejl bevarer mindet, hurtig gentagelse gemmer kun én gang", async () => {
  const session: DashboardSession = {};
  let data = initial();
  sectionState(session, "memory").patch({ note: "Ved porten", edit: true });
  await saveMemory(session, date, async () => false);
  assert.equal(sectionState(session, "memory").read().note, "Ved porten");
  await Promise.all(
    [1, 2].map(() =>
      saveMemory(session, date, async (fn) => {
        data = fn(data);
        return true;
      }),
    ),
  );
  assert.deepEqual(data.moments, [{ date, title: "Ved porten" }]);
  assert.equal(sectionState(session, "memory").read().note, "");
  assert.equal(sectionState(session, "memory").read().edit, false);
});
test("Et afbrudt forsøg er synligt på datoen, men tæller ikke som en gennemførelse", () => {
  const attempt = {
    id: "name" as const,
    date,
    step: 1,
    level: 0,
    place: "Gård",
    note: "",
    at: date + "T10:00",
  };
  const data = {
    ...initial(),
    stopped: [attempt],
    drafts: {
      name: { ...attempt, date: "2026-12-16", at: "2026-12-16T10:00" },
    },
  };
  assert.equal(dayActivity(data, date, 0).summary, "1 afbrudt");
  assert.equal(
    dayActivity(data, "2026-12-16", 2).summary,
    "2 gennemførte · 1 kladde",
  );
  assert.equal(
    dayActivity(data, "2026-12-15", 0).summary,
    "Ingen træning registreret",
  );
});
