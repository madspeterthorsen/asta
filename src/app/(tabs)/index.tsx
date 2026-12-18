import { Tabs } from "expo-router";
import AstalApp from "../../features/astal/AstalApp";
export default function Screen() {
  return (
    <>
      <Tabs.Screen options={{ tabBarStyle: { display: "none" } }} />
      <AstalApp />
    </>
  );
}
