import { GuideRow } from "../astal/GuideRow";
import {
  featuredGuides,
  guideIcon,
  guideTopics,
  matchesLibrary,
} from "./guideTopics";
import type { ArticleId, LessonId } from "../astal/knowledge";
import React, { useState, useRef } from "react";
import { View, Modal, ScrollView, Linking, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Copy, C, Head, Touch, Eyebrow, Icon } from "../astal/ui";
import {
  INFO,
  personalize,
  today,
  type Data,
  type Feedback,
} from "../astal/model";
import { options, passages, type Entry } from "./library";
import { useLibrary } from "./useLibrary";
import type { PuppyStore } from "../account/store";
const box = {
  backgroundColor: C.panel,
  borderRadius: 22,
  padding: 18,
  gap: 12,
  marginVertical: 8,
};
export function LibraryPanel({
  data,
  update,
  start,
  search,
  category,
  featured,
  mode = "all",
  articles,
  openArticle,
}: {
  data: Data;
  update: PuppyStore["update"];
  start: (id: LessonId) => void;
  search: string;
  category: string;
  featured: boolean;
  mode?: "all" | "guides" | "programs" | "exercises";
  articles: Record<ArticleId, { title: string; category: string }>;
  openArticle: (id: ArticleId) => void;
}) {
  const rows = useLibrary();
  const insets = useSafeAreaInsets();
  const [active, set] = useState<Entry>();
  const [step, move] = useState(0);
  const [program, selectProgram] = useState<string>();
  const busy = useRef(false);
  const personal = (s: string) => personalize(s, data.profile);
  const show = (r: Entry) => {
    if (Object.hasOwn(INFO, r.slug)) {
      start(r.slug as LessonId);
      return;
    }
    move(0);
    set(r);
  };
  const programs =
    featured || (mode !== "all" && mode !== "programs")
      ? []
      : options(rows, data).filter((o) =>
          matchesLibrary(o.p, search, category),
        );
  const other =
    featured || mode === "programs"
      ? []
      : rows.filter(
          (r) =>
            r.doc.kind !== "program" &&
            (mode === "all" ||
              (mode === "exercises") === (r.doc.kind === "exercise")) &&
            matchesLibrary(r, search, category),
        );
  const d = active?.doc;
  const parts = d ? passages(d) : [];
  async function record(feedback: Feedback) {
    if (!active || busy.current) return;
    busy.current = true;
    try {
      const item = {
        slug: active.slug,
        version: active.version,
        title: active.doc.title,
        date: today(),
        feedback,
      };
      const ok = await update((old) => ({
        ...old,
        libraryLog: [...(old.libraryLog ?? []), item],
      }));
      if (ok) {
        set(undefined);
        Alert.alert("Forsøget er gemt", "Du kan se resultatet under Udforsk.");
      } else Alert.alert("Ikke gemt", "Prøv igen.");
    } finally {
      busy.current = false;
    }
  }
  return (
    <>
      {featured && (
        <>
          <Head size={26} style={{ marginBottom: 14 }}>
            Udvalgte guides
          </Head>
          {featuredGuides(rows).map(({ row, id }) => (
            <GuideRow
              key={id}
              slug={row?.slug ?? id}
              title={personal(row?.doc.title ?? articles[id].title)}
              category={row ? guideTopics(row)[0] : articles[id].category}
              onPress={() => (row ? show(row) : openArticle(id))}
            />
          ))}
        </>
      )}
      {data.profile.home &&
        programs.map(({ p, next, last, done }) => (
          <View key={p.slug}>
            <GuideRow
              slug="plan"
              title={p.doc.title}
              category={
                next
                  ? done
                    ? done + " af " + p.doc.lessons!.length + " klaret"
                    : p.doc.lessons!.length + " øvelser"
                  : "Gennemført"
              }
              onPress={() =>
                selectProgram(program === p.slug ? undefined : p.slug)
              }
            />
            {program === p.slug && (
              <View style={{ gap: 12, padding: 12, marginBottom: 12 }}>
                <Copy>
                  {!next
                    ? "I har gennemført forløbet."
                    : last?.feedback === "hard"
                      ? "Prøv igen et roligt sted."
                      : last
                        ? "Gentag øvelsen, til den føles let."
                        : "Når en øvelse føles let, går I videre til den næste."}
                </Copy>
                {next && (
                  <Button
                    label={personal(next.doc.title).replace(/\s*→$/, "")}
                    onPress={() => show(next)}
                  />
                )}
              </View>
            )}
          </View>
        ))}
      {other
        .filter((r) => data.profile.home || r.doc.kind !== "exercise")
        .map((r) => (
          <GuideRow
            key={r.slug}
            slug={r.slug}
            title={personal(r.doc.title)}
            onPress={() => show(r)}
            category={
              r.doc.kind === "exercise"
                ? r.doc.duration + " min. · Øvelse"
                : (guideTopics(r).find((t) => t === category) ??
                  guideTopics(r)[0])
            }
          />
        ))}
      {(mode === "all" || mode === "exercises") &&
        !!data.libraryLog?.length &&
        !search &&
        category === "Træning" && (
          <View style={box}>
            <Eyebrow>Seneste forsøg i nye øvelser</Eyebrow>
            {data.libraryLog
              .slice(-5)
              .reverse()
              .map((x, i) => (
                <Copy key={i}>
                  {x.date} · {personal(x.title)} ·{" "}
                  {{ hard: "Svært", okay: "Okay", easy: "Let" }[x.feedback]}
                </Copy>
              ))}
          </View>
        )}
      {d && (
        <Modal
          visible
          onRequestClose={() => set(undefined)}
          animationType="slide"
        >
          <View
            style={{
              flex: 1,
              backgroundColor: C.cream,
              paddingTop: insets.top + 6,
              paddingBottom: insets.bottom,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingHorizontal: 24,
                gap: 9,
              }}
            >
              <Icon
                name={guideIcon(active!.slug, guideTopics(active!)[0])}
                size={20}
              />
              <Eyebrow style={{ flex: 1 }}>
                {guideTopics(active!).find((t) => t === category) ??
                  guideTopics(active!)[0]}
              </Eyebrow>
              <Touch
                label="Luk"
                onPress={() => set(undefined)}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: C.sage,
                }}
              >
                <Icon name="close" size={20} />
              </Touch>
            </View>
            <ScrollView
              key={step}
              contentContainerStyle={{ padding: 24, gap: 18 }}
            >
              <Head size={32}>{personal(d.title)}</Head>
              {!parts[0]?.[1].startsWith(d.intro!) && (
                <Copy>{personal(d.intro!)}</Copy>
              )}
              {d.kind === "exercise" ? (
                <>
                  {!!d.supplies?.length && (
                    <Copy>{personal(d.supplies.join(" · "))}</Copy>
                  )}
                  <Eyebrow>
                    Trin {step + 1} af {parts.length}
                  </Eyebrow>
                  <Head size={24}>{personal(parts[step][0])}</Head>
                  <Copy>{personal(parts[step][1])}</Copy>
                  <Copy>{personal(d.note!)}</Copy>
                  {step > 0 && (
                    <Button
                      secondary
                      label="Forrige trin"
                      onPress={() => move(step - 1)}
                    />
                  )}
                  {step + 1 < parts.length ? (
                    <Button label="Næste trin" onPress={() => move(step + 1)} />
                  ) : (
                    <>
                      <Head size={22}>Hvordan gik det?</Head>
                      {(["easy", "okay", "hard"] as const).map((f, i) => (
                        <Button
                          key={f}
                          label={["Let", "Okay", "Svært"][i]}
                          onPress={() => void record(f)}
                        />
                      ))}
                    </>
                  )}
                </>
              ) : (
                parts.map(([h, b], i) => (
                  <View key={i} style={box}>
                    <Head size={22}>{personal(h)}</Head>
                    <Copy>{personal(b)}</Copy>
                  </View>
                ))
              )}
              <References slug={active!.slug} />
            </ScrollView>
          </View>
        </Modal>
      )}
    </>
  );
}
export function References({ slug }: { slug: string }) {
  const rows = useLibrary(),
    doc = rows.find((r) => r.slug === slug)?.doc;
  return (
    <>
      {rows
        .filter(
          (x) => x.doc.kind === "source" && doc?.sources?.includes(x.slug),
        )
        .map((s) => (
          <Touch
            key={s.slug}
            style={{ paddingVertical: 14 }}
            onPress={() =>
              void Linking.openURL(s.doc.url!).catch(() =>
                Alert.alert("Linket kunne ikke åbnes"),
              )
            }
          >
            <Copy>Læs mere hos {s.doc.title} ↗</Copy>
          </Touch>
        ))}
    </>
  );
}
