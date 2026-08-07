import { Ionicons } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { Typography } from "../../../components/Typography";
import { DailyActivity } from "../../../core/database/types";
import { useTranslation } from "../../../core/i18n";
import { BorderRadius, Colors, Spacing } from "../../../core/theme";

const CELL_SIZE = 28;
const CELL_GAP = 5;
const WEEKS = 4;
const DAYS = 7;

function activityToGrid(activity: DailyActivity[]): boolean[][] {
  const today = new Date();
  const grid: boolean[][] = [];
  
  // Build a map of date → count for quick lookup
  const activityMap = new Map<string, number>();
  for (const entry of activity) {
    activityMap.set(entry.date, entry.count);
  }
  
  // Generate grid for last 4 weeks (28 days)
  for (let w = 0; w < WEEKS; w++) {
    const week: boolean[] = [];
    for (let d = DAYS - 1; d >= 0; d--) {
      const date = new Date(today);
      date.setDate(date.getDate() - (w * DAYS + d));
      const dateStr = date.toISOString().split("T")[0];
      const count = activityMap.get(dateStr) ?? 0;
      week.unshift(count > 0);
    }
    grid.unshift(week);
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
  activity?: DailyActivity[];
}

export default function StreakMapCard({ activity }: StreakMapCardProps) {
  const { t } = useTranslation();
  const grid = useMemo(() => activityToGrid(activity ?? []), [activity]);
  const activeDays = useMemo(() => countActiveDays(grid), [grid]);
  const streak = useMemo(() => countStreak(grid), [grid]);

  const dayLabels = [
    t("common.day.sun"), t("common.day.mon"), t("common.day.tue"),
    t("common.day.wed"), t("common.day.thu"), t("common.day.fri"), t("common.day.sat"),
  ];

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Typography size="lg" weight="bold">
            {t("home.streak.journey")}
          </Typography>
          <Typography size="xs" weight="medium" color={Colors.slate[500]}>
            {t("home.streak.monthDays", { count: activeDays })}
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
            {t("home.streak.banner", { count: streak })}
          </Typography>
          <Typography size="xs" weight="medium" color={Colors.slate[500]}>
            {t("home.streak.consistency")}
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
