import { test } from "node:test";
import assert from "node:assert/strict";
import {
  callbackCode,
  callback,
  attachPending,
  readPending,
} from "../src/features/account/registration";
import {
  supabase,
  Reauthenticate,
  type Account,
} from "../src/features/account/supabase";
import { initial, blankProfile } from "../src/features/astal/model";
const data = initial({ ...blankProfile(), name: "Milo" });
const email = "owner@example.invalid",
  pending = { data, email };
const cfg = {
  url: "https://test.supabase.co",
  key: "sb_publishable_fake",
  redirect: callback,
  requireVerified: true,
};
const session = {
  access_token: "access",
  refresh_token: "rotation",
  expires_in: 3600,
  user: { id: "verified", email, email_confirmed_at: "2026-12-17T10:00:00Z" },
};
test("Onboarding overlever genstart uden adgangskode og uden brugeroprettelse", () => {
  assert.deepEqual(readPending(JSON.stringify(pending)), pending);
  assert.throws(() => readPending('{"email":""}'));
  assert.equal(readPending(null), null);
});
test("Mailflow med PKCE sender ingen hundedata ved tilmelding og gemmer først efter bekræftelse", async () => {
  const paths: string[] = [],
    tokens: (string | null)[] = [];
  const client = supabase(
    {
      ...cfg,
      persist: async (v) => {
        tokens.push(v);
      },
    },
    async (path, init) => {
      const url = new URL(String(path));
      paths.push(url.pathname);
      const body = JSON.parse(String(init?.body || "{}"));
      if (url.pathname.endsWith("/signup")) {
        assert.equal(url.searchParams.get("redirect_to"), callback);
        assert.deepEqual(Object.keys(body).sort(), [
          "code_challenge",
          "code_challenge_method",
          "email",
          "password",
        ]);
        assert.equal(body.code_challenge_method, "s256");
        return Response.json({ id: "verified" });
      }
      if (url.pathname.endsWith("/token")) {
        assert.equal(url.searchParams.get("grant_type"), "pkce");
        assert.equal(body.code_verifier, "test-verifier");
        return Response.json(session);
      }
      assert.equal(
        new Headers(init?.headers).get("authorization"),
        "Bearer access",
      );
      if (url.pathname.endsWith("asta_dogs")) return Response.json([]);
      assert.equal(body.p_data.profile.name, "Milo");
      assert.equal(body.p_revision, 0);
      assert.equal(body.p_dog_id, null);
      return Response.json({ id: "dog", revision: 1 });
    },
  );
  assert.equal(
    await client.authenticate("signup", email, "dummy-password", "challenge"),
    null,
  );
  assert.deepEqual(paths, ["/auth/v1/signup"]);
  assert.deepEqual(tokens, []);
  const account = await client.exchange(
    callbackCode("asta://bekraeftet?code=abcdef")!,
    "test-verifier",
  );
  assert.equal(await attachPending(account, pending), "created");
  assert.deepEqual(tokens, ["rotation"]);
  assert.deepEqual(paths, [
    "/auth/v1/signup",
    "/auth/v1/token",
    "/rest/v1/asta_dogs",
    "/rest/v1/rpc/asta_save",
  ]);
});
test("Afvis ubekræftet login, forkert returadresse og tom kode", async () => {
  const api = supabase(cfg, async () =>
    Response.json({ ...session, user: { email, id: "unverified" } }),
  );
  await assert.rejects(api.authenticate("login", email, "password"), /Bekræft/);
  for (const url of [
    "asta://bekraeftet.evil?code=abcdef",
    "https://example.invalid/?code=abcdef",
    "asta://bekraeftet?code=",
    "asta://bekraeftet#access_token=secret",
  ])
    assert.equal(callbackCode(url), null);
});
test("En anden konto og en eksisterende hund overskrives aldrig med svar fra onboarding", async () => {
  let reads = 0;
  const a = {
    email,
    load: async () => {
      reads++;
      return { id: "old", data, revision: 4 };
    },
    save: async () => {
      throw Error("Må ikke gemme");
    },
  } as unknown as Account;
  assert.equal(
    await attachPending(a, { ...pending, email: "other@example.invalid" }),
    "unrelated",
  );
  assert.equal(reads, 0);
  assert.equal(await attachPending(a, pending), "existing");
  assert.equal(reads, 1);
});
test("Genudsendelse, fornyelse og log ud uden gemt adgangskode", async () => {
  const tokens: (string | null)[] = [];
  const api = supabase(
    {
      ...cfg,
      persist: async (v) => {
        tokens.push(v);
      },
    },
    async (path, init) => {
      const url = new URL(String(path));
      if (url.pathname.endsWith("resend")) {
        assert.deepEqual(JSON.parse(String(init?.body)), {
          type: "signup",
          email,
        });
        assert.equal(url.searchParams.get("redirect_to"), callback);
        return Response.json({});
      }
      if (url.pathname.endsWith("logout"))
        return new Response(null, { status: 204 });
      assert.equal(url.searchParams.get("grant_type"), "refresh_token");
      return Response.json(session);
    },
  );
  await api.resend(email);
  const user = await api.resume("previous");
  await user.signOut();
  assert.deepEqual(tokens, ["rotation", null]);
  await assert.rejects(user.load(), Reauthenticate);
});
test("Ved afvist SMTP er der ingen vej uden om login", async () => {
  const client = supabase(cfg, async () =>
    Response.json(
      { error_code: "email_address_not_authorized" },
      { status: 403 },
    ),
  );
  await assert.rejects(
    client.authenticate("signup", email, "password"),
    /testhold\. Dine svar/,
  );
});
