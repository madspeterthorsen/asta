import React, { useState, useRef } from "react";
import { View, TextInput } from "react-native";
import { AppText as Text } from "./Typography";
import { C, S, Touch, Head, Copy } from "./ui";
import { box, wrap, type Update } from "./Journal";
import type { Data } from "./model";
import {
  restoreAdvice,
  pinnedAdvice,
  changeAdvice,
  findAdvice,
  type AdviceAction,
} from "./homeAdvice";

type Props = { data: Data; update: Update };
function Action({
  name,
  press,
  active,
  disabled,
}: {
  name: string;
  press: () => void;
  active?: boolean;
  disabled?: boolean;
}) {
  return (
    <Touch
      disabled={disabled}
      selected={active}
      onPress={press}
      style={{
        minHeight: 46,
        maxWidth: "100%",
        justifyContent: "center",
        paddingHorizontal: 13,
        borderRadius: 18,
        backgroundColor: active ? C.green : C.cream,
      }}
    >
      <Text style={[S.link, { color: active ? C.cream : C.green }]}>
        {name}
      </Text>
    </Touch>
  );
}
function useWrite(update: Update) {
  const lock = useRef(false);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(false);
  async function write(fn: (d: Data) => Data) {
    if (lock.current) return false;
    lock.current = true;
    setBusy(true);
    setError(false);
    try {
      if (await update(fn)) return true;
    } catch {
    } finally {
      lock.current = false;
      setBusy(false);
    }
    setError(true);
    return false;
  }
  return { write, busy, error };
}
export function SaveAdvice({ data, update, text }: Props & { text: string }) {
  const { write, busy, error } = useWrite(update);
  const saved = data.tips?.includes(text);
  return (
    <View style={wrap}>
      {saved ? (
        <Text accessibilityLiveRegion="polite" style={S.link}>
          ✓ Gemt i dine råd
        </Text>
      ) : (
        <Action
          disabled={busy}
          name={busy ? "Gemmer…" : error ? "Prøv igen" : "Gem råd"}
          press={() => void write((d) => changeAdvice(d, text, "save"))}
        />
      )}
      {saved && pinnedAdvice(data) !== text && (
        <Action
          disabled={busy}
          name="Vis på Hjem"
          press={() => void write((d) => changeAdvice(d, text, "pin"))}
        />
      )}
      {saved && pinnedAdvice(data) === text && (
        <Text style={S.link}>Vises på Hjem</Text>
      )}
      {error && (
        <Text accessibilityRole="alert" style={{ color: C.error }}>
          Ændringen blev ikke gemt. Prøv igen.
        </Text>
      )}
    </View>
  );
}
export function AdviceShelf({
  data,
  update,
  profile = false,
}: Props & { profile?: boolean }) {
  const pin = pinnedAdvice(data);
  const [expanded, expand] = useState<string | null>(null),
    [open, show] = useState(profile),
    [query, search] = useState(""),
    [helpful, filter] = useState(false),
    [read, select] = useState<string | null>(null),
    [confirm, ask] = useState<string | null>(null);
  const [message, say] = useState("");
  const { write, busy, error } = useWrite(update);
  const [undo, setUndo] = useState<{ before: Data; after: Data } | null>(null);
  const tips = open ? findAdvice(data, query, helpful) : [];
  const [undoIndex, position] = useState(0);
  async function apply(t: string, a: AdviceAction) {
    let removed: { before: Data; after: Data } | null = null;
    if (
      await write((d) => {
        const next = changeAdvice(d, t, a);
        if (a === "remove" && next !== d) removed = { before: d, after: next };
        return next;
      })
    ) {
      setUndo(removed);
      ask(null);
      say(
        {
          pin: "Rådet vises nu på Hjem.",
          hide: "Rådet er skjult på Hjem.",
          remove: "Råd fjernet.",
          helped: "Markeret som hjælpsomt.",
          unmark: "Markering fjernet.",
          save: "Gemt.",
        }[a],
      );
      if (a === "remove") {
        position(tips.indexOf(t));
        select(null);
      }
    }
  }
  async function restore() {
    if (!undo) return;
    let restored = false;
    if (
      await write((d) => {
        const next = restoreAdvice(d, undo.before, undo.after);
        restored = next !== d;
        return next;
      })
    ) {
      setUndo(null);
      say(restored ? "Råd gendannet." : "Listen er ændret. Tjek dine råd.");
    }
  }
  if (!data.tips?.length && !undo) return null;
  return (
    <View style={box}>
      <Head size={21}>
        {profile ? "Råd fra chatten" : pin ? "Dit valgte råd" : "Gemte råd"}
      </Head>
      {!profile && pin && (
        <Touch
          expanded={expanded === pin}
          onPress={() => expand(expanded === pin ? null : pin)}
          style={{ gap: 8, minHeight: 48 }}
        >
          <Text
            numberOfLines={expanded === pin ? undefined : 2}
            style={{ fontSize: 16, lineHeight: 23, color: C.dark }}
          >
            {pin}
          </Text>
          <Text style={S.link}>
            {expanded === pin ? "Vis mindre" : "Vis hele rådet"}
          </Text>
        </Touch>
      )}
      {!profile && (
        <View style={wrap}>
          <Action
            name={
              open
                ? "Luk listen"
                : "Alle råd (" + (data.tips?.length ?? 0) + ")"
            }
            press={() => {
              show(!open);
              filter(false);
              search("");
              ask(null);
              select(null);
            }}
          />
          <Action
            name="Det hjalp"
            active={open && helpful}
            press={() => {
              show(true);
              filter(!open || !helpful);
              search("");
              ask(null);
              select(null);
            }}
          />
        </View>
      )}
      {open && (
        <>
          <TextInput
            accessibilityLabel="Søg i gemte råd"
            placeholder="Fx ærme eller døren"
            placeholderTextColor={C.muted}
            style={S.input}
            value={query}
            onChangeText={(v) => {
              search(v);
              ask(null);
              select(null);
            }}
          />
          <View style={wrap}>
            {profile && (
              <Action
                name="Det hjalp"
                active={helpful}
                press={() => {
                  filter(!helpful);
                  ask(null);
                }}
              />
            )}
            {!!query && (
              <Action
                name="Ryd søgning"
                press={() => {
                  search("");
                  ask(null);
                }}
              />
            )}
          </View>
          <Text style={S.muted} accessibilityLiveRegion="polite">
            {tips.length
              ? tips.length === 1
                ? helpful
                  ? "1 hjælpsomt råd"
                  : "1 gemt råd"
                : tips.length + (helpful ? " hjælpsomme råd" : " gemte råd")
              : helpful && !query
                ? "Åbn et gemt råd og vælg “Det hjalp mig”."
                : "Ingen råd fundet."}
          </Text>
          {helpful && (
            <Action
              name="Vis alle gemte råd"
              press={() => {
                filter(false);
                ask(null);
              }}
            />
          )}
          {Array.from({ length: tips.length + 1 }, (_, i) => {
            const t = tips[i];
            return (
              <React.Fragment key={t ?? "__end_of_tips__"}>
                {undo && i === Math.min(undoIndex, tips.length) && (
                  <Action
                    name="Fortryd fjernelse"
                    disabled={busy}
                    press={() => void restore()}
                  />
                )}
                {t !== undefined && (
                  <View
                    key={t}
                    style={{
                      gap: 8,
                      paddingTop: 12,
                      borderTopWidth: 1,
                      borderColor: C.line,
                    }}
                  >
                    <Touch
                      expanded={read === t}
                      onPress={() => {
                        select(read === t ? null : t);
                        ask(null);
                      }}
                      style={{ minHeight: 48, gap: 6 }}
                    >
                      {pin === t && <Text style={S.link}>Vises på Hjem</Text>}
                      {data.helpfulTips?.includes(t) && (
                        <Text style={S.link}>✓ Det hjalp</Text>
                      )}
                      <Text
                        numberOfLines={read === t ? undefined : 2}
                        style={{ fontSize: 16, lineHeight: 23, color: C.dark }}
                      >
                        {t}
                      </Text>
                      <Text style={S.link}>
                        {read === t ? "Luk råd" : "Læs og vælg"}
                      </Text>
                    </Touch>
                    {read === t &&
                      (confirm === t ? (
                        <>
                          <Copy>Fjern rådet fra dine gemte råd?</Copy>
                          <View style={wrap}>
                            <Action name="Annuller" press={() => ask(null)} />
                            <Action
                              name="Ja, fjern"
                              disabled={busy}
                              press={() => void apply(t, "remove")}
                            />
                          </View>
                        </>
                      ) : (
                        <View style={wrap}>
                          <Action
                            disabled={busy}
                            name={pin === t ? "Skjul på Hjem" : "Vis på Hjem"}
                            press={() =>
                              void apply(t, pin === t ? "hide" : "pin")
                            }
                          />
                          <Action
                            disabled={busy}
                            name={
                              data.helpfulTips?.includes(t)
                                ? "Fjern markering"
                                : "Det hjalp mig"
                            }
                            press={() =>
                              void apply(
                                t,
                                data.helpfulTips?.includes(t)
                                  ? "unmark"
                                  : "helped",
                              )
                            }
                          />
                          <Action
                            disabled={busy}
                            name="Fjern råd"
                            press={() => ask(t)}
                          />
                        </View>
                      ))}
                  </View>
                )}
              </React.Fragment>
            );
          })}
        </>
      )}
      <Text
        accessibilityLiveRegion="polite"
        style={[S.muted, !busy && !error && !message && { display: "none" }]}
      >
        {busy
          ? "Gemmer…"
          : error
            ? "Ikke gemt. Prøv handlingen igen."
            : message}
      </Text>
      {undo && !open && (
        <Action
          name="Fortryd fjernelse"
          disabled={busy}
          press={() => void restore()}
        />
      )}
    </View>
  );
}
