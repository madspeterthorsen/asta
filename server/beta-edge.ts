import { semanticIndex, openAIEmbed } from "./semantic";
import { createHandler } from "./answer";
import {
  fallback,
  fetchLibrary,
  parseLibrary,
} from "../src/features/kb/library";
import starter from "../src/features/kb/starter.json";
declare const Deno: {
  env: { get: (name: string) => string | undefined };
  serve: (fn: (req: Request) => Promise<Response>) => unknown;
};
const env = (k: string) => Deno.env.get(k) || "";
const url = env("SUPABASE_URL"),
  key = env("ASTA_BETA_OPENAI_KEY"),
  service = env("SUPABASE_SERVICE_ROLE_KEY");
let docs = [...fallback, ...parseLibrary(starter)],
  refreshed = 0;
const index = semanticIndex(openAIEmbed(key));
const publicKey = env("ASTA_BETA_PUBLIC_KEY");
const handler = createHandler({
  key,
  index,
  currentLibrary: () => docs,
  timeout: 30000,
  betaReserve: async (signal) => {
    if (!service || !url) return false;
    const res = await fetch(url + "/rest/v1/rpc/asta_beta_reserve", {
      method: "POST",
      headers: {
        apikey: service,
        Authorization: "Bearer " + service,
        "content-type": "application/json",
      },
      body: "{}",
      signal,
    });
    if (!res.ok) throw Error("quota unavailable");
    if ((await res.json()) !== true) return false;
    if (Date.now() > refreshed + 300000) {
      try {
        const live = await fetchLibrary(
          url,
          publicKey,
          AbortSignal.timeout(3000),
        );
        if (live.length) {
          docs = live;
          refreshed = Date.now();
        }
      } catch {
        /* Bundled articles remain available if the library times out. */
      }
    }
    return true;
  },
});
Deno.serve(async (r) => {
  if (
    r.method !== "POST" ||
    r.headers.get("origin") ||
    !publicKey.startsWith("sb_publishable_") ||
    r.headers.get("apikey") !== publicKey
  )
    return new Response(null, { status: 403 });
  return handler(r);
});
