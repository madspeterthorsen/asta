import { PawLoading } from "./illustrations/PawLoading";
import React, { createContext, useContext, useEffect, useRef } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
  type TextInputProps,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Press, Reveal, useReducedMotion } from "./motion";
import { Icon } from "./Icon";
import { palette, theme as t } from "../theme";
const UiVariant = createContext<"default" | "warm">("default");
export function UiVariantProvider({
  children,
  variant,
}: {
  children: React.ReactNode;
  variant: "default" | "warm";
}) {
  return <UiVariant.Provider value={variant}>{children}</UiVariant.Provider>;
}
const warmPalette = {
  paper: palette.canvas,
  surface: palette.paper,
  ink: palette.ink,
  secondary: palette.muted,
  line: palette.line,
  accent: palette.accent,
  wash: palette.wash,
};
const warmSerif = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "Georgia",
});
export const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: t.white },
  content: {
    padding: 24,
    gap: 24,
    paddingBottom: 36,
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
  },
  title: {
    fontSize: 38,
    lineHeight: 42,
    fontWeight: "700",
    letterSpacing: -1.6,
    color: t.text,
  },
  h2: {
    fontSize: 25,
    lineHeight: 30,
    fontWeight: "700",
    letterSpacing: -0.7,
    color: t.text,
  },
  body: { fontSize: 17, lineHeight: 25, color: t.text },
  small: { fontSize: 13, lineHeight: 19, color: t.muted },
  card: { padding: 24, borderRadius: 28, backgroundColor: t.soft, gap: 14 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  input: {
    borderWidth: 1,
    borderColor: t.border,
    borderRadius: 16,
    minHeight: 58,
    padding: 16,
    fontSize: 17,
    color: t.text,
    backgroundColor: t.white,
  },
  button: {
    minHeight: 58,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 20,
    backgroundColor: t.blue,
  },
  buttonText: { fontSize: 16, fontWeight: "700", color: "white" },
  eyebrow: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.6,
    color: t.blue,
    textTransform: "uppercase",
  },
});
export function Page({
  children,
  blue = false,
  footer,
  header,
  contentKey,
  scrollResetKey,
}: {
  children: React.ReactNode;
  blue?: boolean;
  footer?: React.ReactNode;
  header?: React.ReactNode;
  contentKey?: string | number;
  scrollResetKey?: string | number;
}) {
  const warm = useContext(UiVariant) === "warm";
  const scroll = useRef<ScrollView>(null);
  useEffect(() => {
    if (scrollResetKey !== undefined)
      scroll.current?.scrollTo({ y: 0, animated: false });
  }, [scrollResetKey]);
  return (
    <SafeAreaView
      edges={["top", "bottom", "left", "right"]}
      style={[
        styles.page,
        blue && { backgroundColor: t.blue },
        warm && { backgroundColor: warmPalette.paper },
      ]}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {header && (
          <View
            style={{
              paddingHorizontal: 24,
              paddingTop: 8,
              paddingBottom: 12,
              width: "100%",
              maxWidth: 640,
              alignSelf: "center",
            }}
          >
            {header}
          </View>
        )}
        <ScrollView
          ref={scroll}
          key={contentKey}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.content, warm && { paddingTop: 16 }]}
        >
          <Reveal testID="page-content" style={{ gap: warm ? 20 : 24 }}>
            {children}
          </Reveal>
        </ScrollView>
        {footer && (
          <View
            testID="page-footer"
            style={{
              paddingHorizontal: 24,
              paddingTop: 12,
              paddingBottom: 12,
              borderTopWidth: 1,
              borderTopColor: warm ? warmPalette.line : t.border,
              backgroundColor: warm
                ? warmPalette.paper
                : blue
                  ? t.blue
                  : t.white,
              width: "100%",
              maxWidth: 640,
              alignSelf: "center",
              gap: 8,
            }}
          >
            {footer}
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
export function T({
  children,
  small = false,
  white = false,
}: {
  children: React.ReactNode;
  small?: boolean;
  white?: boolean;
}) {
  const warm = useContext(UiVariant) === "warm";
  return (
    <Text
      style={[
        small ? styles.small : styles.body,
        white && { color: "white" },
        warm && { color: small ? warmPalette.secondary : warmPalette.ink },
      ]}
    >
      {children}
    </Text>
  );
}
export function Title({
  children,
  white = false,
}: {
  children: React.ReactNode;
  white?: boolean;
}) {
  const warm = useContext(UiVariant) === "warm";
  const { height } = useWindowDimensions();
  return (
    <Text
      accessibilityRole="header"
      style={[
        styles.title,
        white && { color: "white" },
        warm && {
          fontFamily: warmSerif,
          fontWeight: "400",
          fontSize: height < 650 ? 29 : 35,
          lineHeight: height < 650 ? 35 : 41,
          letterSpacing: -0.6,
          color: warmPalette.ink,
        },
      ]}
    >
      {children}
    </Text>
  );
}
export function H2({ children }: { children: React.ReactNode }) {
  const warm = useContext(UiVariant) === "warm";
  return (
    <Text
      accessibilityRole="header"
      style={[
        styles.h2,
        warm && {
          fontFamily: warmSerif,
          fontWeight: "400",
          letterSpacing: -0.3,
          color: warmPalette.ink,
        },
      ]}
    >
      {children}
    </Text>
  );
}
export function Eyebrow({ children }: { children: React.ReactNode }) {
  const warm = useContext(UiVariant) === "warm";
  return (
    <Text
      style={[
        styles.eyebrow,
        warm && { color: warmPalette.accent, letterSpacing: 0.8 },
      ]}
    >
      {children}
    </Text>
  );
}
export function Card({
  children,
  blue = false,
}: {
  children: React.ReactNode;
  blue?: boolean;
}) {
  const warm = useContext(UiVariant) === "warm";
  return (
    <View
      style={[
        styles.card,
        blue && { backgroundColor: t.blue },
        warm && {
          backgroundColor: warmPalette.wash,
          padding: 18,
          borderRadius: 8,
        },
      ]}
    >
      {children}
    </View>
  );
}
export function Button({
  label,
  onPress,
  secondary = false,
  disabled = false,
  busy = false,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
  busy?: boolean;
}) {
  const warm = useContext(UiVariant) === "warm";
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: disabled || busy, busy }}
      aria-disabled={disabled || busy}
      aria-busy={busy}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && { backgroundColor: t.soft },
        warm && {
          minHeight: 52,
          borderRadius: 7,
          backgroundColor: secondary ? "transparent" : warmPalette.ink,
          borderWidth: secondary ? 1 : 0,
          borderColor: warmPalette.line,
        },
        disabled ? { opacity: 0.45 } : pressed && { opacity: 0.92 },
      ]}
    >
      <View
        style={{
          flexDirection: "row",
          gap: 12,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={[
            styles.buttonText,
            secondary && { color: t.text },
            warm && {
              color: secondary ? warmPalette.ink : warmPalette.surface,
              fontSize: 15,
              lineHeight: 22,
              flexShrink: 1,
            },
          ]}
        >
          {label}
        </Text>
        {busy ? (
          <PawLoading
            size={25}
            label="Gemmer"
            color={secondary ? (warm ? warmPalette.accent : t.blue) : "white"}
          />
        ) : (
          !secondary && <Icon name="arrow" size={19} color="white" />
        )}
      </View>
    </Press>
  );
}
export function Choice({
  label,
  selected,
  onPress,
  role = "checkbox",
  tabIndex,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  role?: "checkbox" | "radio";
  tabIndex?: 0 | -1;
}) {
  const warm = useContext(UiVariant) === "warm";
  return (
    <Press
      accessibilityRole={role}
      {...(Platform.OS === "web" ? { tabIndex } : {})}
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      aria-checked={selected}
      onPress={onPress}
      style={[
        styles.input,
        styles.row,
        {
          borderColor: selected
            ? warm
              ? warmPalette.accent
              : t.blue
            : warm
              ? warmPalette.line
              : t.border,
          backgroundColor: warm
            ? selected
              ? warmPalette.wash
              : warmPalette.surface
            : selected
              ? "#EFEEFF"
              : t.white,
          ...(warm
            ? {
                minHeight: 52,
                borderRadius: 7,
                paddingVertical: 12,
                paddingHorizontal: 14,
              }
            : {}),
        },
      ]}
    >
      <View
        style={{
          width: 24,
          height: 24,
          borderRadius: warm && role === "checkbox" ? 4 : 12,
          borderWidth: 1.5,
          borderColor: selected
            ? warm
              ? warmPalette.accent
              : t.blue
            : warm
              ? warmPalette.line
              : t.border,
          backgroundColor: selected
            ? warm
              ? warmPalette.accent
              : t.blue
            : "transparent",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {selected && <Icon name="check" color="white" size={15} />}
      </View>
      <Text
        style={[styles.body, { flex: 1 }, warm && { color: warmPalette.ink }]}
      >
        {label}
      </Text>
    </Press>
  );
}
export function SingleChoiceGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string | null;
  onChange: (value: string) => void;
}) {
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (
      ![
        "ArrowDown",
        "ArrowRight",
        "ArrowUp",
        "ArrowLeft",
        "Home",
        "End",
      ].includes(event.key)
    )
      return;
    const controls = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]'),
    );
    const current = controls.findIndex(
      (control) =>
        control === event.target || control.contains(event.target as Node),
    );
    if (current < 0 || !controls.length) return;
    event.preventDefault();
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? controls.length - 1
          : (current +
              (["ArrowUp", "ArrowLeft"].includes(event.key) ? -1 : 1) +
              controls.length) %
            controls.length;
    controls[next].focus();
    onChange(options[next]);
  };
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={{ gap: 12 }}
      {...(Platform.OS === "web" ? { onKeyDown } : {})}
    >
      {options.map((option, index) => (
        <Choice
          key={option}
          role="radio"
          label={option}
          selected={value === option}
          tabIndex={
            value === option || (!options.includes(value || "") && index === 0)
              ? 0
              : -1
          }
          onPress={() => onChange(option)}
        />
      ))}
    </View>
  );
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  const warm = useContext(UiVariant) === "warm";
  return (
    <View style={{ gap: 8 }}>
      <T small>{label}</T>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={warm ? warmPalette.secondary : t.muted}
        {...props}
        style={[
          styles.input,
          warm && {
            backgroundColor: warmPalette.surface,
            color: warmPalette.ink,
            borderColor: warmPalette.line,
            borderRadius: 7,
            minHeight: 52,
            paddingVertical: 12,
            paddingHorizontal: 14,
          },
          props.style,
        ]}
      />
    </View>
  );
}
export function Logo({
  white = false,
  large = false,
}: {
  white?: boolean;
  large?: boolean;
}) {
  return (
    <Image
      accessibilityLabel="Asta"
      source={
        white
          ? require("../../assets/brand/asta-logo-hvid.png")
          : require("../../assets/brand/asta-logo-sort.png")
      }
      resizeMode="contain"
      style={{
        width: large ? 230 : 94,
        height: ((large ? 230 : 94) * 475) / 1182,
      }}
    />
  );
}
export function Back() {
  const warm = useContext(UiVariant) === "warm";
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel="Tilbage"
      style={{ minHeight: 44, justifyContent: "center" }}
      onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
    >
      <Text style={{ fontSize: 17, color: warm ? warmPalette.ink : t.blue }}>
        ← Tilbage
      </Text>
    </Press>
  );
}
export function Header({ name }: { name: string }) {
  return (
    <View style={[styles.row, { justifyContent: "space-between" }]}>
      <Logo />
      <Press
        accessibilityRole="button"
        accessibilityLabel="Åbn profil"
        onPress={() => router.push("/profile")}
        style={{
          width: 48,
          height: 48,
          borderRadius: 24,
          backgroundColor: t.soft,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ fontWeight: "700", fontSize: 19 }}>
          {name.trim().slice(0, 1).toUpperCase() || "☺"}
        </Text>
      </Press>
    </View>
  );
}
export function Progress({ value }: { value: number }) {
  const warm = useContext(UiVariant) === "warm";
  const reduced = useReducedMotion(),
    progress = useRef(new Animated.Value(value)).current;
  useEffect(() => {
    const a = Animated.timing(progress, {
      toValue: value,
      duration: reduced ? 0 : 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    a.start();
    return () => a.stop();
  }, [value, reduced, progress]);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: value }}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      style={{
        height: 5,
        backgroundColor: warm ? warmPalette.line : t.border,
        borderRadius: 3,
        overflow: "hidden",
      }}
    >
      <Animated.View
        style={{
          width: progress.interpolate({
            inputRange: [0, 100],
            outputRange: ["0%", "100%"],
            extrapolate: "clamp",
          }),
          height: 5,
          backgroundColor: warm ? warmPalette.accent : t.blue,
          borderRadius: 3,
        }}
      />
    </View>
  );
}
