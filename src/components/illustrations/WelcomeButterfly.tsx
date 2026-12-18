import { Animated, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";
import { sampleCurve, useAnimationClock } from "./animationTiming";

/** The ZIP welcome flight, applied only to a separate butterfly. Asta stays undistorted. */
export function WelcomeButterfly({
  active = true,
  size = 30,
  style,
}: {
  active?: boolean;
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const horizontal = useAnimationClock({
    active,
    duration: ((2 * Math.PI) / 1.5) * 1000,
  });
  const vertical = useAnimationClock({
    active,
    duration: ((2 * Math.PI) / 2.5) * 1000,
  });
  const tilt = useAnimationClock({
    active,
    duration: ((2 * Math.PI) / 2.3) * 1000,
  });
  const wings = useAnimationClock({
    active,
    duration: ((2 * Math.PI) / 14) * 1000,
  });
  return (
    <Animated.View
      testID="asta-welcome-butterfly"
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      style={[
        { width: size, height: size },
        style,
        {
          transform: [
            {
              translateX: sampleCurve(
                horizontal,
                (p) => Math.sin(p * 2 * Math.PI) * 12,
              ),
            },
            {
              translateY: sampleCurve(
                vertical,
                (p) => Math.sin(p * 2 * Math.PI) * 7,
              ),
            },
            {
              rotate: sampleCurve(
                tilt,
                (p) => Math.sin(p * 2 * Math.PI) * 0.12,
              ).interpolate({
                inputRange: [-0.12, 0.12],
                outputRange: ["-.12rad", ".12rad"],
              }),
            },
          ],
        },
      ]}
    >
      <Animated.View
        style={{
          width: size,
          height: size,
          transform: [
            {
              scaleX: sampleCurve(
                wings,
                (p) => 0.78 + 0.22 * Math.cos(p * 2 * Math.PI),
              ),
            },
          ],
        }}
      >
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Path
            d="M20 23 C13 5 2 6 6 17 C7 21 11 23 16 24 C6 21 7 33 13 31 C17 30 19 27 20 23Z"
            fill="#E3AF45"
            stroke="#20251F"
            strokeWidth={1.1}
            strokeLinejoin="round"
          />
          <Path
            d="M20 23 C27 6 37 8 34 17 C32 22 28 23 24 24 C34 23 32 33 27 30 C23 29 22 26 20 23Z"
            fill="#E9BA59"
            stroke="#20251F"
            strokeWidth={1.1}
            strokeLinejoin="round"
          />
          <Path
            d="M19 28 Q22 23 20 18 M20 19 Q16 13 14 15 M20 19 Q24 13 26 15"
            fill="none"
            stroke="#20251F"
            strokeWidth={1.3}
            strokeLinecap="round"
          />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}
