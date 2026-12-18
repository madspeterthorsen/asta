import { palette } from "../theme";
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
import { searchContent } from "../content";
import { recommendedTopics } from "../domain/rules";
import { useStore } from "../state/provider";

const p = {
  paper: palette.canvas,
  surface: palette.paper,
  ink: palette.ink,
  secondary: palette.muted,
  line: palette.line,
  accent: palette.accent,
};
const serif = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "Georgia",
});

export default function DesignCoach({ embedded = false }: { embedded?: boolean } = {}) {
  const { state } = useStore();
  const { height } = useWindowDimensions();
  const params = useLocalSearchParams<{ query?: string | string[] }>();
  const query = Array.isArray(params.query)
    ? params.query[0] || ""
    : params.query || "";
  const searching = !!query.trim();
  const found = searching ? searchContent(query) : [];
  const topics = [
    ...new Set([...recommendedTopics(state.dog), "Bid", "Alene hjemme"]),
  ];
  return (
    <SafeAreaView style={s.page} edges={embedded ? ["top", "left", "right"] : ["top", "left", "right", "bottom"]}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.content, height < 650 && s.compact]}
      >
        <View style={s.header}>
          <Text accessibilityRole="header" style={s.title}>
            Min coach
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
        <Text style={s.body}>Find hjælp i Astas artikler og øvelser.</Text>
        <View style={s.search}>
          <Text style={s.meta}>Søg efter et emne</Text>
          <TextInput
            accessibilityLabel="Søg efter et emne"
            value={query}
            onChangeText={(value) => router.setParams({ query: value })}
            placeholder="fx alene hjemme"
            placeholderTextColor={p.secondary}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            style={s.input}
          />
          {!!query && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ryd søgning"
              onPress={() => router.setParams({ query: "" })}
              style={({ pressed }) => [
                s.textButton,
                pressed && { opacity: 0.65 },
              ]}
            >
              <Text style={s.link}>Ryd søgning</Text>
            </Pressable>
          )}
        </View>
        {searching ? (
          <View>
            <Text
              accessibilityLiveRegion="polite"
              aria-live="polite"
              style={s.meta}
            >
              {found.length > 6
                ? `Viser 6 af ${found.length} resultater`
                : `${found.length} ${found.length === 1 ? "resultat" : "resultater"}`}
            </Text>
            {found.slice(0, 6).map((item) => {
              const done = state.progress.completed.includes(item.id);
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
                  Ingen match endnu
                </Text>
                <Text style={s.body}>
                  Prøv fx ro, kontakt eller gåture. Du kan også rydde søgningen
                  og vælge et emne.
                </Text>
              </View>
            )}
            {found.length > 6 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Se alle resultater"
                onPress={() =>
                  router.push({
                    pathname: "/(tabs)/library",
                    params: { query },
                  })
                }
                style={({ pressed }) => [s.row, pressed && { opacity: 0.65 }]}
              >
                <Text style={s.link}>Se alle resultater</Text>
                <Text accessible={false} style={s.arrow}>
                  →
                </Text>
              </Pressable>
            )}
          </View>
        ) : (
          <View style={s.suggestions}>
            <Text accessibilityRole="header" style={s.sectionTitle}>
              Hvad fylder lige nu?
            </Text>
            <View style={s.chips}>
              {topics.map((topic) => (
                <Pressable
                  key={topic}
                  accessibilityRole="button"
                  accessibilityLabel={topic}
                  onPress={() => router.setParams({ query: topic })}
                  style={({ pressed }) => [
                    s.chip,
                    pressed && { opacity: 0.65 },
                  ]}
                >
                  <Text style={s.chipText}>{topic}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}
        <View style={s.explanation}>
          <Text accessibilityRole="header" style={s.explanationTitle}>
            Personlig chat kommer senere
          </Text>
          <Text style={s.explanationText}>
            Her søger du i Astas artikler og øvelser. Du skriver ikke med en træner
            eller en AI.
          </Text>
        </View>
        <Text style={s.note}>
          Ved sygdom eller vedvarende alvorlig uro, angst eller aggression:
          kontakt en dyrlæge eller en kvalificeret adfærdsfaglig person for
          individuel hjælp.
        </Text>
      </ScrollView>
      {!embedded && <DesignTabs active="coach" />}
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  explanationTitle: { fontSize: 16, lineHeight: 24, fontWeight: "600", color: p.secondary },
  explanationText: { fontSize: 14, lineHeight: 22, color: p.secondary },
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
  compact: { paddingTop: 12, gap: 16 },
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
    alignItems: "center",
    justifyContent: "center",
  },
  body: { fontSize: 17, lineHeight: 26, color: p.ink },
  meta: { fontSize: 13, lineHeight: 20, color: p.secondary },
  search: { gap: 8 },
  input: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: p.line,
    backgroundColor: p.surface,
    borderRadius: 7,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    lineHeight: 24,
    color: p.ink,
  },
  textButton: {
    minHeight: 44,
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  link: { fontSize: 14, lineHeight: 22, fontWeight: "600", color: p.accent },
  row: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 18,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: p.line,
  },
  rowCopy: { flex: 1, gap: 5 },
  rowTitle: { fontSize: 17, lineHeight: 25, color: p.ink },
  arrow: { fontSize: 19, color: p.secondary },
  sectionTitle: {
    fontFamily: serif,
    fontSize: 25,
    lineHeight: 32,
    color: p.ink,
    letterSpacing: -0.25,
  },
  suggestions: { gap: 14 },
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
  chipText: { fontSize: 14, lineHeight: 22, color: p.ink },
  empty: { gap: 12, paddingTop: 18 },
  explanation: {
    borderTopWidth: 1,
    borderColor: p.line,
    paddingTop: 22,
    gap: 12,
  },
  note: { fontSize: 13, lineHeight: 21, color: p.secondary },
});
