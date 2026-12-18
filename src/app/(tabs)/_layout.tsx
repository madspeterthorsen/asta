import { palette } from "../../theme";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Tabs, Redirect, usePathname } from "expo-router";
import { TabIcon } from "../../components/TabIcon";
import type { IconName } from "../../components/Icon";
import { useReducedMotion } from "../../components/motion";
import { useStore } from "../../state/provider";

export default function Layout() {
  const reduced = useReducedMotion();
  const insets = useSafeAreaInsets();
  const { state } = useStore();
  const path = usePathname();
  if (path !== "/" && !state.onboarding.completed) return <Redirect href="/" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.ink,
        tabBarInactiveTintColor: palette.muted,
        tabBarStyle: {
          backgroundColor: palette.canvas,
          borderTopColor: palette.line,
          paddingTop: 8,
          paddingBottom: Math.max(8, insets.bottom),
          height: 72 + insets.bottom,
          elevation: 0,
        },
        tabBarItemStyle: { minHeight: 52 },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "600",
          marginHorizontal: 0,
        },
        animation: reduced ? "none" : "fade",
      }}
    >
      {[
        ["index", "Hjem", "home"],
        ["journey", "Min rejse", "journey"],
        ["library", "Bibliotek", "book"],
        ["wellbeing", "Trivsel", "heart"],
        ["coach", "Min coach", "chat"],
      ].map(([name, title, icon]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ color, focused }) => (
              <TabIcon
                name={icon as IconName}
                focused={focused}
                color={focused ? palette.ink : palette.muted}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
