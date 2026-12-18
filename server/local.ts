import { semanticIndex, openAIEmbed } from "./semantic";
import { createServer } from "node:http";
import { Readable } from "node:stream";
import {
  fallback,
  fetchLibrary,
  parseLibrary,
} from "../src/features/kb/library";
import starter from "../src/features/kb/starter.json";
import { createHandler } from "./answer";
if (!process.env.OPENAI_API_KEY)
  throw Error(
    "Serveren mangler OPENAI_API_KEY. Astas lokale guider virker uden denne server.",
  );
// Refresh published training material independently of the response stream.
const index = semanticIndex(openAIEmbed(process.env.OPENAI_API_KEY));
let docs = [...fallback, ...parseLibrary(starter)];
async function refreshLibrary() {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return;
  try {
    const live = await fetchLibrary(url, key, AbortSignal.timeout(25000));
    if (!live.length) throw Error("Empty library");
    docs = live;
    void index
      .warm(live)
      .then(() => console.log("Asta · semantisk indeks klar"))
      .catch(() => console.warn("Asta · bruger ordsøgning"));
    console.log("Asta · Supabase ·", docs.length, "aktive opslag");
  } catch {
    console.warn("Asta · Beholder seneste vidensbank");
  }
}
void refreshLibrary();
setInterval(refreshLibrary, 300000).unref();
const handler = createHandler({
  index,
  currentLibrary: () => docs,
  key: process.env.OPENAI_API_KEY,
  model: process.env.OPENAI_MODEL,
  local: true,
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
  publishableKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
});
createServer(async (req, res) => {
  if (req.url !== "/chat") {
    res.writeHead(404).end();
    return;
  }
  const ac = new AbortController();
  res.on("close", () => ac.abort());
  try {
    const input = new Request("http://127.0.0.1:8787/chat", {
      method: req.method,
      headers: new Headers(req.headers as Record<string, string>),
      signal: ac.signal,
      ...(req.method === "POST"
        ? {
            body: Readable.toWeb(req) as ReadableStream<Uint8Array>,
            duplex: "half",
          }
        : {}),
    } as RequestInit);
    const output = await handler(input);
    res.writeHead(output.status, Object.fromEntries(output.headers.entries()));
    if (output.body)
      for await (const chunk of output.body as any) res.write(chunk);
    res.end();
  } catch {
    if (!res.headersSent) res.writeHead(502);
    res.end();
  }
}).listen(8787, "127.0.0.1", () =>
  console.log("Spørg Asta · lokal server på 127.0.0.1:8787"),
);
