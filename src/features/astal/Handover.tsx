import React, { useEffect, useState } from "react";
import { Modal, ScrollView, View, TextInput } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  familyKey,
  trainerKey,
  readAssignments,
  type Assignments,
} from "./familyTasks";
import { careSummary, handoverKey } from "./careSummary";
import type { Data } from "./model";
import { AppText as Text } from "./Typography";
import { C, S, Touch, Head, Button } from "./ui";
import { box, wrap, Chip } from "./Journal";
const date = (v: string) => v.slice(0, 10).split("-").reverse().join(".");
const stamp = (time: string) => date(time) + " kl. " + time.slice(11);
const line = { color: C.dark, fontSize: 16, lineHeight: 22 };
const panel = {
  backgroundColor: C.paper,
  borderRadius: 18,
  padding: 15,
  gap: 7,
};

// Scoped to one dog and one plan date. Only explicit saves reach storage.
export type HandoverSession = {
  draft?: { key: string; text: string };
  pending?: Promise<void>;
};
type Props = { data: Data; localKey: string; session?: HandoverSession };
export function Handover({ data, localKey, session }: Props) {
  if (!data.profile.home) return null;
  return (
    <DailyHandover
      key={handoverKey(localKey, data.planDate)}
      data={data}
      localKey={localKey}
      session={session}
    />
  );
}
function DailyHandover({ data, localKey, session }: Props) {
  const local = React.useRef<HandoverSession>({}).current;
  const memory = session ?? local;
  const [feedback, notify] = useState("");
  const [retry, reload] = useState(0);
  const [hasDraft, markDraft] = useState(false);
  const safe = useSafeAreaInsets();
  const [details, setDetails] = useState<{
    names: Assignments;
    trainers: Assignments;
    message: string;
  }>();
  const [editing, edit] = useState(false),
    [busy, wait] = useState(false),
    [error, fail] = useState("");
  const [note, write] = useState(""),
    [saved, setSaved] = useState<string>();
  const key = handoverKey(localKey, data.planDate);
  useEffect(() => {
    let active = true;
    if (memory.draft?.key !== key) delete memory.draft;
    Promise.resolve(memory.pending)
      .then(() => AsyncStorage.getItem(key))
      .then((t) => {
        if (!active) return;
        setSaved(t ?? "");
        markDraft(memory.draft?.key === key);
      })
      .catch(() => {
        if (active) fail("Kunne ikke hente dagens besked.");
      });
    return () => {
      active = false;
    };
  }, [key, memory, retry]);
  async function open() {
    if (busy || memory.pending) return;
    wait(true);
    fail("");
    try {
      const k = familyKey(localKey);
      const [names, trainers, message] = await Promise.all([
        AsyncStorage.getItem(k),
        AsyncStorage.getItem(trainerKey(localKey)),
        AsyncStorage.getItem(key),
      ]);
      setSaved(message ?? "");
      setDetails({
        names: readAssignments(names),
        trainers: readAssignments(trainers),
        message: message ?? "",
      });
    } catch {
      fail("Kunne ikke åbne dagens aftaler. Prøv igen.");
    } finally {
      wait(false);
    }
  }
  async function save() {
    if (busy || memory.pending) return;
    wait(true);
    fail("");
    try {
      const text = note.trim();
      const draft = memory.draft;
      const task = text
        ? AsyncStorage.setItem(key, text)
        : AsyncStorage.removeItem(key);
      // A remount waits for this write before loading the saved message.
      memory.pending = task.catch(() => {});
      await task;
      if (memory.draft === draft) delete memory.draft;
      markDraft(false);
      notify(
        text ? "Beskeden er gemt på denne telefon." : "Beskeden er fjernet.",
      );
      setSaved(text);
      edit(false);
    } catch {
      fail("Beskeden blev ikke gemt. Prøv igen.");
    } finally {
      delete memory.pending;
      wait(false);
    }
  }
  const view = details
    ? careSummary(data, details.names, details.trainers)
    : null;
  const close = () => setDetails(undefined);
  return (
    <View style={box}>
      <View style={[S.row, wrap]}>
        <Head size={20}>Til hundepasseren</Head>
        <Touch
          label="Vis overblik til hundepasseren"
          disabled={busy || editing || saved === undefined}
          onPress={open}
          style={{
            minHeight: 46,
            justifyContent: "center",
            maxWidth: "100%",
            paddingVertical: 12,
            paddingHorizontal: 14,
            borderRadius: 24,
            backgroundColor: C.green,
          }}
        >
          <Text style={{ color: C.cream, fontWeight: "600" }}>
            {busy && !editing ? "Åbner…" : "Vis overblik"}
          </Text>
        </Touch>
      </View>
      <Text style={S.muted}>
        Vis på din telefon. Der sendes ingen besked, og visningen låser ikke
        telefonen.
      </Text>
      {editing ? (
        <>
          <Text style={line}>Besked til i dag · {date(data.planDate)}</Text>
          <TextInput
            multiline
            accessibilityLabel="Dagens besked til passeren"
            placeholder="Fx Brug den korte line i gården"
            placeholderTextColor={C.muted}
            maxLength={240}
            style={[S.input, { minHeight: 88, textAlignVertical: "top" }]}
            value={note}
            editable={!busy}
            onChangeText={(value) => {
              write(value);
              if (value === saved) delete memory.draft;
              else memory.draft = { key, text: value };
              markDraft(value !== saved);
              fail("");
            }}
          />
          <Text style={S.muted}>
            {note.length}/240 · Kun gemt tekst vises i overblikket.
          </Text>
          <Button
            label={
              busy ? "Gemmer…" : note.trim() ? "Gem besked" : "Fjern besked"
            }
            disabled={busy || (!note.trim() && !saved)}
            onPress={save}
          />
          <Chip
            label="Annuller"
            press={() => {
              if (!busy) {
                delete memory.draft;
                markDraft(false);
                edit(false);
                fail("");
              }
            }}
          />
        </>
      ) : (
        <>
          {!!saved && <Text style={line}>{saved}</Text>}
          {hasDraft && (
            <Text style={S.muted}>
              Ikke gemt endnu. Kladden ligger her i denne session og vises ikke
              i overblikket.
            </Text>
          )}
          {!!feedback && (
            <Text accessibilityLiveRegion="polite" style={S.link}>
              {feedback}
            </Text>
          )}
          <Touch
            disabled={busy || saved === undefined}
            onPress={() => {
              write(
                memory.draft?.key === key ? memory.draft.text : (saved ?? ""),
              );
              notify("");
              edit(true);
              fail("");
            }}
            style={{ minHeight: 44, justifyContent: "center" }}
          >
            <Text style={S.link}>
              {saved === undefined
                ? error
                  ? "Besked utilgængelig"
                  : "Henter besked…"
                : hasDraft
                  ? "Fortsæt kladde"
                  : saved
                    ? "Ret dagens besked"
                    : "+ Skriv besked til i dag"}
            </Text>
          </Touch>
        </>
      )}
      {!!error && (
        <Text accessibilityRole="alert" style={{ color: C.error }}>
          {error}
        </Text>
      )}
      {!!error && saved === undefined && (
        <Chip
          label="Prøv igen"
          press={() => {
            fail("");
            reload((n) => n + 1);
          }}
        />
      )}
      {view && details && (
        <Modal visible animationType="none" onRequestClose={close}>
          <View
            accessibilityViewIsModal
            style={{
              flex: 1,
              backgroundColor: C.cream,
              paddingTop: safe.top + 10,
              paddingBottom: safe.bottom,
            }}
          >
            <View style={[S.row, { paddingHorizontal: 18, gap: 10 }]}>
              <View style={{ flex: 1 }}>
                <Head size={24}>{data.profile.name}</Head>
                <Text style={S.muted}>{date(data.planDate)}</Text>
              </View>
              <Touch
                label="Luk passeroversigt"
                onPress={close}
                style={{
                  backgroundColor: C.green,
                  minHeight: 46,
                  justifyContent: "center",
                  borderRadius: 23,
                  paddingVertical: 13,
                  paddingHorizontal: 18,
                }}
              >
                <Text style={{ color: C.cream, fontWeight: "600" }}>Luk</Text>
              </Touch>
            </View>
            <ScrollView
              contentContainerStyle={{
                padding: 18,
                gap: 12,
                paddingBottom: 40,
              }}
            >
              {!!details.message && (
                <View style={[panel, { backgroundColor: C.sage }]}>
                  <Text style={S.link}>Besked til i dag</Text>
                  <Text style={line}>{details.message}</Text>
                </View>
              )}
              {!view.lastCare?.startsWith(data.planDate) && (
                <Text style={{ color: C.error, lineHeight: 21 }}>
                  Ingen tur, måltid eller lur registreret i dag.
                  {view.lastCare
                    ? " Seneste registrering var " + stamp(view.lastCare) + "."
                    : ""}
                </Text>
              )}
              {view.care.map((c, i) => (
                <View key={c.title} style={panel}>
                  <Text style={S.link}>{c.title}</Text>
                  <Text style={line}>
                    {c.at
                      ? stamp(c.at) +
                        (c.end
                          ? " – " +
                            (c.end.slice(0, 10) === c.at.slice(0, 10)
                              ? c.end.slice(11)
                              : stamp(c.end))
                          : "")
                      : "Ikke registreret"}
                  </Text>
                  {!!c.by && <Text style={S.muted}>Registreret af {c.by}</Text>}
                  {i === 0 && !!view.result && (
                    <Text style={line}>{view.result}</Text>
                  )}
                  {i === 0 && view.lastPee !== c.at && (
                    <Text style={S.muted}>
                      {view.lastPee
                        ? "Senest tisset ude · " + stamp(view.lastPee)
                        : "Ingen registreret tissetur"}
                    </Text>
                  )}
                  {i === 2 && !!view.afterNap && (
                    <Text style={[S.muted, c.missing && { color: C.error }]}>
                      {view.afterNap}
                    </Text>
                  )}
                </View>
              ))}
              <Head size={22}>Dagens træning</Head>
              {view.rest ? (
                <Text style={line}>Aftalt pausedag</Text>
              ) : !view.tasks.length && !view.postponed.length ? (
                <Text style={line}>Ingen øvelser på planen.</Text>
              ) : null}
              {[...view.tasks, ...view.postponed].map((t) => (
                <View key={t.id} style={panel}>
                  <Text style={S.link}>{t.title}</Text>
                  <Text style={line}>{t.status}</Text>
                  <Text style={S.muted}>
                    {t.owner
                      ? "Aftalt ansvar · " + t.owner
                      : "Ingen ansvarlig valgt"}
                  </Text>
                  {!!t.trainer && (
                    <Text style={S.muted}>Trænet af i dag · {t.trainer}</Text>
                  )}
                  {!!t.done && (
                    <Text style={S.muted}>
                      {t.done} gennemført
                      {t.lastDone
                        ? " · senest kl. " + t.lastDone.slice(11)
                        : ""}
                    </Text>
                  )}
                  {!!t.stops && (
                    <Text style={S.muted}>
                      {t.stops} afbrudt
                      {t.lastStop
                        ? " · senest kl. " + t.lastStop.slice(11)
                        : ""}
                    </Text>
                  )}
                </View>
              ))}
              {!!view.drafts.length && (
                <>
                  <Head size={20}>Gemte kladder</Head>
                  {view.drafts.map((a) => (
                    <View key={a.title} style={panel}>
                      <Text style={line}>
                        {a.title} · {a.place}
                      </Text>
                      <Text style={S.muted}>{stamp(a.at)}</Text>
                    </View>
                  ))}
                </>
              )}
            </ScrollView>
          </View>
        </Modal>
      )}
    </View>
  );
}
