import { palette } from "../theme";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { Course } from "../domain/models";
import { items } from "../content";

export function DesignCourse({
  course,
  completed,
  busy,
  onBack,
  onOpen,
}: {
  course?: Course;
  completed: string[];
  busy: boolean;
  onBack: () => void;
  onOpen: () => void;
}) {
  const ids = course?.chapters.flatMap((ch) => ch.items) || [];
  const done = ids.filter((id) => completed.includes(id)).length;
  return (
    <SafeAreaView edges={["top", "left", "right", "bottom"]} style={s.page}>
      <View style={s.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tilbage"
          onPress={onBack}
          style={s.back}
        >
          <Text style={s.body}>← Tilbage</Text>
        </Pressable>
        <Text style={s.meta}>Om forløbet</Text>
      </View>
      <ScrollView contentContainerStyle={s.content}>
        <Text accessibilityRole="header" style={s.title}>
          {course?.title || "Forløbet findes ikke"}
        </Text>
        {course ? (
          <>
            <Text style={s.lead}>{course.description}</Text>
            <Text style={s.meta}>
              {course.chapters.length} kapitler · {ids.length} lektioner ·{" "}
              {done} gennemført
            </Text>
            <Text style={s.body}>
              Læs og øv i det tempo, der passer jer. Alle kapitler er åbne, og I
              kan vende tilbage til dem senere.
            </Text>
            <View>
              {course.chapters.map((chapter, i) => (
                <View key={chapter.id} style={s.chapter}>
                  <Text style={s.number}>{String(i + 1).padStart(2, "0")}</Text>
                  <View style={s.chapterCopy}>
                    <Text accessibilityRole="header" style={s.chapterTitle}>
                      {chapter.title}
                    </Text>
                    {chapter.items.map((id) => (
                      <Text key={id} style={s.lesson}>
                        {items[id].title}
                        {completed.includes(id) ? " · Gennemført" : ""}
                      </Text>
                    ))}
                  </View>
                </View>
              ))}
            </View>
            <Text style={s.meta}>
              Fremgangen viser gennemført indhold. I behøver ikke mestre alt,
              før I går videre.
            </Text>
            <Text style={s.meta}>
              Foreløbigt indhold. Afventer hundefaglig gennemgang.
            </Text>
          </>
        ) : (
          <Text style={s.body}>Find et andet forløb på Min rejse.</Text>
        )}
      </ScrollView>
      <View style={s.footer}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            course ? "Gå til forløbet" : "Tilbage til Min rejse"
          }
          accessibilityState={{ disabled: busy, busy }}
          disabled={busy}
          onPress={onOpen}
          style={({ pressed }) => [
            s.primary,
            (pressed || busy) && { opacity: 0.65 },
          ]}
        >
          <Text style={s.primaryText}>
            {busy
              ? "Gemmer …"
              : course
                ? "Gå til forløbet"
                : "Tilbage til Min rejse"}
          </Text>
          <Text accessible={false} style={s.primaryText}>
            →
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: palette.canvas },
  header: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  back: { minHeight: 48, justifyContent: "center", paddingRight: 16 },
  content: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    padding: 24,
    gap: 20,
  },
  title: {
    fontFamily: Platform.select({
      ios: "Georgia",
      android: "serif",
      default: "Georgia",
    }),
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.5,
    color: palette.ink,
  },
  lead: { fontSize: 19, lineHeight: 28, color: palette.ink },
  body: { fontSize: 16, lineHeight: 25, color: palette.ink },
  meta: { fontSize: 13, lineHeight: 20, color: palette.muted },
  chapter: {
    flexDirection: "row",
    gap: 16,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderColor: palette.line,
  },
  number: { fontSize: 13, lineHeight: 25, color: palette.accent, width: 24 },
  chapterCopy: { flex: 1, gap: 8 },
  chapterTitle: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: "600",
    color: palette.ink,
  },
  lesson: { fontSize: 15, lineHeight: 23, color: palette.muted },
  footer: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    padding: 12,
    paddingHorizontal: 24,
    borderTopWidth: 1,
    borderColor: palette.line,
  },
  primary: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    padding: 16,
    borderRadius: 7,
    backgroundColor: palette.ink,
  },
  primaryText: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "600",
    color: palette.paper,
    flexShrink: 1,
  },
});
