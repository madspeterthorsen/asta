import React from "react";
const paths = {
  back: "M15 5l-7 7 7 7",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  sound: "M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6m3-9q6 6 0 12",
  mute: "M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6",
  close: "M6 6l12 12M18 6L6 18",
  pause: "M9 5v14m6-14v14",
  play: "M6 4l13 8-13 8z",
  replay: "M3 4v6h6M3 10a9 9 0 1 1 2 8",
  mat: "M3 15l4-9 13 1-3 10-13-1a2.1 2.1 0 0 0 0 4l13 1q2 0 3-3l2-8M6 16l2.5-7 8.5.7",
  snack:
    "M4 10Q0 6 4 5q1-5 5-2 2 1 1 4l7 7q5-1 5 3 0 2-3 2-1 4-4 2-2-1-1-4l-7-7q-2 1-3 0z",
};
export function I({ n }: { n: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill={n === "play" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[n]} />
    </svg>
  );
}
