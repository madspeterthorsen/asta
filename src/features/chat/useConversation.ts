import { configuration } from "../account/supabase";
import { betaTarget } from "./transport";
import { useLibrary } from "../kb/useLibrary";
import { ground } from "../kb/library";
import { useEffect, useRef, useState } from "react";
import { fetch as expoFetch } from "expo/fetch";
import { Platform } from "react-native";
import { advise, greeting, labels, type Focus, type Advice } from "./advisor";
import { createPayload, getTarget, readReply } from "./transport";
import {
  type Data,
  type Feedback,
  INFO,
  personalize,
  recordTraining,
  today,
} from "../astal/model";
import type { LessonId } from "../astal/knowledge";
import type { PuppyStore } from "../account/store";

export type Turn = {
  q: string;
  reply: Advice;
  status: "writing" | "local" | "online" | "error" | "saved";
  problem?: string;
  context?: Focus;
};
export function useConversation(data: Data, store: PuppyStore, entry?: Focus) {
  const library = useLibrary();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const phoneBeta =
    Platform.OS === "web" &&
    typeof window !== "undefined" &&
    process.env.EXPO_PUBLIC_ASTA_PHONE === "1" &&
    window.location.port === "8096";
  const betaServer =
    process.env.EXPO_PUBLIC_ASTA_CHAT_LOCAL === "1" &&
    (phoneBeta ||
      (Platform.OS === "web" &&
        typeof window !== "undefined" &&
        ["localhost", "127.0.0.1"].includes(window.location.hostname)) ||
      (__DEV__ && Platform.OS === "ios"));
  const guest =
    Platform.OS === "ios" &&
    process.env.EXPO_PUBLIC_ASTA_BETA === "1" &&
    process.env.EXPO_PUBLIC_ASTA_TESTFLIGHT === "1";
  const [online, setOnline] = useState(betaServer || guest);
  const job = useRef<AbortController | null>(null);
  const saving = useRef(false);
  const date = today();
  const intro = greeting(data, entry);
  const focus = turns.length ? turns.at(-1)?.reply.focus : intro.focus;
  const target = guest
    ? betaTarget(configuration())
    : getTarget(
        store.account,
        betaServer,
        process.env.EXPO_PUBLIC_ASTA_CHAT_CLOUD === "1",
      );
  const busy = turns.at(-1)?.status === "writing";
  const abort = () => {
    const c = job.current;
    job.current = null;
    c?.abort();
  };
  useEffect(
    () => () => {
      abort();
    },
    [],
  );
  function stop() {
    if (!job.current) return;
    abort();
    const q = turns.at(-1)?.q;
    if (q) setDraft(q);
    setTurns((old) => old.filter((t) => t.status !== "writing"));
  }
  function reset() {
    abort();
    setDraft("");
    setTurns([]);
  }
  async function send(raw: string, retry = false) {
    const q = raw.trim();
    if (!q || q.length > 600 || job.current || saving.current) return;
    const before = retry ? turns.slice(0, -1) : turns;
    const context = retry ? turns.at(-1)?.context : focus;
    const reply = ground(library, q, data, advise(data, date, q, context));
    const item: Turn = { q, reply, status: "local", context };
    const replace = (t: Turn) => setTurns([...before.slice(-29), t]);
    setDraft("");
    if (guest && online && !target && reply.kind !== "health") {
      replace({
        ...item,
        status: "error",
        problem: "Onlinechatten mangler forbindelse.",
        reply: { kind: "clarify", text: "Prøv igen senere." },
      });
      return;
    }
    if (
      !target ||
      !online ||
      (guest
        ? reply.kind === "health"
        : !(reply.kind === "guide" || reply.kind === "clarify"))
    ) {
      replace(item);
      return;
    }
    const snap = store.snapshot();
    if (
      !target.local &&
      !target.guest &&
      (snap.expired || snap.conflict || !snap.current || snap.current.dirty)
    ) {
      replace({
        ...item,
        status: "error",
        problem:
          "Profilen skal være synkroniseret først. Her er hjælpen på telefonen.",
      });
      return;
    }
    const start = Date.now();
    let sentenceMs: number | undefined;
    const ctl = new AbortController();
    job.current = ctl;
    const timeout = setTimeout(() => ctl.abort(), 22000);
    const active = () => job.current === ctl;
    const partial = (text: string) => {
      if (sentenceMs === undefined && /[?!]|\.(?:\s|$)/.test(text))
        sentenceMs = Date.now() - start;
      if (active())
        replace({
          ...item,
          status: "writing",
          reply: { kind: reply.kind, text, focus: reply.focus },
        });
    };
    partial("");
    try {
      const auth = await target.auth?.();
      if (!active() || ctl.signal.aborted) throw Error("cancelled");
      const history = before
        .filter(
          (t) => t.q && t.reply.kind !== "health" && t.status === "online",
        )
        .slice(-3)
        .map((t) => ({ q: t.q, a: t.reply.text }));
      const body = createPayload(
        { question: q, focus: context, date, history },
        target.local || !!target.guest,
        data,
        snap.current?.revision ?? 0,
      );
      const sendStream = Platform.OS === "web" ? fetch : expoFetch;
      const response = await sendStream(
        phoneBeta && target.local ? "/chat" : target.url,
        {
          method: "POST",
          signal: ctl.signal,
          headers: { "Content-Type": "application/json", ...auth },
          body: JSON.stringify(body),
        },
      );
      let reference: string | undefined, referenceId: string | undefined;
      const text = await readReply(response, partial, (source) => {
        reference = source.title + " · v" + source.version;
        if (
          library.some(
            (r) => r.slug === source.slug && r.version === source.version,
          )
        )
          referenceId = source.slug;
      });
      if (__DEV__ && active())
        console.info("Spørg Asta · ms", {
          førsteSætning: sentenceMs,
          heleSvaret: Date.now() - start,
        });
      if (active())
        replace({
          ...item,
          status: "online",
          reply: {
            ...reply,
            text,
            reference,
            referenceId,
          },
        });
    } catch (e) {
      if (active())
        replace({
          ...item,
          status: "error",
          ...(guest
            ? {
                reply: {
                  kind: "clarify" as const,
                  text: "Prøv igen senere eller vælg guiderne under Om svarene.",
                },
              }
            : {}),
          problem: guest
            ? e instanceof Error && e.message === "chat-429"
              ? "Grænsen for spørgsmål er nået."
              : "Asta kunne ikke få forbindelse til onlinechatten."
            : e instanceof Error && e.message === "chat-credits"
              ? "OpenAI-kontoen er løbet tør for API-kredit. Svaret her er fra Astas egne guider."
              : e instanceof Error && e.message === "chat-429"
                ? "Mange spørgsmål på kort tid. Prøv igen om lidt."
                : "Jeg kunne ikke hente et svar. Her er hjælpen på telefonen.",
        });
    } finally {
      clearTimeout(timeout);
      if (active()) job.current = null;
    }
  }
  async function finish(
    id: LessonId,
    score: Feedback,
    details?: import("../astal/model").Attempt,
  ) {
    if (saving.current) return false;
    saving.current = true;
    try {
      const ok = await store.update((old) =>
        recordTraining(old, id, score, today(), details),
      );
      if (!ok) return false;
      const result =
        score === "hard"
          ? "I kan holde en pause nu. Næste gang kan I nøjes med det første trin."
          : "Næste gang kan I gentage øvelsen. I kan altid stoppe tidligere.";
      setTurns((old) => [
        ...old.slice(-29),
        {
          q: "",
          status: "saved",
          reply: {
            kind: "progress",
            focus: { topic: id },
            text:
              "Gemt · " +
              personalize(INFO[id].title, data.profile) +
              " · " +
              labels[score] +
              "\n\n" +
              result,
          },
        },
      ]);
      return true;
    } finally {
      saving.current = false;
    }
  }
  return {
    turns,
    draft,
    setDraft,
    reset,
    stop,
    send,
    busy,
    focus,
    intro,
    online,
    setOnline,
    canConnect: !!target,
    finish,
  };
}
