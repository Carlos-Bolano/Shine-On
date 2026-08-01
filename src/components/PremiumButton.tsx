import * as Haptics from "expo-haptics";
import React from "react";
import {
  Animated,
  GestureResponderEvent,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  ViewStyle,
} from "react-native";
import { BorderRadius, Colors, Spacing } from "../core/theme";

export type ButtonVariant = "primary" | "secondary" | "white" | "whiteTranslucent";
export type ButtonSize = "sm" | "default" | "lg" | "icon";

interface PremiumButtonProps {
  title?: string;
  children?: React.ReactNode;
  onPress: (event: GestureResponderEvent) => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  disabled?: boolean;
  enableHaptics?: boolean;
}

export const PremiumButton: React.FC<PremiumButtonProps> = ({
  title,
  children,
  onPress,
  variant = "primary",
  size = "default",
  style,
  textStyle,
  disabled = false,
  enableHaptics = true,
}) => {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    if (enableHaptics && !disabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
      friction: 8,
      tension: 100,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      friction: 8,
      tension: 100,
    }).start();
  };
  const getButtonStyle = () => {
    switch (variant) {
      case "primary":
        return styles.primaryButton;
      case "white":
        return styles.whiteButton;
      case "whiteTranslucent":
        return styles.whiteTranslucentButton;
      case "secondary":
      default:
        return styles.secondaryButton;
    }
  };

  const getTextStyle = () => {
    switch (variant) {
      case "primary":
        return styles.primaryText;
      case "white":
        return styles.whiteText;
      case "whiteTranslucent":
        return styles.whiteTranslucentText;
      case "secondary":
      default:
        return styles.secondaryText;
    }
  };

  const getSizeStyle = () => {
    switch (size) {
      case "sm":
        return styles.sizeSm;
      case "lg":
        return styles.sizeLg;
      case "icon":
        return styles.sizeIcon;
      case "default":
      default:
        return styles.sizeDefault;
    }
  };

  const getTextSizeStyle = () => {
    switch (size) {
      case "sm":
        return styles.textSizeSm;
      case "lg":
        return styles.textSizeLg;
      case "default":
      default:
        return styles.textSizeDefault;
    }
  };

  return (
    <Animated.View
      style={[
        styles.container,
        size === "icon" && styles.containerIcon,
        { transform: [{ scale: scaleAnim }] },
        style,
      ]}
    >
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        activeOpacity={0.85}
        style={[styles.button, getButtonStyle(), getSizeStyle(), disabled && styles.disabledButton]}
      >
        {children
          ? children
          : title && (
              <Text style={[styles.text, getTextStyle(), getTextSizeStyle(), textStyle]}>{title}</Text>
            )}
      </TouchableOpacity>
    </Animated.View>
  );
};
const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  containerIcon: {
    width: "auto",
  },
  button: {
    borderRadius: BorderRadius.full,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.sm ?? 8,
  },

  /* --- Sizes --- */
  sizeSm: {
    height: 40,
    paddingHorizontal: Spacing.md,
  },
  sizeDefault: {
    height: 52,
    paddingHorizontal: Spacing.lg,
  },
  sizeLg: {
    height: 60,
    paddingHorizontal: Spacing.xl,
  },
  sizeIcon: {
    height: 46,
    width: 46,
    paddingTop: 2,
    paddingHorizontal: 0,
    paddingVertical: 0,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
  },

  /* --- Text Sizes --- */
  textSizeSm: {
    fontSize: 14,
  },
  textSizeDefault: {
    fontSize: 16,
  },
  textSizeLg: {
    fontSize: 18,
  },

  /* --- Variants --- */
  primaryButton: {
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  secondaryButton: {
    backgroundColor: "rgba(238, 95, 43, 0.1)",
    borderWidth: 1.5,
    borderColor: "rgba(238, 95, 43, 0.25)",
  },
  whiteButton: {
    backgroundColor: Colors.background?.light ?? "#FFFFFF",
    shadowColor: "#0000008d",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  whiteTranslucentButton: {
    backgroundColor: "rgba(255, 255, 255, 0.44)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.53)",
    shadowColor: "#0000008d",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  disabledButton: {
    opacity: 0.5,
  },

  /* --- Text Styles --- */
  text: {
    fontWeight: "700",
  },
  primaryText: {
    color: "#FFFFFF",
  },
  secondaryText: {
    color: Colors.primary,
  },
  whiteText: {
    color: Colors.slate?.[900] ?? "#1A1A1A",
  },
  whiteTranslucentText: {
    color: Colors.slate?.[900] ?? "#1A1A1A",
  },
});
