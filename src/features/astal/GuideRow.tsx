import { AppText as Text } from "./Typography";
import React from "react";
import { View } from "react-native";
import { C, Head, Icon, Touch } from "./ui";
import { guideIcon } from "../kb/guideTopics";

export function GuideRow({
  slug,
  title,
  category,
  onPress,
}: {
  slug: string;
  title: string;
  category: string;
  onPress: () => void;
}) {
  return (
    <Touch
      label={title + ", " + category}
      onPress={onPress}
      style={{ backgroundColor: C.panel, borderRadius: 18, marginBottom: 10 }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingVertical: 16,
          paddingHorizontal: 14,
          gap: 12,
        }}
      >
        <View
          style={{
            width: 42,
            height: 42,
            borderRadius: 21,
            backgroundColor: "#2b4936",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon name={guideIcon(slug, category)} size={22} />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={{ color: C.green, fontSize: 15 }}>{category}</Text>
          <Head size={21}>{title}</Head>
        </View>
        <Icon name="chevron" size={16} color={C.muted} />
      </View>
    </Touch>
  );
}
