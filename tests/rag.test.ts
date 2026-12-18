import { test } from "node:test";
import assert from "node:assert/strict";
import { semanticIndex, fragments } from "../server/semantic";
import { parseLibrary, ground, type Entry } from "../src/features/kb/library";
import { advise } from "../src/features/chat/advisor";
import { betaDog } from "../src/features/account/beta";
import { today } from "../src/features/astal/model";
import { readReply } from "../src/features/chat/transport";
const rows = parseLibrary(
  require("../admin/knowledge/articles.json").map((x: any) => ({
    ...x,
    version: 1,
    state: "live",
  })),
);
test("36 kildebelagte artikler, ingen kladder i indekset", () => {
  const refs = require("../admin/knowledge/sources.json").map(
    (x: any) => x.slug,
  );
  assert.equal(rows.length, 36);
  for (const r of rows) assert(r.doc.sources?.every((s) => refs.includes(s)));
  assert.equal(fragments([...rows, { ...rows[0], state: "draft" }]).length, 72);
});
test("Vektorsøgning finder andet ordvalg og opdaterer kun ændrede tekster", async () => {
  const calls: string[][] = [];
  const index = semanticIndex(async (texts) => {
    calls.push(texts);
    return texts.map((s) =>
      s.includes("tænder") || s === "hapse" ? [1, 0] : [0, 1],
    );
  });
  const data: Entry[] = [
    {
      slug: "test",
      state: "live",
      version: 1,
      doc: {
        kind: "behaviour",
        title: "Leg",
        sections: [
          ["A", "tænder"],
          ["B", "hvile"],
        ],
      },
    },
  ];
  await index.warm(data);
  await index.warm(data);
  const result = await index.search(
    data,
    "hapse",
    undefined,
    new AbortController().signal,
  );
  assert.equal(result.method, "hybrid");
  assert.equal(result.hits[0].head, "A");
  data[0].doc.sections![1][1] = "pause";
  await index.warm(data);
  assert.deepEqual(
    calls.map((x) => x.length),
    [2, 1, 1],
  );
});
test("Ord virker ved API-fejl, og arkiverede opslag kan ikke findes", async () => {
  const index = semanticIndex(async () => {
    throw Error("offline");
  });
  const reply = await index.search(
    [...rows, { ...rows[0], slug: "skjult", state: "archived" }],
    "støvsugeren",
    undefined,
    new AbortController().signal,
  );
  assert.equal(reply.method, "lexical");
  assert.equal(reply.hits[0].slug, "viden-lyde");
});
test("En knurren ved skålen giver ingen almindelig madøvelse", () => {
  const d = betaDog(),
    q = "Luna knurrer når jeg tager madskålen";
  const a = ground(rows, q, d, advise(d, today(), q));
  assert.equal(a.exercise, undefined);
  assert.equal(a.referenceId, "viden-mad");
});
test("Klienten læser reference ved et fuldstændigt svar", async () => {
  let slug = "";
  assert.equal(
    await readReply(
      new Response(
        '{"delta":"Svar"}\n{"done":true,"source":{"slug":"viden-ro","title":"Ro","version":2}}',
      ),
      () => {},
      (s) => (slug = s.slug),
    ),
    "Svar",
  );
  assert.equal(slug, "viden-ro");
});
