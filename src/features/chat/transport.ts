import type { Focus } from "./advisor";
import type { Data } from "../astal/model";
import type { Account } from "../account/supabase";
export type ChatInput = {
  question: string;
  focus?: Focus;
  date: string;
  history: { q: string; a: string }[];
};
export type ChatTarget = {
  url: string;
  local: boolean;
  guest?: boolean;
  auth?: () => Promise<Record<string, string>>;
};
export function getTarget(
  account: Account | null,
  local: boolean,
  cloud: boolean,
): ChatTarget | null {
  if (cloud && account?.chat) return account.chat;
  if (local) return { url: "http://127.0.0.1:8787/chat", local: true };
  return null;
}
// Development server only. Authenticated requests never supply their own dog data.
export function localProfile({ profile, completed, order, postponed }: Data) {
  const {
    name,
    gender,
    home,
    birth,
    arrival,
    ageReference,
    estimatedMonths,
    topics,
  } = profile;
  return {
    profile: {
      name,
      experience: ["Min første hund", "Jeg har haft hund før"].includes(
        profile.experience,
      )
        ? profile.experience
        : "",
      gender,
      home,
      birth,
      arrival,
      ageReference,
      estimatedMonths,
      topics,
    },
    completed: completed.slice(-100).map(({ id, feedback, date, minutes }) => ({
      id,
      feedback,
      date,
      minutes,
    })),
    order,
    postponed,
  };
}
export function createPayload(
  input: ChatInput,
  local: boolean,
  d: Data,
  revision: number,
) {
  return {
    ...input,
    history: input.history
      .slice(-3)
      .map(({ q, a }) => ({ q: q.slice(0, 600), a: a.slice(0, 600) })),
    ...(local ? { dog: localProfile(d) } : { revision }),
  };
}
// A truncated response must never look like a completed recommendation.
export async function* lines(stream: ReadableStream<Uint8Array>) {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let pending = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      pending += decoder.decode(value, { stream: !done });
      const rows = pending.split("\n");
      pending = rows.pop() ?? "";
      for (const row of rows) yield row.trim();
      if (done) {
        if (pending.trim()) yield pending.trim();
        return;
      }
      if (pending.length > 128000) throw Error("stream");
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
export async function readReply(
  response: Response,
  partial: (s: string) => void,
  onSource?: (s: { slug: string; title: string; version: number }) => void,
) {
  if (!response.ok || !response.body) throw Error("chat-" + response.status);
  let text = "";
  for await (const line of lines(response.body)) {
    if (!line) continue;
    const item = JSON.parse(line);
    if (item.error === "credits") throw Error("chat-credits");
    if (item.done === true && text.trim()) {
      const s = item.source;
      if (
        s &&
        typeof s.slug === "string" &&
        typeof s.title === "string" &&
        Number.isInteger(s.version)
      )
        onSource?.(s);
      return text.trim();
    }
    if (
      typeof item.delta !== "string" ||
      text.length + item.delta.length > 3000
    )
      throw Error("chat-stream");
    text += item.delta;
    partial(text);
  }
  throw Error("chat-incomplete");
}

// Only the public Supabase project configuration belongs in the iOS bundle.
export function betaTarget(
  cfg: { url: string; key: string } | null,
): ChatTarget | null {
  if (
    !cfg ||
    !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(cfg.url) ||
    !cfg.key.startsWith("sb_publishable_")
  )
    return null;
  return {
    url: cfg.url + "/functions/v1/asta-beta-chat",
    local: false,
    guest: true,
    auth: async () => ({ apikey: cfg.key }),
  };
}
