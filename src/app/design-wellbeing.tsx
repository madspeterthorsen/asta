import { palette } from "../theme";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { DesignTabs } from "../components/DesignTabs";
import { items } from "../content";
import { useStore } from "../state/provider";

export default function DesignWellbeing({ embedded = false }: { embedded?: boolean } = {}) {
  const { height } = useWindowDimensions();
  const { state } = useStore();
  const open = (id: string) =>
    router.push({ pathname: "/content/[id]", params: { id, design: "warm" } });
  const status = (id: string) => {
    const item = items[id];
    return `${item.kind === "article" ? "Artikel" : "Øvelse"} · ${item.minutes} min${state.progress.completed.includes(id) ? (item.kind === "article" ? " · Læst" : " · Gennemført") : ""}`;
  };
  return (
    <SafeAreaView style={s.page} edges={embedded ? ["top", "left", "right"] : ["top", "left", "right", "bottom"]}>
      <ScrollView contentContainerStyle={[s.content, height < 650 && { gap: 20 }]}>
        <View style={s.header}>
          <Text accessibilityRole="header" style={s.title}>
            Mad og trivsel
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Åbn hundens profil"
            onPress={() => router.push("/profile")}
            style={s.profile}
          >
            <Text style={s.body}>
              {state.dog.name.trim().slice(0, 1).toUpperCase() || "•"}
            </Text>
          </Pressable>
        </View>
        <Text style={s.body}>
          Giv plads til hvile, gode rutiner og rolige måltider.
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={items.food.title}
          onPress={() => open("food")}
          style={({ pressed }) => [s.feature, height < 650 && s.compactFeature, pressed && { opacity: 0.65 }]}
        >
          <Text style={s.eyebrow}>MÅLTIDER</Text>
          <Text style={s.featureTitle}>{items.food.title}</Text>
          <View style={s.metaRow}>
            <Text style={s.meta}>{status("food")}</Text>
            <Text accessible={false} style={s.arrow}>
              →
            </Text>
          </View>
        </Pressable>
        <View>
          <Text accessibilityRole="header" style={s.sectionTitle}>
            Hvile og hverdag
          </Text>
          {["pause", "routine", "settle"].map((id) => (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={items[id].title}
              onPress={() => open(id)}
              style={({ pressed }) => [s.row, pressed && { opacity: 0.65 }]}
            >
              <View style={s.rowCopy}>
                <Text style={s.rowTitle}>{items[id].title}</Text>
                <Text style={s.meta}>{items[id].purpose}</Text>
                <Text style={s.meta}>{status(id)}</Text>
              </View>
              <Text accessible={false} style={s.arrow}>
                →
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={s.note}>
          Er du bekymret for din hunds helbred eller appetit, så kontakt en
          dyrlæge. Her finder du generel inspiration til hverdagen.
        </Text>
      </ScrollView>
      {!embedded && <DesignTabs active="wellbeing" />}
    </SafeAreaView>
  );
}

const serif = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "Georgia",
});
const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: palette.canvas },
  content: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    padding: 24,
    paddingTop: 16,
    gap: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
  },
  title: {
    flex: 1,
    fontFamily: serif,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.5,
    color: palette.ink,
  },
  profile: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: palette.line,
    alignItems: "center",
    justifyContent: "center",
  },
  body: { fontSize: 17, lineHeight: 26, color: palette.ink },
  feature: {
    backgroundColor: palette.paper,
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: 12,
    padding: 20,
    gap: 14,
  },
  compactFeature: { padding: 16, gap: 12 },
  eyebrow: {
    fontSize: 11,
    lineHeight: 17,
    letterSpacing: 1.1,
    fontWeight: "600",
    color: palette.accent,
  },
  featureTitle: {
    fontFamily: serif,
    fontSize: 27,
    lineHeight: 33,
    color: palette.ink,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  meta: { fontSize: 13, lineHeight: 20, color: palette.muted },
  arrow: { fontSize: 20, color: palette.ink },
  sectionTitle: {
    fontFamily: serif,
    fontSize: 24,
    lineHeight: 31,
    color: palette.ink,
    marginBottom: 6,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    borderBottomWidth: 1,
    borderColor: palette.line,
    paddingVertical: 18,
  },
  rowCopy: { flex: 1, gap: 5 },
  rowTitle: { fontSize: 17, lineHeight: 25, color: palette.ink },
  note: { fontSize: 13, lineHeight: 21, color: palette.muted, paddingTop: 8 },
});
