"use dom";

import React from "react";
import type { DOMProps } from "expo/dom";

function uri(asset: string | { uri: string }) {
  return typeof asset === "string" ? asset : asset.uri;
}

const clip = uri(require("../../../assets/brand/asta-start.mp4"));
const still = uri(require("../../../assets/brand/asta-start.jpg"));

export default function WelcomeFilm(_props: { dom?: DOMProps }) {
  return (
    <video
      aria-hidden="true"
      tabIndex={-1}
      autoPlay
      muted
      playsInline
      loop
      disablePictureInPicture
      poster={still}
      src={clip}
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover",
        objectPosition: "50% 90%",
        pointerEvents: "none",
      }}
    />
  );
}
