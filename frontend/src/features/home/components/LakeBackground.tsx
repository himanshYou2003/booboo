import React from "react";
import { Image, StyleSheet } from "react-native";

// A release build includes the lake in its own resources, even on first launch.
export function LakeBackground() {
  return (
    <Image
      accessible={false}
      source={require("../../../../assets/images/lake.jpg")}
      resizeMode="cover"
      fadeDuration={0}
      style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]}
    />
  );
}
