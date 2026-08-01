import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, View, ViewProps } from "react-native";
import { GrainLevel, GrainOverlay } from "./GrainOverlay";

const FALLBACK_LAYER_COLORS = ["#f8f6f6", "#fed7aa"];

const HEX_COLOR_RE = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const RGBA_COLOR_RE = /^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*(0?\.\d+|1|0)\s*)?\)$/i;

function isValidColorString(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (HEX_COLOR_RE.test(trimmed)) return true;
  if (RGBA_COLOR_RE.test(trimmed)) return true;
  return false;
}

function sanitizeLayerColors(colors: string[] | undefined | null): string[] {
  if (!Array.isArray(colors)) return FALLBACK_LAYER_COLORS;
  const sanitized = colors.filter(isValidColorString);
  if (sanitized.length < 2) return FALLBACK_LAYER_COLORS;
  return sanitized;
}

export interface GradientLayer {
  colors: string[];
  start: { x: number; y: number };
  end: { x: number; y: number };
  opacity?: number;
}

interface BlobGradientProps extends ViewProps {
  layers: GradientLayer[];
  grain?: boolean;
  grainLevel?: GrainLevel;
  children?: React.ReactNode;
}

export const BlobGradient: React.FC<BlobGradientProps> = ({
  layers,
  grain = false,
  grainLevel = "medium",
  children,
  style,
  ...props
}) => {
  const safeLayers = Array.isArray(layers) ? layers : [];

  return (
    <View style={[styles.container, style]} {...props}>
      {safeLayers.map((layer, index) => (
        <LinearGradient
          key={index}
          colors={sanitizeLayerColors(layer.colors) as any}
          start={layer.start}
          end={layer.end}
          style={[styles.layer, { opacity: layer.opacity ?? 1 }]}
        />
      ))}
      {grain && <GrainOverlay level={grainLevel} />}
      <View style={styles.content}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: "hidden",
  },
  layer: {
    ...StyleSheet.absoluteFillObject,
  },
  content: {
    flex: 1,
    alignItems: "center",
  },
});
