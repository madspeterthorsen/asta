import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { makeClip } from "../scripts/elevenlabs";
import { exerciseText } from "../src/features/astal/knowledge";

test("Alle trin kan vises uden nøgle og uden at bruge credits", async () => {
  const offline = async () => {
    throw new Error("Uventet netværkskald");
  };
  for (const [id, lesson] of Object.entries(exerciseText)) {
    for (const [i, step] of lesson.steps.entries()) {
      assert.equal(await makeClip([id, String(i + 1)], {}, offline), step.body);
    }
  }
  await assert.rejects(makeClip(["../name", "1"], {}, offline), /Brug fx/);
  await assert.rejects(makeClip(["name", "99"], {}, offline), /findes ikke/);
  await assert.rejects(
    makeClip(["name", "1", "--generate"], {}, offline),
    /ELEVENLABS_API_KEY/,
  );
});

test("Speak sender kun trinnets tekst, rydder op ved fejl og undgår dobbeltforbrug", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "asta-speak-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const env = { ELEVENLABS_API_KEY: "test", ELEVENLABS_VOICE_ID: "voice" };
  const args = ["name", "2", "--generate"];
  await assert.rejects(
    makeClip(args, env, async () => new Response(null, { status: 401 }), dir),
    /401/,
  );
  let calls = 0;
  const mock: typeof fetch = async (url, init) => {
    calls++;
    assert.equal(
      String(url),
      "https://api.elevenlabs.io/v1/text-to-speech/voice?output_format=mp3_44100_128",
    );
    assert.equal(new Headers(init?.headers).get("xi-api-key"), "test");
    assert.deepEqual(JSON.parse(String(init?.body)), {
      text: exerciseText.name.steps[1].body,
      model_id: "eleven_multilingual_v2",
    });
    return new Response("mock audio", {
      headers: { "Content-Type": "audio/mpeg" },
    });
  };
  const path = await makeClip(args, env, mock, dir);
  assert.equal(await readFile(path, "utf8"), "mock audio");
  await assert.rejects(makeClip(args, env, mock, dir), { code: "EEXIST" });
  assert.equal(calls, 1);
});
