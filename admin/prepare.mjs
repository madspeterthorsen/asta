import fs from "node:fs";
import { createHash } from "node:crypto";
import { exerciseText, guides } from "../src/features/astal/knowledge.ts";
const src = "dogs-trust",
  social = "avsab-social";
const docs = {
  [src]: {
    kind: "source",
    title: "Dogs Trust · Puppy 101",
    url: "https://www.dogstrust.org.uk/dog-advice/training/basics/puppy-training",
  },
  [social]: {
    kind: "source",
    title: "AVSAB · Puppy Socialization",
    url: "https://www.avsab.org/wp-content/uploads/2019/01/Puppy-Socialization-Position-Statement-FINAL.pdf",
  },
  ...Object.fromEntries(
    Object.entries(exerciseText).map(([k, v]) => [
      k,
      {
        ...v,
        kind: "exercise",
        sources: [k === "socialization" ? social : src],
      },
    ]),
  ),
  ...Object.fromEntries(
    Object.entries(guides).map(([k, v]) => [
      "guide-" + k,
      { ...v, kind: "guide", sources: [k === "socialization" ? social : src] },
    ]),
  ),
  "rolig-start": {
    title: "En rolig start",
    kind: "program",
    lessons: ["settle", "name", "handling"],
    sources: [src],
  },
  udenfor: {
    title: "Kontakt på turen",
    kind: "program",
    lessons: ["name", "leash", "recall"],
    sources: [src],
  },
  hverdagen: {
    title: "Hverdag med hvalp",
    kind: "program",
    lessons: ["toilet", "meal", "alone"],
    sources: [src],
  },
};
const secret = fs.readFileSync("reviews/kb/editor.key", "utf8").trim();
const hash = createHash("sha256").update(secret).digest("hex");
const seed = JSON.stringify(docs);
if (seed.includes("$asta$")) throw Error();
const sql =
  fs
    .readFileSync("supabase/migrations/202612170001_asta_library.sql", "utf8")
    .replace(/commit;\s*$/, "") +
  `insert into asta_editor.config values(true,decode('${hash}','hex'));
insert into asta_editor.revisions(slug,version,state,doc)
select key,1,'live',value from jsonb_each($asta$${seed}$asta$::jsonb);
select jsonb_array_length(public.asta_library()) as antal;
commit;`;
fs.writeFileSync("reviews/kb/verified.sql", sql);
