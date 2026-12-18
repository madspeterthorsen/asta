import { Animated, View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { sampleCurve, useAnimationClock } from "./animationTiming";

const medal =
  Array.from({ length: 40 }, (_, i) => {
    const angle = (i * Math.PI) / 20,
      r = i % 2 ? 44 : 49;
    return `${i ? "L" : "M"}${Math.cos(angle) * r} ${Math.sin(angle) * r}`;
  }).join(" ") + "Z";

/** ZIP success animation: one medal reveal, drawn check, 18 confetti pieces. */
export function PawCelebration({
  active = true,
  size = 100,
  color = "#176B4D",
  style,
}: {
  active?: boolean;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const clock = useAnimationClock({ active, duration: 2100, loop: false });
  const unit = size / 180;
  const scale = sampleCurve(clock, (fraction) => {
    const p = Math.min((fraction * 2.1) / 0.65, 1);
    return Math.max(
      0.01,
      p === 1
        ? 1
        : 1 + 2.70158 * Math.pow(p - 1, 3) + 1.70158 * Math.pow(p - 1, 2),
    );
  });
  return (
    <View
      testID="asta-paw-celebration"
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      style={[{ width: size, height: size }, style]}
    >
      <Animated.View
        style={{
          position: "absolute",
          width: size,
          height: size,
          transform: [{ scale }],
        }}
      >
        <Svg width={size} height={size} viewBox="-90 -80 180 180">
          <Path
            d="M-29 19 L-37 65 L-18 55 L-5 67 L4 28Z M29 19 L37 65 L18 55 L5 67 L-4 28Z"
            fill={color}
          />
          <Path d={medal} fill={color} />
          <Circle r={35} fill="#FFFFFF" opacity={0.18} />
        </Svg>
        <Animated.View
          style={{
            position: "absolute",
            left: 63 * unit,
            top: 54 * unit,
            height: 52 * unit,
            overflow: "hidden",
            width: 52 * unit,
            opacity: sampleCurve(clock, (p) =>
              Math.min(1, Math.max(0, (p * 2.1 - 0.35) / 0.35)),
            ),
          }}
        >
          <Svg width={52 * unit} height={52 * unit} viewBox="-26 -24 52 52">
            <Path
              d="M-17 1 L-5 13 L20 -13"
              stroke="#FFFDF7"
              strokeWidth={7}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </Svg>
        </Animated.View>
      </Animated.View>
      {Array.from({ length: 18 }, (_, i) => {
        const angle = (i / 18) * Math.PI * 2;
        return (
          <Animated.View
            key={i}
            style={{
              position: "absolute",
              left: size / 2 - 2 * unit,
              top: 73 * unit,
              width: 4 * unit,
              height: 7 * unit,
              borderRadius: unit,
              backgroundColor: [color, "#D5A54A", "#8BBCA6"][i % 3],
              opacity: sampleCurve(clock, (p) =>
                Math.max(0, 1 - (p * 2.1) / 2),
              ),
              transform: [
                {
                  translateX: sampleCurve(
                    clock,
                    (p) =>
                      Math.cos(angle) *
                      (1 - Math.exp(-p * 2.1 * 3)) *
                      74 *
                      unit,
                  ),
                },
                {
                  translateY: sampleCurve(
                    clock,
                    (p) =>
                      (Math.sin(angle) * (1 - Math.exp(-p * 2.1 * 3)) * 74 +
                        Math.pow(p * 2.1, 2) * 18) *
                      unit,
                  ),
                },
                {
                  rotate: clock.interpolate({
                    inputRange: [0, 1],
                    outputRange: [`${angle}rad`, `${angle + 6.3}rad`],
                  }),
                },
              ],
            }}
          />
        );
      })}
    </View>
  );
}
