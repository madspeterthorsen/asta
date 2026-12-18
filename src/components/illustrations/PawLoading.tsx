import { Animated, View } from "react-native";
import Svg, { Path, Ellipse } from "react-native-svg";
import { sampleCurve, useAnimationClock } from "./animationTiming";

/** Native port of ZIP paw(): staggered toes, 2.6-second cycle. */
export function PawLoading({
  active = true,
  size = 64,
  color = "#176B4D",
  label = "Indlæser",
}: {
  active?: boolean;
  size?: number;
  color?: string;
  label?: string;
}) {
  const clock = useAnimationClock({ active, duration: 2600 });
  const scale = size / 120;
  const toes = [
    [-39, -12, 11, 16, -0.5],
    [-15, -34, 12, 17, -0.16],
    [15, -34, 12, 17, 0.16],
    [39, -12, 11, 16, 0.5],
  ];
  return (
    <View
      testID="asta-paw-loading"
      accessible
      accessibilityLabel={label}
      accessibilityRole="progressbar"
      style={{ width: size, height: size }}
    >
      <Svg width={size} height={size} viewBox="-60 -65 120 120">
        <Path
          d="M-27 14 C-41 38 -16 45 0 35 C16 45 41 38 27 14 C15 -10 -15 -10 -27 14"
          fill={color}
        />
      </Svg>
      {toes.map(([x, y, rx, ry, angle], i) => (
        <Animated.View
          key={i}
          style={{
            position: "absolute",
            left: (60 + x - rx) * scale,
            top: (65 + y - ry) * scale,
            width: rx * 2 * scale,
            height: ry * 2 * scale,
            transform: [
              {
                translateY: sampleCurve(clock, (p) => {
                  const phase = p * 2.6 - i * 0.14;
                  return phase >= 0 && phase < 0.7
                    ? -Math.sin((phase / 0.7) * Math.PI) * 12 * scale
                    : 0;
                }),
              },
              { rotate: `${angle}rad` },
            ],
          }}
        >
          <Svg width="100%" height="100%" viewBox={`0 0 ${rx * 2} ${ry * 2}`}>
            <Ellipse cx={rx} cy={ry} rx={rx} ry={ry} fill={color} />
          </Svg>
        </Animated.View>
      ))}
    </View>
  );
}
