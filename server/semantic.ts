import { passages, retrieve, type Entry } from "../src/features/kb/library";
export const model = "text-embedding-3-small";
export const dimensions = 512;
type Hit = ReturnType<typeof retrieve>[number];
type Embed = (texts: string[], signal: AbortSignal) => Promise<number[][]>;
export function openAIEmbed(key: string, send: typeof fetch = fetch): Embed {
  return async (input, signal) => {
    const r = await send("https://api.openai.com/v1/embeddings", {
      method: "POST",
      signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + key,
      },
      body: JSON.stringify({
        input,
        model,
        dimensions,
        encoding_format: "float",
      }),
    });
    if (!r.ok) throw Error("embeddings " + r.status);
    const rows = (await r.json()).data;
    if (!Array.isArray(rows) || rows.length !== input.length)
      throw Error("batch");
    return rows
      .sort((a, b) => a.index - b.index)
      .map((v, i) => {
        if (
          v.index !== i ||
          !Array.isArray(v.embedding) ||
          v.embedding.length !== dimensions ||
          !v.embedding.every(Number.isFinite)
        )
          throw Error("vector");
        return v.embedding as number[];
      });
  };
}
function unit(a: number[]) {
  const length = Math.hypot(...a);
  if (!length || !Number.isFinite(length)) throw Error("norm");
  return a.map((x) => x / length);
}
export function fragments(rows: Entry[]) {
  return rows
    .filter((r) => r.state === "live")
    .flatMap(({ slug, version, doc }) =>
      passages(doc).map(([head, text], step) => ({
        slug,
        version,
        title: doc.title,
        head,
        text,
        step,
        input: [doc.title, head, ...(doc.tags ?? []), text]
          .join(" · ")
          .slice(0, 3500),
      })),
    );
}
// Normalize everyday Danish before ranking. Keep the original question for generation.
export function expand(q: string) {
  const synonyms: [RegExp, string][] = [
    [
      /jeans|bukser|bukseben|snørebånd|buksekant|buksebenet|ærmer/i,
      "hvalpebid bider i bukseben",
    ],
    [
      /fødder|fødderne|tørre.{0,12}pote|potetørring/i,
      "poter tørring håndtering",
    ],
    [/hiver|slæber mig|stram line|trækker af sted/i, "trækker snor løs line"],
    [/stivner|helt stiv|knurrer|vogter/i, "stivner ressourceforsvar"],
    [/tornad|aftenræs|racer rundt/i, "zoomies overtræt"],
    [/\bae\b|aer hende|klappe den|kæle med/i, "fremmede klappe gæster"],
    [/\bkam(men)?\b|frisere|børste/i, "pelspleje børste kam"],
    [/råber|råbe|skælde|skældud/i, "skælde ud straf"],
    [/vandpyt|sø på gulv|tissetår/i, "tisser uheld renlighed"],
  ];
  return [q, ...synonyms.filter(([re]) => re.test(q)).map(([, s]) => s)].join(
    " ",
  );
}
export function semanticIndex(embed: Embed) {
  // Only published material is cached. Never retain a query or a dog profile.
  let cache = new Map<string, number[]>(),
    pending: Promise<void> | undefined;
  async function warm(rows: Entry[]) {
    if (pending) await pending;
    const keys = [...new Set(fragments(rows).map((x) => x.input))];
    const missing = keys.filter((k) => !cache.has(k));
    if (!missing.length && cache.size === keys.length) return;
    if (pending) return pending;
    pending = (async () => {
      const next = new Map<string, number[]>();
      for (const k of keys) if (cache.has(k)) next.set(k, cache.get(k)!);
      for (let i = 0; i < missing.length; i += 64) {
        const batch = missing.slice(i, i + 64);
        const vectors = await embed(batch, AbortSignal.timeout(25000));
        batch.forEach((s, j) => next.set(s, unit(vectors[j])));
      }
      cache = next;
    })();
    try {
      await pending;
    } finally {
      pending = undefined;
    }
  }
  async function search(
    rows: Entry[],
    q: string,
    hint: string | undefined,
    signal: AbortSignal,
  ) {
    const live = rows.filter((x) => x.state === "live");
    const enriched = expand(q);
    const lexical = retrieve(live, enriched, hint);
    try {
      const parts = fragments(live);
      if (!parts.length || signal.aborted) throw Error("skip");
      const need = parts.some((x) => !cache.has(x.input));
      if (need) void warm(live).catch(() => {});
      const budget = AbortSignal.any([signal, AbortSignal.timeout(4500)]);
      const [v] = await embed([enriched], budget);
      if (need && pending)
        await Promise.race([
          pending,
          new Promise<void>((_, reject) => {
            if (budget.aborted) reject(Error("timeout"));
            else
              budget.addEventListener("abort", () => reject(Error("timeout")), {
                once: true,
              });
          }),
        ]);
      const query = unit(v);
      const hits: Hit[] = [];
      for (const { input, ...p } of parts) {
        const vector = cache.get(input);
        if (!vector) throw Error("index");
        const cosine = vector.reduce((n, x, i) => n + x * query[i], 0);
        const match = lexical.find(
          (x) => x.slug === p.slug && x.step === p.step,
        );
        if (cosine < 0.4 && (!match || match.score < 6)) continue;
        hits.push({
          ...p,
          score:
            cosine +
            Math.min(match?.score ?? 0, 18) * 0.006 +
            (p.slug === hint ? 0.035 : 0),
        });
      }
      return {
        method: "hybrid",
        hits: hits
          .sort((a, b) => b.score - a.score)
          .filter(
            (x, i, a) =>
              x.score >= a[0].score - 0.09 &&
              a.findIndex((y) => y.slug === x.slug) === i,
          )
          .slice(0, 3),
      };
    } catch {
      return { method: "lexical", hits: lexical };
    }
  }
  return { warm, search };
}
