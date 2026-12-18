import { Animated, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";
import { sampleCurve, useAnimationClock } from "./animationTiming";

/** Small independent scene details. The illustrated dog never moves or distorts. */
export function SceneAccents({
  active = false,
  variant = "leaf",
  size = 30,
  style,
}: {
  active?: boolean;
  variant?: "leaf" | "curiosity" | "celebration";
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const clock = useAnimationClock({ active, duration: 6200 });
  const leaf = variant === "leaf";
  return (
    <Animated.View
      testID={`asta-scene-${variant}`}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      style={[
        { width: size, height: size },
        style,
        {
          opacity: sampleCurve(clock, (p) =>
            leaf ? 1 : 0.65 + 0.35 * Math.cos(p * Math.PI * 2),
          ),
          transform: [
            {
              translateX: sampleCurve(clock, (p) =>
                leaf ? Math.sin(p * Math.PI * 2) * 4 : 0,
              ),
            },
            {
              translateY: sampleCurve(
                clock,
                (p) => Math.sin(p * Math.PI * 2) * (leaf ? 3 : 1.5),
              ),
            },
            {
              rotate: sampleCurve(
                clock,
                (p) => Math.sin(p * Math.PI * 2) * (leaf ? 8 : 0),
              ).interpolate({
                inputRange: [-8, 8],
                outputRange: ["-8deg", "8deg"],
              }),
            },
          ],
        },
      ]}
    >
      <Svg width={size} height={size} viewBox="0 0 40 40">
        {leaf ? (
          <>
            <Path
              d="M9 29 C3 20 11 9 31 8 C33 18 27 28 17 29 C13 30 11 29 9 29Z"
              fill="#A9BC77"
              stroke="#33483A"
              strokeWidth={1.1}
              strokeLinejoin="round"
            />
            <Path
              d="M6 34 Q13 22 27 12 M14 24 L13 17 M20 18 L26 19"
              fill="none"
              stroke="#33483A"
              strokeWidth={1.1}
              strokeLinecap="round"
            />
          </>
        ) : variant === "curiosity" ? (
          <Path
            d="M11 26 Q9 21 6 19 M19 22 L18 12 M26 24 Q29 20 32 19"
            fill="none"
            stroke="#526643"
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        ) : (
          <Path
            d="M20 5 Q21 16 30 18 Q21 20 20 31 Q18 20 9 18 Q18 16 20 5Z M32 5 L32 11 M29 8 L35 8 M6 28 L6 34 M3 31 L9 31"
            fill="#E8B557"
            stroke="#6C542A"
            strokeWidth={1.1}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}
      </Svg>
    </Animated.View>
  );
}
