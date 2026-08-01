import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, ViewProps } from "react-native";
import { GrainLevel, GrainOverlay } from "./GrainOverlay";
import { Gradients } from "../core/theme";

interface GradientBackgroundProps extends ViewProps {
  colors?: string[];
  start?: { x: number; y: number };
  end?: { x: number; y: number };
  grain?: boolean;
  grainLevel?: GrainLevel;
  children?: React.ReactNode;
}

export const GradientBackground: React.FC<GradientBackgroundProps> = ({
  colors = Gradients.dopamine,
  start = { x: 0, y: 0 },
  end = { x: 1, y: 1 },
  grain = false,
  grainLevel = "medium",
  children,
  style,
  ...props
}) => {
  return (
    <LinearGradient
      colors={colors as any}
      start={start}
      end={end}
      style={[styles.gradient, style]}
      {...props}
    >
      {grain && <GrainOverlay level={grainLevel} />}
      {children}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
});
