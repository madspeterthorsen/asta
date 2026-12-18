import { useEffect, useRef } from "react";
import { Animated, Easing } from "react-native";
import { useAppForeground, useReducedMotion } from "../motion";

/** A native-driver clock. No JS frame callbacks, no hidden-screen animation. */
export function useAnimationClock({
  active,
  duration,
  loop = true,
}: {
  active: boolean;
  duration: number;
  loop?: boolean;
}) {
  const value = useRef(new Animated.Value(loop ? 0 : 1)).current;
  const played = useRef(false);
  const reduced = useReducedMotion();
  const foreground = useAppForeground();
  useEffect(() => {
    value.setValue(loop ? 0 : 1);
    if (!active || reduced || !foreground || (!loop && played.current)) return;
    played.current = true;
    value.setValue(0);
    const timing = Animated.timing(value, {
      toValue: 1,
      duration,
      easing: Easing.linear,
      useNativeDriver: true,
      isInteraction: false,
    });
    const animation = loop ? Animated.loop(timing) : timing;
    animation.start();
    return () => {
      animation.stop();
      value.stopAnimation();
      value.setValue(loop ? 0 : 1);
    };
  }, [active, duration, loop, reduced, foreground, value]);
  return value;
}

/** Sample the source's sine/easing functions once; native interpolation renders frames. */
export function sampleCurve(
  clock: Animated.Value,
  fn: (fraction: number) => number,
  steps = 64,
) {
  return clock.interpolate({
    inputRange: Array.from({ length: steps + 1 }, (_, i) => i / steps),
    outputRange: Array.from({ length: steps + 1 }, (_, i) => fn(i / steps)),
  });
}
