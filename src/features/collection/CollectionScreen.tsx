import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Typography } from "../../components/Typography";
import { Colors, Spacing } from "../../core/theme";

export default function CollectionScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Typography size="2xl" weight="bold">
            My Collection
          </Typography>
        </View>

        <View style={styles.emptyState}>
          <MaterialIcons name="favorite-border" size={64} color={Colors.slate[300]} />
          <Typography size="lg" weight="medium" color={Colors.slate[500]}>
            No saved quotes yet
          </Typography>
          <Typography size="sm" weight="medium" color={Colors.slate[400]}>
            Tap the heart on any quote to save it here
          </Typography>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background.light,
  },
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
  },
});
