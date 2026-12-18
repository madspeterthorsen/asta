import { exerciseText, guides, INFO, type LessonId } from "../astal/knowledge";
import {
  focusIds,
  personalize,
  type Data,
  type Feedback,
} from "../astal/model";
export const kinds = [
  "exercise",
  "guide",
  "program",
  "source",
  "behaviour",
  "development",
  "psychology",
  "safety",
  "progression",
] as const;
export type Doc = {
  kind: (typeof kinds)[number];
  title: string;
  intro?: string;
  topic?: string;
  category?: string;
  supplies?: string[];
  steps?: { title: string; body: string }[];
  sections?: string[][];
  duration?: number;
  note?: string;
  lessons?: string[];
  sources?: string[];
  url?: string;
  tags?: string[];
};
export type Entry = {
  slug: string;
  version: number;
  state: "live" | "archived" | "draft";
  doc: Doc;
  reviewer?: string;
};
export type PracticeLog = {
  slug: string;
  title: string;
  version: number;
  date: string;
  feedback: Feedback;
};
const str = (v: unknown): v is string =>
  typeof v === "string" && !!v.trim() && v.length <= 2500;
const list = (v: unknown): v is string[] =>
  Array.isArray(v) && v.length <= 60 && v.every(str);
export const slugOK = (s: string) =>
  /^[a-zA-Z][a-zA-Z0-9_-]{0,62}$/.test(s) && !(s in Object.prototype);
export function valid(d: Doc) {
  if (
    !d ||
    !kinds.includes(d.kind) ||
    !str(d.title) ||
    d.title.length > 150 ||
    !list(d.tags ?? []) ||
    !list(d.sources ?? [])
  )
    return false;
  if (d.kind === "source")
    return str(d.url) && /^https:\/\/[\w.-]+\.[a-z]+(\/[^\s]*)?$/i.test(d.url);
  if (d.kind === "program")
    return (
      list(d.lessons) &&
      d.lessons.length > 0 &&
      new Set(d.lessons).size === d.lessons.length
    );
  if (!str(d.intro)) return false;
  if (d.kind === "exercise")
    return (
      str(d.topic) &&
      Number.isInteger(d.duration) &&
      d.duration! > 0 &&
      d.duration! <= 60 &&
      list(d.supplies) &&
      str(d.note) &&
      Array.isArray(d.steps) &&
      d.steps.length > 0 &&
      d.steps.length <= 25 &&
      d.steps.every((s) => str(s?.title) && str(s?.body))
    );
  return (
    Array.isArray(d.sections) &&
    d.sections.length > 0 &&
    d.sections.every((s) => list(s) && s.length === 2)
  );
}
export function parseLibrary(v: unknown): Entry[] {
  if (
    !Array.isArray(v) ||
    !v.every(
      (x) =>
        x &&
        typeof x.slug === "string" &&
        slugOK(x.slug) &&
        Number.isInteger(x.version) &&
        x.version > 0 &&
        (x.state === "archived" || (x.state === "live" && valid(x.doc))),
    )
  )
    throw Error("Ugyldig udgave");
  return v.filter((r) => r.state === "live");
}
export const builtin = (s: string) =>
  Object.hasOwn(INFO, s) ||
  (s.startsWith("guide-") && Object.hasOwn(guides, s.slice(6)));
export const fallback: Entry[] = [
  ...Object.entries(exerciseText).map(([slug, doc]) => ({
    slug,
    version: 1,
    state: "live" as const,
    doc: { ...doc, kind: "exercise" as const },
  })),
  ...Object.entries(guides).map(([key, doc]) => ({
    slug: "guide-" + key,
    version: 1,
    state: "live" as const,
    doc: { ...doc, kind: "guide" as const },
  })),
];
export async function fetchLibrary(
  url: string,
  key: string,
  signal: AbortSignal,
  send: typeof fetch = fetch,
) {
  const res = await send(url + "/rest/v1/rpc/asta_library", {
    headers: { apikey: key },
    signal,
  });
  if (!res.ok) throw Error("Bibliotek utilgængeligt");
  return parseLibrary(await res.json());
}
const words = (s: string) =>
  s
    .toLowerCase()
    .match(/[a-zæøå0-9]+/g)
    ?.filter(
      (w) =>
        w.length >= 3 &&
        ![
          "jeg",
          "min",
          "hun",
          "den",
          "med",
          "hvad",
          "hvordan",
          "kan",
          "ikke",
          "asta",
          "skal",
          "eller",
          "hvorfor",
          "hvalp",
          "hund",
          "det",
          "til",
          "der",
          "ved",
          "har",
          "han",
          "for",
          "når",
          "som",
          "vil",
          "sig",
          "lidt",
          "hvis",
          "fra",
          "din",
          "gør",
        ].includes(w),
    ) ?? [];
export function passages(d: Doc): string[][] {
  if (d.kind === "exercise") return d.steps!.map((s) => [s.title, s.body]);
  return d.sections ?? [];
}
export function retrieve(rows: Entry[], question: string, hint?: string) {
  const keys = [...new Set(words(question))];
  const rank = (s: string) => {
    const terms = words(s);
    return keys.reduce(
      (n, k) =>
        n +
        (terms.some((w) => w === k)
          ? 3
          : terms.some((w) => k.length >= 4 && w.slice(0, 4) === k.slice(0, 4))
            ? 2
            : 0),
      0,
    );
  };
  return rows
    .flatMap((r) => {
      const topic = rank(
        [r.doc.title, r.doc.topic, r.doc.category, ...(r.doc.tags ?? [])].join(
          " ",
        ),
      );
      return passages(r.doc).map(([head, text], i) => ({
        slug: r.slug,
        version: r.version,
        title: r.doc.title,
        head,
        text,
        step: i,
        score:
          topic * 2 + rank(head) * 2 + rank(text) + (r.slug === hint ? 2 : 0),
      }));
    })
    .filter((x) => x.score >= 3)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}
