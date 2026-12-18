import { DogIllustration, lessonArtwork } from "./DogIllustration";
import { Icon } from "./Icon";
import { Press } from "./motion";
import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { Card, Eyebrow, H2, T, styles } from "./ui";
import type { ContentItem } from "../domain/models";
import { theme as t } from "../theme";
export const openContent = (id: string) =>
  router.push({ pathname: "/content/[id]", params: { id } });
export function ContentRow({
  item,
  completed = false,
}: {
  item: ContentItem;
  completed?: boolean;
}) {
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={`${item.title}${completed ? ", gennemført" : ""}`}
      onPress={() => openContent(item.id)}
      style={[
        styles.row,
        { paddingVertical: 18, borderBottomWidth: 1, borderColor: t.border },
      ]}
    >
      <DogIllustration
        name={lessonArtwork[item.id] || "contact"}
        size={64}
        backdrop
      />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={{ fontSize: 17, fontWeight: "700", color: t.text }}>
          {item.title}
        </Text>
        <T small>
          {item.kind === "exercise" ? "Øvelse" : "Artikel"} · {item.minutes} min
          {completed ? " · Gennemført" : ""}
        </T>
      </View>
      <Icon name="arrow" size={18} color={t.muted} />
    </Press>
  );
}
export function TopicPills({
  topics,
  onPress,
}: {
  topics: string[];
  onPress: (topic: string) => void;
}) {
  return (
    <View style={styles.wrap}>
      {topics.map((topic) => (
        <Press
          accessibilityRole="button"
          key={topic}
          onPress={() => onPress(topic)}
          style={{
            padding: 14,
            minHeight: 44,
            borderRadius: 30,
            borderWidth: 1,
            borderColor: t.border,
          }}
        >
          <Text style={{ color: t.blue, fontSize: 15 }}>{topic} ↗</Text>
        </Press>
      ))}
    </View>
  );
}
