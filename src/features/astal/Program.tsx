import { AppText as Text } from "./Typography";
import React from "react";
import { View } from "react-native";
import { Art, Copy, Eyebrow, Head, Icon, S, Touch, C } from "./ui";
import { programs } from "./content";
import { variations } from "./coaching";
import { INFO, type Data, ratings, suggestion } from "./model";
import { exerciseText } from "./knowledge";
import type { LessonId } from "./Lesson";
const sequences: LessonId[][] = [
  ["socialization", "toilet", "settle"],
  ["name", "handling", "recall"],
  ["toilet"],
  ["name", "leash"],
  ["name", "recall"],
  ["settle", "alone"],
  ["bitework", "settle"],
  ["settle"],
  ["meal"],
];
function AloneHistory({ data }: { data: Data }) {
  const [limit, setLimit] = React.useState(3);
  const draft = data.drafts?.alone;
  const attempts = [
    ...(draft ? [draft] : []),
    ...(data.stopped ?? []).filter((c) => c.id === "alone").reverse(),
    ...data.completed.filter((c) => c.id === "alone").reverse(),
  ].sort((a, b) => (b.at || b.date).localeCompare(a.at || a.date));

  if (!attempts.length) return null;
  const latest = attempts[0];
  const advice =
    "feedback" in latest
      ? suggestion(data, "alone", latest.place || "Hjemme")
      : undefined;
  return (
    <View
      style={{
        backgroundColor: C.panel,
        borderRadius: 24,
        padding: 18,
        gap: 12,
      }}
    >
      <Head size={23}>Her slap I</Head>
      {attempts.slice(0, limit).map((c, i) => {
        const status =
          "feedback" in c
            ? c.feedback
              ? ratings[c.feedback]
              : "Øvet"
            : c === draft
              ? "På pause"
              : "Stoppet";
        const step =
          "step" in c && !("feedback" in c)
            ? exerciseText.alone.steps[c.step]?.title
            : undefined;
        const variant = c.variation
          ? variations.alone.indexOf(c.variation)
          : -1;
        const movement =
          "short" in c && c.short
            ? "Kun første trin"
            : c.edition ||
              ["Drej kroppen", "Et skridt mod døren", "Rør ved håndtaget"][
                variant
              ];
        return (
          <View
            key={i}
            style={{
              gap: 4,
              borderTopWidth: 1,
              borderColor: C.line,
              paddingTop: 12,
            }}
          >
            <Eyebrow>{status}</Eyebrow>
            <Text style={S.muted}>
              {[
                c.date.split("-").reverse().join("."),
                c.at?.slice(11, 16),
                c.place,
              ]
                .filter(Boolean)
                .join(" · ")}
            </Text>
            {movement && <Copy>Valgt øvelse · {movement}</Copy>}
            {step && <Text style={S.label}>{step}</Text>}
            {c.note && <Copy>{c.note}</Copy>}
          </View>
        );
      })}
      {attempts.length > limit && (
        <Touch
          onPress={() => setLimit(limit + 5)}
          style={{ paddingVertical: 12 }}
        >
          <Text style={S.link}>
            Vis ældre forsøg ({attempts.length - limit})
          </Text>
        </Touch>
      )}
      {limit > 3 && (
        <Touch onPress={() => setLimit(3)} style={{ paddingVertical: 12 }}>
          <Text style={S.link}>Vis kun de tre seneste</Text>
        </Touch>
      )}
      {advice && (
        <View
          style={{
            backgroundColor: C.sage,
            padding: 14,
            borderRadius: 16,
            gap: 6,
          }}
        >
          <Eyebrow>Næste gang</Eyebrow>
          <Copy>
            {advice.gentle
              ? "Bliv ved tæppet, og tag kun det første trin."
              : variations.alone[advice.level]}
          </Copy>
        </View>
      )}
    </View>
  );
}

