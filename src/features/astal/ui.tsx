import { AppText as Text } from "./Typography";
import React, { useRef } from "react";
import {
  Animated,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
  type TextStyle,
} from "react-native";
import Svg, { Path, Circle, Rect } from "react-native-svg";
import { useReducedMotion } from "../../components/motion";
export const C = {
  cream: "#10231b",
  paper: "#192f25",
  green: "#e4f8bc",
  dark: "#fffcf0",
  muted: "#becabe",
  line: "#35483e",
  sage: "#223b2e",
  panel: "#1b3428",
  error: "#ffb8a7",
};
export const serif = "ASTA-Display";
export function Head({
  children,
  size = 29,
  style,
}: {
  children: React.ReactNode;
  size?: number;
  style?: StyleProp<TextStyle>;
}) {
  return (
    <Text
      accessibilityRole="header"
      style={[
        {
          fontFamily: serif,
          fontSize: size,
          lineHeight: size * 1.12,
          color: C.dark,
          letterSpacing: -size * 0.054,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
export function Copy({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
}) {
  return (
    <Text style={[{ fontSize: 15, lineHeight: 23, color: C.muted }, style]}>
      {children}
    </Text>
  );
}
export function Eyebrow({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
}) {
  return (
    <Text
      style={[
        {
          fontSize: 11,
          fontWeight: "600",
          letterSpacing: 1.1,
          color: C.muted,
          lineHeight: 16,
          textTransform: "uppercase",
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
export function Touch({
  children,
  onPress,
  label,
  style,
  disabled = false,
  role = "button",
  selected,
  expanded,
}: {
  children: React.ReactNode;
  onPress: () => void;
  label?: string;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  role?: "button" | "tab";
  selected?: boolean;
  expanded?: boolean;
}) {
  const reduced = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const move = (to: number) =>
    Animated.timing(scale, {
      toValue: to,
      duration: to === 1 ? 180 : 85,
      useNativeDriver: true,
    }).start();
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityState={{ selected, expanded, disabled }}
      aria-selected={selected}
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => !reduced && move(0.978)}
      onPressOut={() => !reduced && move(1)}
      style={style}
    >
      <Animated.View
        style={{ transform: [{ scale }], opacity: disabled ? 0.45 : 1 }}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}
export function Button({
  label,
  onPress,
  secondary = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Touch
      onPress={onPress}
      label={label}
      disabled={disabled}
      style={{
        borderRadius: 30,
        backgroundColor: secondary ? C.sage : C.green,
      }}
    >
      <View
        style={{
          minHeight: 52,
          paddingHorizontal: 24,
          paddingVertical: 14,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <Text
          style={{
            color: secondary ? C.dark : C.paper,
            fontSize: 15,
            fontWeight: "600",
            flexShrink: 1,
          }}
        >
          {label}
        </Text>
        <Icon name="arrow" color={secondary ? C.dark : C.paper} size={20} />
      </View>
    </Touch>
  );
}
export function Art({
  source,
  style,
  label,
}: {
  source: ImageSourcePropType;
  style?: StyleProp<ViewStyle>;
  label?: string;
}) {
  return (
    <Image
      source={source}
      resizeMode="cover"
      accessibilityLabel={label}
      accessible={!!label}
      style={[{ width: "100%", height: 160, borderRadius: 16 }, style as any]}
    />
  );
}
export function EditorialRow({
  title,
  detail,
  image,
  divided = true,
  onPress,
}: {
  title: string;
  detail: string;
  image: ImageSourcePropType;
  divided?: boolean;
  onPress: () => void;
}) {
  return (
    <Touch
      label={`${title}. ${detail}`}
      onPress={onPress}
      style={{
        borderBottomWidth: divided ? StyleSheet.hairlineWidth : 0,
        borderColor: C.line,
      }}
    >
      <View
        style={{
          minHeight: 75,
          paddingVertical: 9,
          paddingRight: 10,
          flexDirection: "row",
          alignItems: "center",
          gap: 14,
        }}
      >
        <Art source={image} style={{ width: 49, height: 48 }} />
        <View style={{ flex: 1 }}>
          <Text
            style={{
              color: C.dark,
              fontSize: 16,
              fontWeight: "600",
              lineHeight: 22,
            }}
          >
            {title}
          </Text>
          <Copy style={{ fontSize: 13, lineHeight: 18, marginTop: 4 }}>
            {detail}
          </Copy>
        </View>
        <Icon name="chevron" color={C.dark} size={14} />
      </View>
    </Touch>
  );
}

export function Icon({
  name,
  size = 24,
  color = C.green,
}: {
  name: string;
  size?: number;
  color?: string;
}) {
  const p: Record<string, string> = {
    spark: "M10 3Q11 11 18 12Q11 13 10 21Q9 13 2 12Q9 11 10 3Z M19 2V8M16 5H22",
    target:
      "M20.7 10A9 9 0 1 1 14 3.3M17 11A5 5 0 1 1 13 7M12 12L18 6M17 7V4L20 1.8V4H22.2L20 7Z",
    sprout:
      "M12 21V15C12 10 15 4 22 4C22 11 17 14 12 14M12 17C6 17 2 14 2 8C8 8 12 11 12 17M6 21H18",
    trail:
      "M6 21C-1 16 15 16 9 12C3 8 10 6 13 6M20 6A3 3 0 1 1 14 6A3 3 0 1 1 20 6M12 21L17 13L22 21Z",
    bone: "M5 13L13 5C12 1 18 0 18.5 5.5C24 6 23 12 19 11L11 19C12 23 6 24 5.5 18.5C0 18 1 12 5 13Z",
    door: "M3 21H21M5 21V4H17V20M5 4L13 2V21M10 12V13",
    sound: "M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19",
    medal:
      "M19 9A7 7 0 1 1 5 9A7 7 0 1 1 19 9M7 14L5 22L12 19L19 22L17 14M9 9L11 11L15 7",
    eye: "M2 12Q12 -3 22 12Q12 27 2 12Z M15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12",
    friends:
      "M14 8a4 4 0 1 1-8 0a4 4 0 1 1 8 0 M3 20c0-8 14-8 14 0 M17 5a3 3 0 0 1 0 6 M18 14q4 1 4 6",
    flag: "M5 22V4Q9 1 13 4T21 4V14Q17 17 13 14T5 14",
    book: "M5 19V5Q5 3 7 3H20V21H7A2 2 0 0 1 7 17H20 M9 7H16 M9 11H13",
    heart: "M12 21L4 13C-3 5 7 -1 12 7C17 -1 27 5 20 13Z",
    paw: "M5 18C5 16 9 11 12 11S19 16 19 18Q19 22 15 21Q12 20 9 21Q5 22 5 18Z M10.5 5a2 2.7 0 1 1-4 0a2 2.7 0 1 1 4 0M17.5 5a2 2.7 0 1 1-4 0a2 2.7 0 1 1 4 0 M5.5 10a1.8 2.3 0 1 1-3.6 0a1.8 2.3 0 1 1 3.6 0 M22 10a1.8 2.3 0 1 1-3.6 0a1.8 2.3 0 1 1 3.6 0",
    home: "M3 10 12 3 21 10V21H15V14H9V21H3Z",
    chat: "M4.6 16.4A9.1 8.6 0 1 1 9 20L3 22Z M9 9H16 M9 13H14",
    play: "M6 4Q6 2 8 3L21 11Q22.5 12 21 13L8 21Q6 22 6 20Z",
    water:
      "M12 2C10 6 4 11 5 15A7 7 0 1 0 19 15C19 11 14 5 12 2Z M8.5 15Q9 18 12 18",
    moon: "M19 15A9 9 0 0 1 9 3A9.6 9.6 0 1 0 21 15Z M17 3V9 M14 6H20",
    food: "M2 10H22L19 19H5Z M5 10Q5 5 9 7A4 4 0 0 1 16 6Q20 5 20 10 M4 19H20",
    sunrise: "M2 16H22M6 16A6 6 0 0 1 18 16M12 3V6M4 7L6 9M18 9L20 7M7 20H17",
    explore: "m16 8-3 5-5 3 3-5 5-3",
    journey: "M3 5L9 3L15 5L21 3V19L15 21L9 19L3 21Z M9 3V19 M15 5V21",
    plan: "M6 3v4M18 3v4M3 10h18M7 14h3M14 14h3M7 18h3",
    progress: "M3 21V15 M9 21V7 M15 21V12 M21 21V3",
    profile: "M4 21c0-9 16-9 16 0",
    arrow: "M5 12h14m-5-5 5 5-5 5",
    back: "M19 12H5m5-5-5 5 5 5",
    check: "m5 12 4 4L19 6",
    search: "m16 16 5 5",
    close: "m6 6 12 12M6 18 18 6",
    plus: "M12 5v14M5 12h14",
    sun: "M12 2v2M12 20v2M2 12h2M20 12h2M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2",
    clock: "M12 6v6l4 2",
    chevron: "m9 5 7 7-7 7",
  };
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      {...(Platform.OS === "web"
        ? { "aria-hidden": true }
        : { accessible: false })}
      fill="none"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {["explore", "clock"].includes(name) && <Circle cx={12} cy={12} r={9} />}
      {name === "profile" && <Circle cx={12} cy={7} r={4} />}
      {name === "search" && <Circle cx={10} cy={10} r={7} />}
      {name === "sun" && <Circle cx={12} cy={12} r={4} />}
      {name === "plan" && <Rect x={3} y={5} width={18} height={17} rx={3} />}
      <Path
        fill={name === "play" ? color : "none"}
        color={color}
        d={p[name] || p.arrow}
      />
    </Svg>
  );
}
export const S = StyleSheet.create({
  section: { marginTop: 42 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  label: { fontSize: 14, color: C.dark },
  muted: { fontSize: 13, lineHeight: 20, color: C.muted },
  link: { color: C.green, fontSize: 13, fontWeight: "600" },
  input: {
    backgroundColor: C.paper,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 18,
    padding: 14,
    minHeight: 48,
    fontSize: 16,
    color: C.dark,
  },
  card: { borderRadius: 28, overflow: "hidden" },
  divider: { height: 1, backgroundColor: C.line, marginVertical: 20 },
});
