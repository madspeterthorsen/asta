import { semanticIndex, openAIEmbed } from "./semantic";
import { createHandler } from "./answer";
declare const Deno: {
  env: { get: (k: string) => string | undefined };
  serve: (fn: (r: Request) => Promise<Response>) => unknown;
};
Deno.serve(
  createHandler({
    library: true,
    index: semanticIndex(openAIEmbed(Deno.env.get("OPENAI_API_KEY") || "")),
    key: Deno.env.get("OPENAI_API_KEY"),
    model: Deno.env.get("OPENAI_MODEL"),
    supabaseUrl: Deno.env.get("SUPABASE_URL"),
    publishableKey: Deno.env.get("SUPABASE_ANON_KEY"),
  }),
);
