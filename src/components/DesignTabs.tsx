import { palette } from "../theme";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Icon } from "./Icon";

const tabs = [
  ["Hjem", "home", "/(tabs)"],
  ["Min rejse", "journey", "/(tabs)/journey"],
  ["Bibliotek", "book", "/(tabs)/library"],
  ["Trivsel", "heart", "/(tabs)/wellbeing"],
  ["Min coach", "chat", "/(tabs)/coach"],
] as const;

export function DesignTabs({
  active,
}: {
  active: "home" | "journey" | "library" | "wellbeing" | "coach";
}) {
  return (
    <View style={s.tabs}>
      {tabs.map(([label, icon, path]) => {
        const selected =
          icon ===
          (active === "library"
            ? "book"
            : active === "wellbeing"
              ? "heart"
              : active === "coach" ? "chat" : active);
        return (
          <Pressable
            key={label}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            aria-current={selected ? "page" : undefined}
            onPress={() => !selected && router.navigate(path)}
            style={s.tab}
          >
            <Icon
              name={icon}
              size={21}
              color={selected ? palette.ink : palette.muted}
            />
            <Text style={[s.label, selected && s.selected]}>{label}</Text>
            <View style={[s.dot, selected && { backgroundColor: palette.accent }]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  tabs: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.canvas,
    paddingTop: 10,
    paddingBottom: 4,
  },
  tab: {
    flex: 1,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  label: { fontSize: 9, color: palette.muted },
  selected: { color: palette.ink, fontWeight: "700" },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: "transparent" },
});
