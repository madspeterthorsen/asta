import { Platform } from "react-native";
import Svg, { Path, Circle, Rect } from "react-native-svg";
export type IconName =
  | "home"
  | "journey"
  | "book"
  | "heart"
  | "chat"
  | "arrow"
  | "back"
  | "check"
  | "close"
  | "play"
  | "spark"
  | "paw"
  | "clock";
const paths: Record<IconName, string> = {
  home: "M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z",
  journey: "M5 20c0-5 14-3 14-8S5 10 5 5m0 0 3 2M5 5l3-2",
  book: "M12 5v16M3 4c4-1 6 0 9 2 3-2 5-3 9-2v15c-4-1-6 0-9 2-3-2-5-3-9-2Z",
  heart: "M20 5c-3-3-7-1-8 1-1-2-5-4-8-1-5 5 3 12 8 16 5-4 13-11 8-16Z",
  chat: "M21 11a9 9 0 0 1-9 9H4l-2 2 1-7a9 9 0 1 1 18-4ZM8 10h8m-8 4h5",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  back: "M19 12H5m6-6-6 6 6 6",
  check: "m5 12 4 4L19 6",
  close: "m6 6 12 12M6 18 18 6",
  play: "m8 4 12 8-12 8Z",
  spark: "m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z",
  paw: "M7 15c-5 7 3 6 5 5 2 1 10 2 5-5-3-5-7-5-10 0M4 9v1m5-5v2m6-2v2m5 2v1",
  clock: "M12 7v5l3 2",
};
export function Icon({
  name,
  size = 24,
  color = "#111111",
  strokeWidth = 1.7,
}: {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      {...(Platform.OS === "web"
        ? { "aria-hidden": true }
        : {
            accessibilityElementsHidden: true,
            importantForAccessibility: "no-hide-descendants" as const,
          })}
    >
      <Path
        d={paths[name]}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {name === "clock" && (
        <Circle
          cx="12"
          cy="12"
          r="9"
          stroke={color}
          strokeWidth={strokeWidth}
        />
      )}
    </Svg>
  );
}
