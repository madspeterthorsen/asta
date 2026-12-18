import { palette } from "../theme";
import React, { createContext, useContext, useEffect, useState } from "react";
import {
  AccessibilityInfo,
  AppState,
  View,
  Pressable,
  type PressableProps,
  type ViewStyle,
  type StyleProp,
} from "react-native";
const ReducedMotion = createContext(true);
const Foreground = createContext(true);
export function MotionProvider({ children }: { children: React.ReactNode }) {
  const [reduced, setReduced] = useState(true);
  const [foreground, setForeground] = useState(
    AppState.currentState === "active",
  );
  useEffect(() => {
    const listener = AppState.addEventListener("change", (state) =>
      setForeground(state === "active"),
    );
    return () => listener.remove();
  }, []);
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => {
        if (mounted) setReduced(v);
      })
      .catch(() => {});
    const listener = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduced,
    );
    return () => {
      mounted = false;
      listener.remove();
    };
  }, []);
  return (
    <Foreground.Provider value={foreground}>
      <ReducedMotion.Provider value={reduced}>
        {children}
      </ReducedMotion.Provider>
    </Foreground.Provider>
  );
}
export const useReducedMotion = () => useContext(ReducedMotion);
export const useAppForeground = () => useContext(Foreground);
// Layout wrappers remain stable while the visual direction is reworked.
export function Reveal({
  children,
  style,
  testID,
}: {
  children: React.ReactNode;
  delay?: number;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View testID={testID} style={style}>
      {children}
    </View>
  );
}

export function Press({ children, style, ...props }: PressableProps) {
  return (
    <Pressable
      {...props}
      style={(state) => [
        typeof style === "function" ? style(state) : style,
        state.pressed && { opacity: 0.78 },
      ]}
    >
      {children}
    </Pressable>
  );
}

export function Halo({ size = 94 }: { size?: number; active?: boolean }) {
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 1,
        borderColor: palette.accent,
        opacity: 0.18,
      }}
    />
  );
}
