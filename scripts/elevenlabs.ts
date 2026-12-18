import { mkdir, open, unlink } from "node:fs/promises";
import { dirname, join } from "node:path";
import { exerciseText, type LessonId } from "../src/features/astal/knowledge";

export async function makeClip(
  args: string[],
  env: Record<string, string | undefined>,
  request = fetch,
  root = "assets/speak",
) {
  const [id, number, action] = args;
  if (
    !Object.hasOwn(exerciseText, id) ||
    !/^[1-9]\d*$/.test(number) ||
    args.length > 3 ||
    (args.length === 3 && action !== "--generate")
  ) {
    throw new Error("Brug fx npm run elevenlabs:speak -- name 1 [--generate]");
  }
  const step = exerciseText[id as LessonId].steps[Number(number) - 1];
  if (!step) throw new Error("Trinnet findes ikke i øvelsen.");
  if (!action) return step.body;

  const key = env.ELEVENLABS_API_KEY?.trim();
  if (!key)
    throw new Error(
      "Mangler ELEVENLABS_API_KEY. Kør npm run elevenlabs:onboard.",
    );
  // Mia – Warm Danish Narrator, also used in the training videos.
  const voice = env.ELEVENLABS_VOICE_ID?.trim() || "RBQdnLdc4yI3og0Z9TQL";
  if (!/^[\w-]+$/.test(voice))
    throw new Error("Kontrollér ELEVENLABS_VOICE_ID.");
  const path = join(root, id, number + ".mp3");
  await mkdir(dirname(path), { recursive: true });
  // Reserve the path before spending credits, including on concurrent runs.
  const file = await open(path, "wx");
  try {
    const response = await request(
      "https://api.elevenlabs.io/v1/text-to-speech/" +
        voice +
        "?output_format=mp3_44100_128",
      {
        method: "POST",
        headers: {
          "xi-api-key": key,
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
        },
        body: JSON.stringify({
          text: step.body,
          model_id: "eleven_multilingual_v2",
        }),
        redirect: "error",
        signal: AbortSignal.timeout(60000),
      },
    );
    if (!response.ok)
      throw new Error("ElevenLabs svarede med HTTP " + response.status);
    const audio = new Uint8Array(await response.arrayBuffer());
    if (
      !response.headers.get("content-type")?.startsWith("audio/") ||
      !audio.length
    ) {
      throw new Error("ElevenLabs returnerede ingen lyd.");
    }
    await file.writeFile(audio);
    return path;
  } catch (error) {
    await unlink(path);
    throw error;
  } finally {
    await file.close();
  }
}

if (require.main === module) {
  makeClip(process.argv.slice(2), process.env)
    .then(console.log)
    .catch((error) => {
      console.error(
        error.code === "EEXIST" ? "Lydfilen findes allerede." : error.message,
      );
      process.exitCode = 1;
    });
}
