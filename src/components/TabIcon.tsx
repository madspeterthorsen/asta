import { View } from "react-native";
import { Icon, type IconName } from "./Icon";
export function TabIcon({
  name,
  focused,
  color,
}: {
  name: IconName;
  focused: boolean;
  color: string;
}) {
  return (
    <View
      style={{
        width: 48,
        height: 32,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 16,
        backgroundColor: focused ? "#E9E3D5" : "transparent",
      }}
    >
      <Icon
        name={name}
        size={22}
        color={color}
        strokeWidth={focused ? 2 : 1.65}
      />
    </View>
  );
}
