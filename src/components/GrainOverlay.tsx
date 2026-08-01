import React from "react";
import { Image, StyleSheet, View } from "react-native";

const grainTextures = {
  light: require("../assets/grain-light.png"),
  medium: require("../assets/grain-medium.png"),
  high: require("../assets/grain-high.png"),
};

export type GrainLevel = "light" | "medium" | "high";

interface GrainOverlayProps {
  level?: GrainLevel;
  intensity?: number;
  style?: any;
}

export const GrainOverlay: React.FC<GrainOverlayProps> = ({
  level = "medium",
  intensity = 1,
  style,
}) => {
  return (
    <View style={[styles.container, style]} pointerEvents="none">
      <Image
        source={grainTextures[level]}
        style={[styles.image, { opacity: intensity }]}
        resizeMode="repeat"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
});
