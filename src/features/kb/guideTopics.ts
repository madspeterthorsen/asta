import { builtin, type Doc, type Entry } from "./library";
import type { ArticleId } from "../astal/knowledge";

export const categoryIcons = {
  Udvalgte: "spark",
  Træning: "target",
  Adfærd: "paw",
  Hverdagen: "home",
  "Sund udvikling": "sprout",
  Socialisering: "friends",
  Gåture: "trail",
  Mad: "food",
  "Søvn & ro": "moon",
} as const;
export type Category = keyof typeof categoryIcons;
type Topic = Exclude<Category, "Udvalgte">;

// Some knowledge-bank articles have a kind and tags, but no category.
const byTopic: Record<Topic, string[]> = {
  Træning: [
    "mark",
    "valg",
    "generalisering",
    "navn",
    "kald",
    "plan",
    "ro",
    "line",
  ],
  Adfærd: [
    "tegn",
    "frygt",
    "frustration",
    "bid",
    "leg",
    "ting",
    "vaner",
    "straf",
    "piver",
    "lyde",
    "mad",
  ],
  Hverdagen: [
    "ankomst",
    "alene",
    "kamera",
    "piver",
    "ren",
    "rytme",
    "poter",
    "pels",
    "cafe",
  ],
  "Sund udvikling": [
    "ung",
    "miljoe",
    "soevn",
    "hvile",
    "poter",
    "pels",
    "nat1",
    "nat2",
  ],
  Socialisering: ["miljoe", "by", "gaester", "hunde", "lyde", "cafe"],
  Gåture: ["line", "by", "kald", "hunde", "generalisering"],
  Mad: ["mad", "valg"],
  "Søvn & ro": ["nat1", "nat2", "soevn", "hvile", "ro", "cafe"],
};
const topics = Object.keys(byTopic) as Topic[];
const fallback: Partial<Record<Doc["kind"], Topic>> = {
  development: "Sund udvikling",
  progression: "Træning",
  psychology: "Adfærd",
  behaviour: "Adfærd",
  safety: "Hverdagen",
  exercise: "Træning",
  program: "Træning",
};
export function guideTopics({
  slug,
  doc,
}: Pick<Entry, "slug" | "doc">): Topic[] {
  const names = topics.filter((t) => doc.category === t || doc.topic === t);
  const related = topics.filter((t) =>
    byTopic[t].some((s) => slug === "viden-" + s),
  );
  if (slug === "viden-line") names.push("Gåture");
  if (slug === "viden-ro") names.push("Søvn & ro");
  const result = [...new Set([...names, ...related])];
  return result.length ? result : [fallback[doc.kind] ?? "Hverdagen"];
}
const symbols: Record<string, string> = {
  leash: "trail",
  settle: "moon",
  recall: "sound",
  name: "target",
  meal: "food",
  bitework: "bone",
  handling: "paw",
  arrival: "home",
  firstNight: "moon",
  biting: "bone",
  walks: "trail",
  alone: "door",
  feeding: "food",
  toilet: "water",
  rest: "moon",
  socialization: "friends",
  ankomst: "home",
  nat1: "moon",
  nat2: "moon",
  soevn: "moon",
  hvile: "moon",
  miljoe: "sprout",
  by: "trail",
  gaester: "friends",
  hunde: "paw",
  lyde: "sound",
  ung: "sprout",
  tegn: "eye",
  frygt: "heart",
  frustration: "paw",
  bid: "bone",
  leg: "bone",
  mad: "food",
  ting: "paw",
  poter: "paw",
  pels: "heart",
  mark: "target",
  valg: "food",
  vaner: "plan",
  straf: "heart",
  generalisering: "explore",
  navn: "sound",
  kald: "sound",
  line: "trail",
  ro: "moon",
  cafe: "friends",
  alene: "door",
  kamera: "eye",
  piver: "door",
  ren: "water",
  rytme: "clock",
  plan: "plan",
};
export function guideIcon(slug: string, category?: string) {
  const key = slug.replace(/^(viden|guide)-/, "");
  if (Object.hasOwn(symbols, key)) return symbols[key];
  return category && Object.hasOwn(categoryIcons, category)
    ? categoryIcons[category as Category]
    : "book";
}
export function matchesLibrary(r: Entry, q: string, category: string) {
  const d = r.doc;
  if (builtin(r.slug) || d.kind === "source" || r.state !== "live")
    return false;
  const labels = guideTopics(r);
  return (
    (category === "Alle" ||
      labels.some((t) => t === category) ||
      (category === "Træning" &&
        (d.kind === "exercise" || d.kind === "program"))) &&
    [d.title, d.topic, d.category, d.intro, ...labels, ...(d.tags ?? [])]
      .join(" ")
      .toLowerCase()
      .includes(q)
  );
}

const picks = [
  ["viden-ankomst", "arrival"],
  ["viden-line", "walks"],
  ["viden-ro", "rest"],
] as const satisfies readonly (readonly [string, ArticleId])[];
export function featuredGuides(rows: Entry[]) {
  return picks.map(([slug, id]) => {
    const row = rows.find(
      (r) =>
        r.slug === slug &&
        r.state === "live" &&
        !["source", "program", "exercise"].includes(r.doc.kind),
    );
    return { row, id };
  });
}
