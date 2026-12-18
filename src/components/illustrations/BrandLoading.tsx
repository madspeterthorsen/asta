import {
  Animated,
  Image,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { sampleCurve, useAnimationClock } from "./animationTiming";

export function BrandLoading({
  active = true,
  label = "Åbner ASTA",
  style,
}: {
  active?: boolean;
  label?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const clock = useAnimationClock({ active, duration: 1250 });
  return (
    <View
      testID="asta-brand-loading"
      accessible
      accessibilityLabel={label}
      accessibilityRole="progressbar"
      style={[s.container, style]}
    >
      <Image
        source={require("../../../assets/brand/asta-logo-hvid.png")}
        resizeMode="contain"
        style={{ width: 172, height: 76, tintColor: "#fffcf0" }}
      />
      <View style={s.dots}>
        {[0, 1, 2].map((index) => {
          const lift = (p: number) => {
            const phase = (((p * 1.25 - index * 0.16) % 1.25) + 1.25) % 1.25;
            return phase < 0.5 ? Math.sin((phase / 0.5) * Math.PI) : 0;
          };
          return (
            <Animated.View
              key={index}
              testID={`asta-loading-dot-${index}`}
              style={[
                s.dot,
                {
                  opacity: sampleCurve(clock, (p) => 0.42 + 0.58 * lift(p)),
                  transform: [
                    { translateY: sampleCurve(clock, (p) => -5 * lift(p)) },
                  ],
                },
              ]}
            />
          );
        })}
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#10231b",
  },
  dots: { flexDirection: "row", gap: 8, marginTop: 22 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#e4f8bc" },
});
