import { Ionicons } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { Typography } from "../../../components/Typography";
import { BorderRadius, Colors, Spacing } from "../../../core/theme";

const CELL_SIZE = 28;
const CELL_GAP = 5;
const WEEKS = 4;
const DAYS = 7;

function generateMockActivity(): boolean[][] {
  const grid: boolean[][] = [];
  for (let w = 0; w < WEEKS; w++) {
    const week: boolean[] = [];
    for (let d = 0; d < DAYS; d++) {
      week.push(Math.random() > 0.4);
    }
    grid.push(week);
  }
  return grid;
}

function countActiveDays(grid: boolean[][]): number {
  return grid.reduce((acc, week) => acc + week.filter(Boolean).length, 0);
}

function countStreak(grid: boolean[][]): number {
  let streak = 0;
  for (let w = grid.length - 1; w >= 0; w--) {
    for (let d = grid[w].length - 1; d >= 0; d--) {
      if (grid[w][d]) {
        streak++;
      } else {
        return streak;
      }
    }
  }
  return streak;
}

interface StreakMapCardProps {
  activity?: boolean[][];
}

export default function StreakMapCard({ activity }: StreakMapCardProps) {
  const grid = useMemo(() => activity ?? generateMockActivity(), [activity]);
  const activeDays = useMemo(() => countActiveDays(grid), [grid]);
  const streak = useMemo(() => countStreak(grid), [grid]);

  const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Typography size="lg" weight="bold">
            Your Journey
          </Typography>
          <Typography size="xs" weight="medium" color={Colors.slate[500]}>
            {activeDays} days shining this month ✨
          </Typography>
        </View>
      </View>

      {/* Day labels on top */}
      <View style={styles.dayLabelsRow}>
        {dayLabels.map((label, i) => (
          <View key={i} style={styles.dayLabelCell}>
            <Typography size="xs" weight="medium" color={Colors.slate[400]}>
              {label}
            </Typography>
          </View>
        ))}
      </View>

      {/* Activity grid */}
      <View style={styles.grid}>
        {grid.map((week, w) => (
          <View key={w} style={styles.weekRow}>
            {week.map((active, d) => (
              <View key={d} style={[styles.cell, active ? styles.cellActive : styles.cellInactive]} />
            ))}
          </View>
        ))}
      </View>

      {/* Streak Banner */}
      <View style={styles.streakBanner}>
        <View style={styles.streakIconContainer}>
          <Ionicons name="flame" size={22} color={Colors.primary} />
        </View>
        <View style={styles.streakTextContainer}>
          <Typography size="sm" weight="bold" color={Colors.slate[800]}>
            You&apos;re on a {streak}-day streak!
          </Typography>
          <Typography size="xs" weight="medium" color={Colors.slate[500]}>
            Consistency is the key to clarity.
          </Typography>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.7)",
    borderWidth: 1,
    borderColor: Colors.slate[200],
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  dayLabelsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  dayLabelCell: {
    width: CELL_SIZE,
    justifyContent: "center",
    alignItems: "center",
  },
  grid: {
    gap: CELL_GAP,
    marginBottom: Spacing.md,
  },
  weekRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: 5,
    alignSelf: "center",
  },
  cellActive: {
    backgroundColor: Colors.primary,
  },
  cellInactive: {
    backgroundColor: Colors.slate[200],
  },
  streakBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    backgroundColor: "rgba(238, 95, 43, 0.06)",
    borderWidth: 1,
    borderColor: "rgba(238, 95, 43, 0.12)",
    borderRadius: BorderRadius.default,
    padding: Spacing.md,
  },
  streakIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(238, 95, 43, 0.12)",
    justifyContent: "center",
    alignItems: "center",
  },
  streakTextContainer: {
    flex: 1,
    gap: 2,
  },
});
