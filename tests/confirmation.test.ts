import { test } from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { createContext, runInContext } from "node:vm";
import { supabase } from "../src/features/account/supabase";

test("bekræftelsessiden fjerner fragmentet og skelner mellem succes, fejl og et direkte besøg", () => {
  const html = readFileSync("public/bekraeftet.html", "utf8");
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 2);
  for (const [hash, search, expected] of [
    ["#access_token=example&type=signup", "", "Din mail er bekræftet"],
    ["#error=access_denied&error_code=otp_expired", "", "Linket virkede ikke"],
    [
      "#access_token=example&type=signup",
      "?error=denied",
      "Linket virkede ikke",
    ],
    ["", "", "Tilbage til Asta"],
    ["#access_token=example&type=recovery", "", "Tilbage til Asta"],
  ]) {
    const title = { textContent: "Tilbage til Asta" };
    const body = { textContent: "" };
    const paths: string[] = [];
    const scope = createContext({
      URLSearchParams,
      location: { hash, search, pathname: "/bekraeftet.html" },
      history: {
        replaceState: (_state: unknown, _name: string, url: string) =>
          paths.push(url),
      },
      document: {
        querySelector: (tag: string) => (tag === "h1" ? title : body),
      },
    });
    for (const script of scripts) runInContext(script[1], scope);
    assert.deepEqual(paths, ["/bekraeftet.html"]);
    assert.equal(title.textContent, expected);
    assert.doesNotMatch(body.textContent, /example/);
  }
});
test("mail som ikke er på testholdet giver en forklaring og mulighed for gæst", async () => {
  const api = supabase(
    { url: "https://test.supabase.co", key: "sb_publishable_test" },
    async () =>
      new Response(
        JSON.stringify({ error_code: "email_address_not_authorized" }),
        { status: 403 },
      ),
  );
  await assert.rejects(
    api.authenticate("signup", "test@example.invalid", "temporary"),
    /testhold.+gæst/,
  );
});
