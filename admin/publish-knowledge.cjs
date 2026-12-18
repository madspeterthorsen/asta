const fs = require("node:fs"),
  assert = require("node:assert/strict"),
  { valid, slugOK } = require("../src/features/kb/library.ts");
const {
  EXPO_PUBLIC_SUPABASE_URL: url,
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: apikey,
} = process.env;
assert.equal(url, "https://paukrcvhzimffrfylvdm.supabase.co");
const secret = fs.readFileSync("reviews/kb/editor.key", "utf8").trim();
const sources = require("./knowledge/sources.json");
const all = [
  ...sources,
  ...(process.argv.includes("--sources")
    ? []
    : require("./knowledge/articles.json")),
];
assert.equal(new Set(all.map((x) => x.slug)).size, all.length);
for (const { slug, doc } of all) {
  assert(slugOK(slug) && valid(doc), slug);
  if (doc.kind !== "source")
    assert(
      doc.sources.length &&
        doc.sources.every((id) => sources.some((x) => x.slug === id)),
      slug,
    );
}
async function rpc(entry = null) {
  const res = await fetch(url + "/rest/v1/rpc/asta_edit", {
    method: "POST",
    headers: { apikey, "content-type": "application/json" },
    body: JSON.stringify({ secret, entry }),
    signal: AbortSignal.timeout(45000),
  });
  if (!res.ok) throw Error("HTTP " + res.status + " " + entry?.slug);
  return res.json();
}
const latest = (rows, id) =>
  rows.filter((r) => r.slug === id).sort((a, b) => b.version - a.version)[0];
async function main() {
  const before = await rpc();
  const jobs = all.filter((x) => {
    const prev = latest(before, x.slug);
    if (!prev) return true;
    assert.deepEqual(prev.doc, x.doc);
    assert(["draft", "live"].includes(prev.state));
    return prev.state !== "live";
  });
  console.log("Nye poster", jobs.length);
  if (!process.argv.includes("--publish")) return;
  async function worker() {
    for (let x; (x = jobs.shift());) {
      let prev = latest(before, x.slug);
      if (!prev)
        prev = latest(await rpc({ ...x, state: "draft", version: 0 }), x.slug);
      assert.deepEqual(prev.doc, x.doc);
      const saved = latest(
        await rpc({
          ...x,
          state: "live",
          version: prev.version,
          reviewer:
            "OpenAI · kildekontrol til beta, ingen ekstern faglig godkendelse",
        }),
        x.slug,
      );
      assert.equal(saved.state, "live");
      assert.deepEqual(saved.doc, x.doc);
      console.log(saved.slug);
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
}
main().catch((e) => {
  console.error(e.message.slice(0, 200));
  process.exitCode = 1;
});