export default function Program({
  index,
  data,
  onLesson,
  onBiting,
  completed,
  duration,
  personal,
}: {
  index: number;
  data: Data;
  onLesson: (id: LessonId) => void;
  onBiting: () => void;
  completed: (id: LessonId) => boolean;
  duration: (id: LessonId) => number;
  personal: (s: string) => string;
}) {
  const p = programs[index];
  const stepStatus = (id: LessonId) => {
    const draft = data.drafts?.[id];
    const latest = draft ?? data.completed.filter((c) => c.id === id).at(-1);
    if (!latest) return "Trin for trin";
    const [year, month, day] = latest.date.split("-");
    return [
      draft ? "Kladde" : "Sidst øvet",
      day + "/" + month + "/" + year,
      latest.place,
    ]
      .filter(Boolean)
      .join(" · ");
  };
  const last = data.completed.filter((c) => c.id === p.lesson).at(-1);
  const next =
    sequences[index].find((v) => data.drafts?.[v]) ??
    sequences[index].find((v) => !completed(v)) ??
    p.lesson;
  const hint = suggestion(data, p.lesson, last?.place ?? "Hjemme");
  const recent = data.completed
    .filter((c) => c.id === p.lesson)
    .slice(-3)
    .reverse();

  return (
    <>
      <Eyebrow>Et lille forløb sammen</Eyebrow>
      <Head size={36} style={{ marginTop: 12 }}>
        {p.title}
      </Head>
      <Copy style={{ marginTop: 12 }}>
        {p.lesson === "alone"
          ? personal(
              "Bliv i samme rum som Asta. Start med at dreje kroppen lidt, og vend straks tilbage. Stop ved uro.",
            )
          : personal(p.sub) + ". Tag ét trin ad gangen, og gentag gerne."}
      </Copy>
      <View
        style={{
          backgroundColor: C.panel,
          borderRadius: 28,
          marginTop: 24,
          overflow: "hidden",
        }}
      >
        <Art source={p.image} style={{ height: 210 }} />
      </View>
      <View style={{ marginTop: 16, gap: 12 }}>
        <Touch
          onPress={() => onLesson(next)}
          style={{ backgroundColor: C.green, padding: 17, borderRadius: 28 }}
        >
          <Text
            style={{ color: C.cream, fontWeight: "600", textAlign: "center" }}
          >
            {data.drafts?.[next]
              ? "Fortsæt"
              : completed(next)
                ? "Øv igen"
                : "Start"}{" "}
            · {INFO[next].category} →
          </Text>
        </Touch>
        {p.lesson === "alone" && <AloneHistory data={data} />}
        {p.lesson !== "alone" && recent.length > 0 && (
          <>
            <Head size={22}>
              Sidst i {INFO[p.lesson].category.toLowerCase()}
            </Head>
            {recent.map((c, i) => (
              <Text key={i} style={S.muted}>
                {[
                  c.date.split("-").reverse().join("."),
                  c.place,
                  c.feedback && ratings[c.feedback],
                  c.note,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </Text>
            ))}
            <Copy>
              {hint.gentle ? "Vælg en kortere udgave, og stop ved uro. " : ""}
              {variations[p.lesson][hint.level]}
            </Copy>
          </>
        )}
      </View>
      {index === 6 && (
        <Touch
          onPress={onBiting}
          style={{
            padding: 20,
            backgroundColor: C.panel,
            borderRadius: 26,
            marginTop: 24,
          }}
        >
          <Head size={23}>Begynd med at forstå bideriet</Head>
          <Text style={[S.link, { marginTop: 12 }]}>
            Læs om gode alternativer →
          </Text>
        </Touch>
      )}
      <Head size={26} style={{ marginTop: 32 }}>
        Jeres næste små skridt
      </Head>
      {sequences[index].map((id, i) => (
        <Touch
          key={id}
          label={`${data.drafts?.[id] ? "Fortsæt" : "Start"} ${INFO[id].category}, ${stepStatus(id)}`}
          onPress={() => onLesson(id)}
          style={{
            paddingVertical: 24,
            borderBottomWidth: 1,
            borderColor: C.line,
          }}
        >
          <View style={S.row}>
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: completed(id) ? C.green : C.sage,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {completed(id) ? (
                <Icon name="check" size={18} color={C.paper} />
              ) : (
                <Text style={{ color: C.green }}>{i + 1}</Text>
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={S.label}>{INFO[id].category}</Text>
              <Copy style={{ fontSize: 12, marginTop: 4 }}>
                {id === "alone"
                  ? `Ca. ${duration(id)} min. sammen`
                  : `${duration(id)} min.`}{" "}
                · {stepStatus(id)}
              </Copy>
            </View>
            <Icon name="arrow" size={20} />
          </View>
        </Touch>
      ))}
    </>
  );
}
