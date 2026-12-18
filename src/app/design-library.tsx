import { palette } from "../theme";
import { useRef, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { DesignTabs } from "../components/DesignTabs";
import { topics, searchContent, courses } from "../content";
import { recommendations } from "../domain/rules";
import { useStore } from "../state/provider";

const p = {
  paper: palette.canvas,
  surface: palette.paper,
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
const paramText = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] || "" : value || "";

function TextAction({
  label,
  onPress,
  expanded,
}: {
  label: string;
  onPress: () => void;
  expanded?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={expanded === undefined ? undefined : { expanded }}
      aria-expanded={expanded}
      onPress={onPress}
      style={({ pressed }) => [s.textAction, pressed && { opacity: 0.65 }]}
    >
      <Text style={s.textActionLabel}>{label}</Text>
    </Pressable>
  );
}

export default function DesignLibrary({ embedded = false }: { embedded?: boolean } = {}) {
  const { state, save } = useStore();
  const { height } = useWindowDimensions();
  const params = useLocalSearchParams<{
    query?: string | string[];
    topic?: string | string[];
  }>();
  // The route is the source of truth, including after a content page or reload.
  const query = paramText(params.query);
  const topic = paramText(params.topic);
  const [expanded, setExpanded] = useState(false);
  const scroll = useRef<ScrollView>(null);
  const coursesHeading = useRef<Text>(null);
  const coursesY = useRef(0);
  const found = searchContent(query, topic);
  const allTopics = [...new Set([...state.preferences.topics, ...topics])];
  const recommended =
    courses.find((c) => c.id === recommendations(state.dog)[0]) || courses[0];
  const recommendedOrder = new Map(
    recommended.chapters
      .flatMap((chapter) => chapter.items)
      .map((id, i) => [id, i]),
  );
  const displayed =
    !topic && !query.trim()
      ? [...found].sort(
          (a, b) =>
            (recommendedOrder.get(a.id) ?? recommendedOrder.size) -
            (recommendedOrder.get(b.id) ?? recommendedOrder.size),
        )
      : found;
  const courseLinks = [
    recommended,
    ...courses.filter((course) => course.id !== recommended.id),
  ];
  const openCourse = async (id: string) => {
    if (
      await save((s) => ({
        ...s,
        progress: { ...s.progress, selectedCourse: id },
      }))
    )
      router.navigate("/(tabs)/journey");
  };
  const completed = state.progress.completed;

  return (
    <SafeAreaView style={s.page} edges={embedded ? ["top", "left", "right"] : ["top", "left", "right", "bottom"]}>
      <ScrollView
        ref={scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.content, height < 650 && s.compactContent]}
      >
        <View style={s.header}>
          <Text accessibilityRole="header" style={s.title}>
            Bibliotek
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Åbn hundens profil"
            onPress={() => router.push("/profile")}
            style={({ pressed }) => [s.profile, pressed && { opacity: 0.65 }]}
          >
            <Text style={s.profileText}>
              {state.dog.name.trim().slice(0, 1).toUpperCase() || "•"}
            </Text>
          </Pressable>
        </View>

        <View style={s.search}>
          <Text style={s.meta}>Søg i biblioteket</Text>
          <TextInput
            accessibilityLabel="Søg i biblioteket"
            value={query}
            onChangeText={(value) => router.setParams({ query: value })}
            placeholder="fx ro, gåture eller første nat"
            placeholderTextColor={p.secondary}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            style={s.input}
          />
        </View>

        {(!!query || !!topic) && (
          <View style={s.filters}>
            {!!topic && (
              <View style={s.selectedTopic}>
                <Text style={s.filterLabel}>Emne: {topic}</Text>
                <TextAction
                  label="Vis alle emner"
                  onPress={() => router.setParams({ topic: "" })}
                />
              </View>
            )}
            {!!query && (
              <TextAction
                label="Ryd søgning"
                onPress={() => router.setParams({ query: "" })}
              />
            )}
          </View>
        )}

        {!topic && !query.trim() && (
          <View style={s.topicSection}>
            <View style={s.chips}>
              {(expanded
                ? allTopics
                : allTopics.slice(0, height < 650 ? 2 : 4)
              ).map((t) => (
                <Pressable
                  key={t}
                  accessibilityRole="button"
                  accessibilityLabel={t}
                  onPress={() => router.setParams({ topic: t })}
                  style={({ pressed }) => [
                    s.chip,
                    pressed && { opacity: 0.65 },
                  ]}
                >
                  <Text style={s.chipLabel}>{t}</Text>
                </Pressable>
              ))}
            </View>
            <TextAction
              label={expanded ? "Vis færre emner" : "Vis alle emner"}
              expanded={expanded}
              onPress={() => setExpanded((value) => !value)}
            />
            <TextAction
              label="Se alle forløb"
              onPress={() => {
                if (Platform.OS === "web") coursesHeading.current?.focus();
                scroll.current?.scrollTo({ y: coursesY.current, animated: false });
              }}
            />
          </View>
        )}

        <View style={s.results}>
          <Text
            accessibilityLiveRegion="polite"
            aria-live="polite"
            style={s.meta}
          >
            {found.length} {found.length === 1 ? "resultat" : "resultater"}
          </Text>
          {displayed.map((item) => {
            const done = completed.includes(item.id);
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityLabel={item.title}
                onPress={() =>
                  router.push({
                    pathname: "/content/[id]",
                    params: { id: item.id, design: "warm" },
                  })
                }
                style={({ pressed }) => [s.row, pressed && { opacity: 0.65 }]}
              >
                <View style={s.rowCopy}>
                  <Text style={s.rowTitle}>{item.title}</Text>
                  <Text style={s.meta}>
                    {item.kind === "exercise" ? "Øvelse" : "Artikel"} ·{" "}
                    {item.minutes} min
                    {done
                      ? item.kind === "article"
                        ? " · Læst"
                        : " · Gennemført"
                      : ""}
                  </Text>
                </View>
                <Text accessible={false} style={s.arrow}>
                  →
                </Text>
              </Pressable>
            );
          })}
          {!found.length && (
            <View style={s.empty}>
              <Text accessibilityRole="header" style={s.sectionTitle}>
                Ingen resultater
              </Text>
              <Text style={s.body}>
                {topic
                  ? `Der er ingen resultater i emnet ${topic}${query.trim() ? ` for “${query.trim()}”` : ""}. Vælg “Vis alle emner” for at søge i hele biblioteket.`
                  : "Prøv et kortere søgeord, eller ryd søgningen for at se alt indhold."}
              </Text>
            </View>
          )}
        </View>

        {!topic && !query.trim() && (
          <View style={s.courses} onLayout={event => { coursesY.current = event.nativeEvent.layout.y; }}>
            <Text
              ref={coursesHeading}
              accessibilityRole="header"
              {...(Platform.OS === "web" ? { tabIndex: -1 } : {})}
              style={s.sectionTitle}
            >
              Forløb
            </Text>
            {courseLinks.map((course) => (
              <Pressable
                key={course.id}
                accessibilityRole="button"
                accessibilityLabel={course.title}
                onPress={() => void openCourse(course.id)}
                style={({ pressed }) => [s.row, pressed && { opacity: 0.65 }]}
              >
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={s.rowTitle}>{course.title}</Text>
                  {course.id === "new-home" && <Text style={s.meta}>Forberedelse og ankomst i alle aldre</Text>}
                  {course.id === "arrival" && <Text style={s.meta}>Fra forberedelse til hvalpens første uger</Text>}
                </View>
                <Text accessible={false} style={s.arrow}>
                  →
                </Text>
              </Pressable>
            ))}
            <TextAction
              label="Redigér mine emner"
              onPress={() => router.push("/topics")}
            />
          </View>
        )}
      </ScrollView>
      {!embedded && <DesignTabs active="library" />}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: p.paper },
  content: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 32,
    gap: 22,
  },
  compactContent: { paddingTop: 12, gap: 16 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
  },
  title: {
    fontFamily: serif,
    fontSize: 36,
    lineHeight: 43,
    color: p.ink,
    letterSpacing: -0.8,
  },
  profile: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: p.line,
    justifyContent: "center",
    alignItems: "center",
  },
  profileText: { color: p.ink, fontSize: 15 },
  search: { gap: 8 },
  input: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: p.line,
    borderRadius: 7,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: p.surface,
    fontSize: 16,
    lineHeight: 24,
    color: p.ink,
  },
  meta: { fontSize: 13, lineHeight: 20, color: p.secondary },
  body: { fontSize: 17, lineHeight: 26, color: p.ink },
  filters: { gap: 0 },
  selectedTopic: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    columnGap: 14,
  },
  filterLabel: { fontSize: 14, lineHeight: 22, color: p.ink },
  textAction: {
    minHeight: 44,
    justifyContent: "center",
    alignSelf: "flex-start",
    paddingVertical: 10,
  },
  textActionLabel: {
    fontSize: 14,
    lineHeight: 22,
    color: p.accent,
    fontWeight: "600",
  },
  topicSection: { gap: 0 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    minHeight: 44,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: p.line,
    borderRadius: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  chipLabel: { fontSize: 14, lineHeight: 22, color: p.ink },
  results: { gap: 0 },
  row: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 18,
    borderBottomWidth: 1,
    borderColor: p.line,
    paddingVertical: 16,
  },
  rowCopy: { flex: 1, gap: 5 },
  rowTitle: { fontSize: 17, lineHeight: 25, color: p.ink },
  arrow: { fontSize: 19, color: p.secondary },
  empty: { gap: 12, paddingTop: 18, paddingBottom: 10 },
  sectionTitle: {
    fontFamily: serif,
    fontSize: 25,
    lineHeight: 32,
    color: p.ink,
    letterSpacing: -0.25,
  },
  courses: { gap: 4, marginTop: 8 },
});
