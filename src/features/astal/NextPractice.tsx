import React, { useState } from "react";
import { View } from "react-native";
import { AppText as Text } from "./Typography";
import { C, Head, S, Touch } from "./ui";
import { Chip, wrap, type Update } from "./Journal";
import { INFO, ratings, type Data } from "./model";
import type { LessonId } from "./knowledge";
import {
  nextStep,
  planTomorrow,
  practiceReview,
  resultLine,
  shortDate,
} from "./practiceReview";
export function NextPractice({
  data: d,
  id,
  update,
  progress,
}: {
  data: Data;
  id?: LessonId;
  update: Update;
  progress: () => void;
}) {
  const r = React.useMemo(() => practiceReview(d, id), [d, id]);
  const [open, toggle] = useState(false),
    [choice, choose] = useState<LessonId>(),
    [busy, wait] = useState(false),
    [error, fail] = useState("");
  const lock = React.useRef(false);
  const [confirm, ask] = useState(false);
  const selected = choice ?? r.suggested;
  const last = r.latest,
    draft = id && d.drafts?.[id];
  const save = async () => {
    if (!selected || lock.current) return;
    if (r.planned && !confirm) {
      ask(true);
      return;
    }
    lock.current = true;
    wait(true);
    fail("");
    let applied = false;
    try {
      const ok = await update((old) => {
        const next = planTomorrow(old, r.tomorrow, selected, r.planned);
        applied = old !== next;
        return next;
      });
      if (!ok || !applied)
        fail("Planen blev ikke ændret. Tjek dato og valg, og prøv igen.");
      else {
        choose(undefined);
        ask(false);
      }
    } catch {
      fail("Kunne ikke gemme. Prøv igen.");
    } finally {
      wait(false);
      lock.current = false;
    }
  };
  if (!d.completed.length && !draft && !r.planned) return null;
  return (
    <View style={{ gap: 8 }}>
      {draft && id ? (
        <Text style={S.label}>
          Kladde · {INFO[id].category} · {shortDate(draft.date)}
        </Text>
      ) : (
        last && (
          <View style={{ gap: 5 }}>
            <Text style={S.link}>Sidst · {INFO[last.id].category}</Text>
            <Text style={S.muted}>{resultLine(last)}</Text>
            <Text style={{ color: C.dark, fontSize: 16, lineHeight: 22 }}>
              {nextStep(last)}
            </Text>
          </View>
        )
      )}
      <Touch
        expanded={open}
        onPress={() => {
          toggle(!open);
          ask(false);
        }}
        style={{
          minHeight: 48,
          justifyContent: "center",
          borderBottomWidth: 1,
          borderColor: C.line,
        }}
      >
        <View style={S.row}>
          <Text style={[S.link, { flex: 1, fontSize: 15 }]}>
            {r.planned
              ? "I morgen · " + INFO[r.planned].category
              : "Se udvikling og vælg næste mål"}
          </Text>
          <Text style={S.link}>{open ? "−" : "+"}</Text>
        </View>
      </Touch>
      {open && (
        <View
          style={{
            gap: 12,
            padding: 16,
            backgroundColor: C.panel,
            borderRadius: 20,
          }}
        >
          <Head size={22}>De sidste 30 dage</Head>
          <Text style={S.muted}>
            {shortDate(r.from)} – {shortDate(d.planDate)}
          </Text>
          <Text style={S.label}>
            {r.recent} gennemført på {r.active}{" "}
            {r.active === 1 ? "dag" : "dage"}
            {r.prior ? " · " + r.prior + " gennemført de 30 dage før" : ""}
          </Text>
          {r.pair ? (
            <>
              <Text style={S.link}>
                {INFO[r.pair[1].id].category} · {r.pair[1].place}
              </Text>
              <Text style={S.muted}>
                {r.pair[1].variation || "Samme niveau"}
              </Text>
              {r.pair.map((c) => (
                <Text key={c.date} style={S.label}>
                  {shortDate(c.date)} · {ratings[c.feedback!]}
                </Text>
              ))}
              <Text style={S.muted}>
                {r.pair[1].id === id
                  ? "Jeres vurderinger af to forsøg."
                  : nextStep(r.pair[1])}
              </Text>
            </>
          ) : (
            <Text style={S.muted}>
              Vurdér samme øvelse på samme sted og niveau på to forskellige dage
              for at sammenligne.
            </Text>
          )}
          <Chip label="Se Fremskridt" press={progress} />
          <Head size={20}>Først i morgen</Head>
          <Text accessibilityLiveRegion="polite" style={S.muted}>
            {r.planned
              ? "Gemt · " + INFO[r.planned].category
              : selected
                ? INFO[selected].category +
                  (r.lastSelected(selected)
                    ? " · Sidst trænet " +
                      shortDate(r.lastSelected(selected)!.date)
                    : " · Endnu ikke gennemført")
                : "Vælg en øvelse til i morgen."}
          </Text>
          <View style={wrap}>
            {[
              ...new Set([r.suggested, ...r.focus, ...d.order, r.pair?.[1].id]),
            ].map(
              (k) =>
                k && (
                  <Chip
                    key={k}
                    label={INFO[k].category}
                    active={k === selected}
                    press={() => {
                      choose(k);
                      ask(false);
                      fail("");
                    }}
                  />
                ),
            )}
          </View>
          {confirm && r.planned && (
            <Chip label="Behold mit valg" press={() => ask(false)} />
          )}
          {selected && (
            <Touch
              disabled={busy}
              onPress={() => void save()}
              style={{
                padding: 14,
                backgroundColor: C.green,
                borderRadius: 18,
              }}
            >
              <Text
                style={{
                  color: C.cream,
                  fontWeight: "600",
                  fontSize: 15,
                  textAlign: "center",
                }}
              >
                {busy
                  ? "Gemmer…"
                  : selected === r.planned
                    ? confirm
                      ? "Ja, fjern mit valg"
                      : "Fjern mit valg"
                    : r.planned
                      ? confirm
                        ? "Ja, erstat mit valg"
                        : "Erstat mit valg"
                      : "Vælg til i morgen"}
              </Text>
            </Touch>
          )}
          {!!error && (
            <Text accessibilityRole="alert" style={{ color: C.error }}>
              {error}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}
