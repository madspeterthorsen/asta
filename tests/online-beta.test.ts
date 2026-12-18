import { test } from "node:test";
import assert from "node:assert/strict";
import {
  betaTarget,
  createPayload,
  readReply,
} from "../src/features/chat/transport";
import { betaDog } from "../src/features/account/beta";
import { today } from "../src/features/astal/model";
import { createHandler } from "../server/answer";
test("Beta bruger HTTPS og offentlig projektnøgle uden Mac eller konto", async () => {
  const key = "sb_publishable_example";
  const t = betaTarget({ url: "https://asta.supabase.co", key });
  assert.equal(t?.url, "https://asta.supabase.co/functions/v1/asta-beta-chat");
  assert.deepEqual(await t?.auth?.(), { apikey: key });
  assert.equal(t?.guest, true);
  assert.equal(betaTarget({ url: "http://192.168.0.2", key }), null);
  assert.equal(
    betaTarget({ url: "https://asta.supabase.co", key: "sb_secret_example" }),
    null,
  );
});
test("Ingen OpenAI-kald uden ledig kvote. Opfølgninger bruger profil og historik", async () => {
  let remaining = 1,
    calls = 0;
  const handler = createHandler({
    key: "test",
    betaReserve: async () => remaining-- > 0,
    send: async (url, params) => {
      calls++;
      assert.equal(url, "https://api.openai.com/v1/responses");
      const data = JSON.parse(JSON.parse(String(params?.body)).input);
      assert.equal(data.hvalp.navn, "Luna");
      assert.equal(data.tidligereBeskeder[0].q, "Hej");
      assert.equal(data.spørgsmål, "Hvad");
      return new Response(
        'data: {"type":"response.output_text.delta","delta":"Luna"}\n\ndata: {"type":"response.completed"}\n\n',
      );
    },
  });
  const request = () =>
    new Request("https://asta.supabase.co/functions/v1/asta-beta-chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        createPayload(
          {
            question: "Hvad",
            history: [{ q: "Hej", a: "Hej med dig" }],
            date: today(),
          },
          true,
          betaDog(),
          0,
        ),
      ),
    });
  assert.equal(await readReply(await handler(request()), () => {}), "Luna");
  assert.equal((await handler(request())).status, 429);
  assert.equal(calls, 1);
});
