import React from "react";
import { Text, StyleSheet, type TextProps } from "react-native";
export const displayFont = "ASTA-Display";
export function AppText({ style, ...props }: TextProps) {
  const flat = StyleSheet.flatten(style);
  const weight = flat?.fontWeight;
  const medium = weight === "bold" || Number(weight) >= 500;
  return (
    <Text
      {...props}
      style={[
        { color: "#fffcf0", fontFamily: medium ? "ASTA-Medium" : "ASTA-Body" },
        style,
        { fontWeight: "normal" },
      ]}
    />
  );
}