export function localAnswer(rows: Entry[], q: string, d: Data) {
  const hit = retrieve(rows, q)[0];
  if (!hit || hit.score < 6) return;
  const doc = rows.find((x) => x.slug === hit.slug)!.doc;
  const text = doc.kind === "exercise" ? doc.steps![0].body : hit.text;
  return {
    text: personalize(text, d.profile),
    reference: personalize(hit.title, d.profile) + " · v" + hit.version,
  };
}
export function options(rows: Entry[], d: Data) {
  const focus = focusIds(d.profile);
  const log = (slug: string) =>
    Object.hasOwn(INFO, slug)
      ? d.completed.filter((c) => c.id === slug)
      : (d.libraryLog ?? []).filter((c) => c.slug === slug);
  return rows
    .filter((x) => x.doc.kind === "program")
    .flatMap((p) => {
      const lessons = p.doc.lessons!.map((s) =>
        rows.find((r) => r.slug === s && r.doc.kind === "exercise"),
      );
      if (lessons.some((x) => !x)) return [];
      const next = lessons.find(
        (x) => log(x!.slug).at(-1)?.feedback !== "easy",
      );
      const relevant = lessons.some(
        (l) =>
          focus.includes(l!.slug as LessonId) ||
          l!.doc.tags?.some((t) => d.profile.topics.includes(t)),
      );
      const last = next && log(next.slug).at(-1);
      return [
        {
          p,
          next,
          last,
          relevant,
          done: lessons.filter((x) => log(x!.slug).at(-1)?.feedback === "easy")
            .length,
          score:
            (next ? 10 : 0) +
            (relevant ? 4 : 0) +
            (last?.feedback === "hard" ? 2 : 0),
        },
      ];
    })
    .sort((a, b) => b.score - a.score);
}
export function articleMap<T extends Record<string, { image: number }>>(
  base: T,
  library: Entry[],
): T {
  const articles = { ...base };
  for (const row of library) {
    const id = row.slug.slice(6);
    if (
      row.doc.kind === "guide" &&
      row.slug.startsWith("guide-") &&
      Object.hasOwn(base, id)
    )
      Object.assign(articles, {
        [id]: { ...base[id], ...row.doc, image: base[id].image },
      });
  }
  return articles;
}
export function ground(
  rows: Entry[],
  q: string,
  d: Data,
  reply: import("../chat/advisor").Advice,
): import("../chat/advisor").Advice {
  if (reply.referenceId === "viden-mad") return reply;
  // Keep the advisor's safety and context decisions. Substitute only an exact
  // match for the original passage, preserving e.g. a "hard last time" prefix.
  if (reply.kind === "guide" && !reply.focus?.whiningOnDeparture) {
    for (const id of [
      reply.exercise,
      reply.article && "guide-" + reply.article,
    ]) {
      if (!id) continue;
      const origin = fallback.find((x) => x.slug === id),
        live = rows.find((x) => x.slug === id);
      if (!origin || !live) continue;
      const parts = passages(origin.doc);
      const index = parts.findIndex(([, s]) =>
        reply.text.endsWith(personalize(s, d.profile)),
      );
      if (index < 0) continue;
      const passage = passages(live.doc)[index];
      if (!passage) continue;
      const before = personalize(parts[index][1], d.profile);
      return {
        ...reply,
        text:
          reply.text.slice(0, -before.length) +
          personalize(passage[1], d.profile),
        referenceId: id,
        reference:
          personalize(live.doc.title, d.profile) + " · v" + live.version,
      };
    }
  }
  if (
    (reply.kind !== "clarify" && reply.kind !== "guide") ||
    reply.focus?.whiningOnDeparture ||
    reply.focus?.step !== undefined
  )
    return reply;
  const hit = retrieve(rows, q)[0];
  if (!hit || hit.score < 6) return reply;
  const r = rows.find((x) => x.slug === hit.slug)!;
  if (reply.kind === "clarify" && builtin(hit.slug) && hit.score < 9)
    return reply;
  if (
    reply.kind === "guide" &&
    builtin(hit.slug) &&
    (hit.version === 1 || hit.slug !== "guide-" + reply.article)
  )
    return reply;
  if (
    reply.kind === "guide" &&
    d.completed.filter((x) => x.id === reply.exercise).at(-1)?.feedback ===
      "hard"
  )
    return reply;
  if (r.doc.kind === "exercise" && !d.profile.home) return reply;
  const answer = localAnswer(rows, q, d);
  if (!answer) return reply;
  return {
    kind: "guide",
    text: answer.text,
    reference: answer.reference,
    referenceId: r.slug,
    focus: reply.focus,
    ...(builtin(r.slug)
      ? {
          article:
            r.doc.kind === "guide"
              ? (r.slug.slice(6) as keyof typeof guides)
              : reply.article,
          exercise:
            r.doc.kind === "exercise" ? (r.slug as LessonId) : reply.exercise,
        }
      : {}),
  };
}
