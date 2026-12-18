import { test } from "node:test";
import assert from "node:assert/strict";
import { pairing } from "../src/features/chat/testflight";
test("TestFlight-parring accepterer kun privat lokal IP og tilfældig sessionskode", async () => {
  const code = "a".repeat(24);
  const pair = pairing("asta://chat-test/172.20.10.4/" + code);
  assert.equal(pair?.target.url, "http://172.20.10.4:8096/chat");
  assert.deepEqual(await pair?.target.auth?.(), { "X-Asta-Test": code });
  for (const ip of [
    "127.0.0.1",
    "169.254.169.254",
    "8.8.8.8",
    "192.168.1.999",
    "172.32.0.1",
    "10.00.0.1",
    "10.0.0.1@example.com",
  ])
    assert.equal(pairing("asta://chat-test/" + ip + "/" + code), null);
  assert.equal(pairing("asta://chat-test/192.168.1.2/abc"), null);
});
