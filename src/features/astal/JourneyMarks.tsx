import React from "react";
import Svg, { Circle, G, Path } from "react-native-svg";
import { C } from "./ui";

// An open outline keeps the mark light against the dark journey cards.
export function JourneyMark({ home = true }: { home?: boolean }) {
  return (
    <Svg width={66} height={66} viewBox="0 0 72 72" accessible={false}>
      <G
        stroke={C.green}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        {home ? (
          <>
            <Path d="M7 32L31 12Q35 8.5 39 12L63 32 M14 31V54Q14 60 20 60H50Q56 60 56 54V31" />
            <Path
              fill={C.green}
              stroke="none"
              d="M26 48C26 45 31.5 38 35 38S44 45 44 48Q44 53 39 51Q35 49.5 31 51Q26 53 26 48Z"
            />
            <Path d="M24 37l1 2M31 31v3M39 31v3M46 39l1-2" strokeWidth={4.5} />
          </>
        ) : (
          <>
            <Path d="M8 56L27 23L38 42L47 28L64 56ZM20 35L27 39L33 34M47 28V9L60 13L47 18" />
            <Path d="M32 51L38 42" />
          </>
        )}
        <Path strokeWidth={1.9} d="M12 9V19M7 14H17M62 43V49M59 46H65" />
      </G>
    </Svg>
  );
}

export function MilestoneMark({
  count,
  target,
}: {
  count: number;
  target: number;
}) {
  const length = 2 * Math.PI * 29;
  return (
    <Svg
      width={68}
      height={68}
      viewBox="0 0 68 68"
      accessible={false}
      fill="none"
    >
      <Circle cx={34} cy={34} r={29} stroke="#3b5848" strokeWidth={4} />
      {count > 0 && (
        <Circle
          cx={34}
          cy={34}
          r={29}
          stroke={C.green}
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray={[(length * count) / target, length]}
          transform="rotate(-90 34 34)"
        />
      )}
      <G
        stroke={C.green}
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <Path d="M28 39L25 50L34 46L43 50L40 39" />
        <Circle cx={34} cy={30} r={11} fill={C.panel} />
        <Path
          d="M34 23.8L36 27.8L40.4 28.5L37.2 31.6L38 36L34 34L30 36L30.8 31.6L27.6 28.5L32 27.8Z"
          strokeWidth={1.4}
        />
      </G>
    </Svg>
  );
}
