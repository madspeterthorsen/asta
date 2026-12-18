import { palette } from "../theme";
import { useRef, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { DesignTabs } from "../components/DesignTabs";
import { DesignPath } from "../features/journey/DesignPath";
import { courses, items } from "../content";
import {
  arrivalChapter,
  coursePercent,
  dailyCount,
  recommendations,
} from "../domain/rules";
import { useStore } from "../state/provider";

const p = {
  paper: palette.canvas,
  ink: palette.ink,
  secondary: palette.muted,
  line: palette.line,
  accent: palette.accent,
  wash: palette.wash,
};
const serif = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "Georgia",
});
const courseNames: Record<string, string> = {
  arrival: "Ny hvalp",
  "new-home": "Nyt hjem",
  puppy: "Hvalp",
  young: "Unghund",
  adult: "Voksen",
};

export default function DesignJourney({ embedded = false }: { embedded?: boolean } = {}) {
  const { state, save } = useStore();
  const [showCourses, setShowCourses] = useState(false);
  const [showChapters, setShowChapters] = useState(false);
  const scroll = useRef<ScrollView>(null);
  const chaptersTop = useRef(0);
  const chapterPositions = useRef<Record<string, number>>({});
  const course =
    courses.find((c) => c.id === state.progress.selectedCourse) ||
    courses.find((c) => c.id === recommendations(state.dog)[0]) ||
    courses[0];
  const current = state.progress.current;
  const pausedItem = current ? items[current.id] : undefined;
  const pausedCourse = current
    ? courses.find((c) => c.chapters.some((ch) => ch.items.includes(current.id)))
    : undefined;
  const next = course.chapters
    .flatMap((ch) => ch.items)
    .find((id) => !state.progress.completed.includes(id));
  // The first station is already a direct start action; avoid repeating it above the path.
  const nextIsFirstStation = next === course.chapters[0]?.items[0];
  const progress = coursePercent(course, state.progress.completed);
  const following = course.id === "new-home"
    ? courses.find(c => c.id === recommendations(state.dog).find(id => id !== course.id))!
    : courses[(courses.indexOf(course) + 1) % courses.length];
  const openContent = (id: string) =>
    router.push({ pathname: "/content/[id]", params: { id, design: "warm" } });
  const choose = async (id: string) => {
    if (
      await save((s) => ({
        ...s,
        progress: { ...s.progress, selectedCourse: id },
      }))
    ) {
      setShowCourses(false);
      setShowChapters(false);
      scroll.current?.scrollTo({ y: 0, animated: false });
    }
  };
  return (
    <SafeAreaView edges={embedded ? ["top", "left", "right"] : ["top", "left", "right", "bottom"]} style={s.page}>
      <ScrollView
        ref={scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.content}
      >
        <View style={s.header}>
          <Text accessibilityRole="header" style={s.title}>
            Min rejse
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Åbn hundens profil"
            onPress={() => router.push("/profile")}
            style={({ pressed }) => [s.profile, pressed && { opacity: 0.65 }]}
          >
            <Text style={s.body}>
              {state.dog.name.trim().slice(0, 1).toUpperCase() || "•"}
            </Text>
          </Pressable>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Skift forløb: ${course.title}`}
          accessibilityState={{ expanded: showCourses }}
          aria-expanded={showCourses}
          onPress={() => setShowCourses(v => !v)}
          style={({ pressed }) => [s.courseToggle, pressed && { opacity: 0.65 }]}
        >
          <Text style={[s.heading, { flex: 1 }]}>{course.title}</Text>
          <Text style={s.link}>{showCourses ? "Luk" : "Skift"}</Text>
        </Pressable>
        {showCourses && <View accessibilityLabel="Vælg forløb" style={s.coursePicker}>
          {courses.map((c) => (
            <Pressable
              key={c.id}
              accessibilityRole="button"
              accessibilityLabel={c.title}
              accessibilityState={{ selected: c.id === course.id }}
              aria-pressed={c.id === course.id}
              onPress={() => void choose(c.id)}
              style={({ pressed }) => [
                s.courseChip,
                c.id === course.id && s.chosenChip,
                pressed && { opacity: 0.65 },
              ]}
            >
              <Text
                style={[s.chipText, c.id === course.id && { color: p.paper }]}
              >
                {courseNames[c.id] || c.title}
              </Text>
            </Pressable>
          ))}
        </View>}
        <View style={s.courseIntro}>
          {pausedItem && current ? (
            <>
              <Text style={s.meta}>
                {pausedCourse && pausedCourse.id !== course.id
                  ? `Gemt fra ${pausedCourse.title}\n`
                  : ""}
                Trin {current.step + 1} af {pausedItem.steps.length} · Jeres
                plads er gemt
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Genoptag øvelsen"
                onPress={() => openContent(current.id)}
                style={({ pressed }) => [
                  s.primary,
                  pressed && { opacity: 0.65 },
                ]}
              >
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={s.primaryMeta}>Genoptag øvelsen</Text>
                  <Text style={s.primaryText}>{pausedItem.title}</Text>
                </View>
                <Text accessible={false} style={s.primaryArrow}>
                  →
                </Text>
              </Pressable>
            </>
          ) : nextIsFirstStation ? null : next ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Næste lektion: ${items[next].title}`}
              onPress={() => openContent(next)}
              style={({ pressed }) => [s.primary, pressed && { opacity: 0.65 }]}
            >
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={s.primaryMeta}>Næste lektion</Text>
                <Text style={s.primaryText}>{items[next].title}</Text>
              </View>
              <Text accessible={false} style={s.primaryArrow}>
                →
              </Text>
            </Pressable>
          ) : (
            <Text style={s.body}>
              Forløbet er gennemført. I kan genbesøge alle lektioner nedenfor.
            </Text>
          )}
          <View style={s.progressRow}>
            <View style={{ flexGrow: 1, flexShrink: 0, maxWidth: "100%" }}>
              <Text style={s.meta}>{progress}% gennemført</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Vis kapitelgenveje"
              accessibilityState={{ expanded: showChapters }} aria-expanded={showChapters}
              onPress={() => setShowChapters(v => !v)} style={s.textButton}>
              <Text style={s.link}>Kapitler {showChapters ? "−" : "+"}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Om forløbet"
              onPress={() =>
                router.push({
                  pathname: "/course",
                  params: { id: course.id, design: "warm" },
                })
              }
              style={({ pressed }) => [
                s.textButton,
                pressed && { opacity: 0.65 },
              ]}
            >
              <Text style={s.link}>Om forløbet</Text>
            </Pressable>
          </View>
          <View
            accessibilityRole="progressbar"
            accessibilityLabel="Forløbets fremgang"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            accessibilityValue={{ min: 0, max: 100, now: progress }}
            style={s.track}
          >
            <View
              style={{
                width: `${progress}%`,
                height: 3,
                backgroundColor: p.accent,
              }}
            />
          </View>
        </View>
        {showChapters && <View style={s.shortcuts}>
          {course.chapters.map((ch, index) => (
            <Pressable
              key={ch.id}
              accessibilityRole="button"
              accessibilityLabel={`Kapitel ${index + 1}: ${ch.title}`}
              onPress={() =>
                scroll.current?.scrollTo({
                  y:
                    chaptersTop.current +
                    (chapterPositions.current[ch.id] || 0),
                  animated: false,
                })
              }
              style={({ pressed }) => [
                s.shortcut,
                pressed && { opacity: 0.65 },
              ]}
            >
              <Text style={s.shortcutText}>
                {index + 1}. {ch.title}
              </Text>
              <Text accessible={false} style={s.link}>
                ↓
              </Text>
            </Pressable>
          ))}
        </View>}
        <View
          key={course.id}
          onLayout={(e) => {
            chaptersTop.current = e.nativeEvent.layout.y;
          }}
          style={{ gap: 24 }}
        >
          {course.chapters.map((chapter, i) => (
            <View
              key={chapter.id}
              onLayout={(e) => {
                chapterPositions.current[chapter.id] = e.nativeEvent.layout.y;
              }}
              style={s.chapter}
            >
              <Text style={s.meta}>
                Kapitel {i + 1} ·{" "}
                {
                  chapter.items.filter((id) =>
                    state.progress.completed.includes(id),
                  ).length
                }
                /{chapter.items.length}
              </Text>
              <Text accessibilityRole="header" style={s.heading}>
                {chapter.title}
              </Text>
              {course.id === "arrival" &&
                chapter.id === arrivalChapter(state.dog) && (
                  <Text style={s.recommendation}>
                    Anbefalet sted at begynde for jer
                  </Text>
                )}
              <DesignPath
                ids={chapter.items}
                completed={state.progress.completed}
                next={next}
                current={current?.id}
              />
            </View>
          ))}
        </View>
        <View style={s.more}>
          <Text accessibilityRole="header" style={s.heading}>
            Der er mere at opdage
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={following.title}
            onPress={() => void choose(following.id)}
            style={({ pressed }) => [s.shortcut, pressed && { opacity: 0.65 }]}
          >
            <Text style={[s.body, { flex: 1 }]}>{following.title}</Text>
            <Text accessible={false} style={s.link}>
              →
            </Text>
          </Pressable>
          <Text style={s.meta}>
            Fremgangen viser gennemført indhold, ikke at din hund har mestret en
            færdighed.
          </Text>
        </View>
      </ScrollView>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dagens aktiviteter, åbn ugeoversigt"
        onPress={() => router.push("/activity")}
        style={({ pressed }) => [s.daily, pressed && { opacity: 0.65 }]}
      >
        <Text style={s.dailyText}>
          Dagens aktiviteter {Math.min(3, dailyCount(state))}/3
        </Text>
        <Text style={s.link}>Ugen ↗</Text>
      </Pressable>
      {!embedded && <DesignTabs active="journey" />}
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: p.paper },
  content: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    padding: 24,
    paddingTop: 12,
    gap: 18,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  title: {
    fontFamily: serif,
    fontSize: 36,
    lineHeight: 43,
    color: p.ink,
    letterSpacing: -0.8,
  },
  heading: {
    fontFamily: serif,
    fontSize: 25,
    lineHeight: 31,
    color: p.ink,
    letterSpacing: -0.3,
  },
  body: { fontSize: 16, lineHeight: 24, color: p.ink },
  meta: { fontSize: 13, lineHeight: 20, color: p.secondary },
  profile: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: p.line,
    alignItems: "center",
    justifyContent: "center",
  },
  courseToggle: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 12 },
  coursePicker: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  courseChip: {
    minHeight: 44,
    paddingHorizontal: 8,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: p.line,
    borderRadius: 6,
    justifyContent: "center",
  },
  chosenChip: { backgroundColor: p.ink, borderColor: p.ink },
  chipText: { fontSize: 13, lineHeight: 20, color: p.ink },
  courseIntro: { gap: 12 },
  primary: {
    minHeight: 58,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: p.ink,
    borderRadius: 7,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  primaryMeta: { fontSize: 12, lineHeight: 18, color: p.paper },
  primaryText: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "600",
    color: p.paper,
  },
  primaryArrow: { fontSize: 20, color: p.paper },
  progressRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  textButton: { minHeight: 44, maxWidth: "100%", justifyContent: "center" },
  link: { fontSize: 14, lineHeight: 21, fontWeight: "600", color: p.accent },
  track: { height: 3, backgroundColor: p.line },
  shortcuts: { gap: 0 },
  shortcut: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: p.line,
  },
  shortcutText: { fontSize: 14, lineHeight: 22, color: p.ink, flex: 1 },
  chapter: { gap: 8, paddingTop: 8 },
  recommendation: { fontSize: 13, lineHeight: 20, color: p.accent },
  more: { gap: 12 },
  daily: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingVertical: 12,
    minHeight: 48,
    borderTopWidth: 1,
    borderColor: p.line,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    backgroundColor: p.wash,
  },
  dailyText: { fontSize: 13, lineHeight: 20, color: p.ink, flexShrink: 1 },
});
