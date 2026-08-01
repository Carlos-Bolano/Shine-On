import { MaterialIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback, useRef, useState } from "react";
import {
  FlatList,
  Modal,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
  ViewToken,
} from "react-native";
import { Typography } from "../../../components/Typography";
import { BorderRadius, Colors, Spacing } from "../../../core/theme";

interface ActiveHoursModalProps {
  visible: boolean;
  initialFrom: string;
  initialUntil: string;
  onClose: () => void;
  onSave: (from: string, until: string) => void;
}

const HOURS = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"];
const MINUTES = ["00", "15", "30", "45"];
const PERIODS = ["AM", "PM"];

const ITEM_HEIGHT = 44;
const VISIBLE_ITEMS = 5;
const PICKER_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;

function parseTime(time: string) {
  const match = time.match(/^(\d{2}):(\d{2})\s*(AM|PM)$/i);
  if (match) {
    return { hour: match[1], min: match[2], period: match[3].toUpperCase() };
  }
  return { hour: "08", min: "00", period: "AM" };
}

function formatTime(hour: string, min: string, period: string) {
  return `${hour}:${min} ${period}`;
}

interface ScrollColumnProps {
  data: string[];
  selected: string;
  onSelect: (value: string) => void;
}

function ScrollColumn({ data, selected, onSelect }: ScrollColumnProps) {
  const flatListRef = useRef<FlatList>(null);
  const selectedIndex = data.indexOf(selected);

  const handleMomentumScrollEnd = useCallback(
    (event: { nativeEvent: { contentOffset: { y: number } } }) => {
      const index = Math.round(event.nativeEvent.contentOffset.y / ITEM_HEIGHT);
      const clamped = Math.max(0, Math.min(index, data.length - 1));
      if (data[clamped] !== selected) {
        onSelect(data[clamped]);
      }
    },
    [data, selected, onSelect],
  );

  const renderItem = useCallback(
    ({ item }: { item: string }) => {
      const isActive = item === selected;
      return (
        <View style={styles.columnItem}>
          <Typography
            size="lg"
            weight={isActive ? "bold" : "medium"}
            color={isActive ? Colors.primary : Colors.slate[400]}
          >
            {item}
          </Typography>
        </View>
      );
    },
    [selected],
  );

  return (
    <View style={styles.columnWrapper}>
      <View style={[styles.selectionHighlight, { top: (PICKER_HEIGHT - ITEM_HEIGHT) / 2 }]} />
      <FlatList
        ref={flatListRef}
        data={data}
        keyExtractor={(item) => item}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        bounces={false}
        getItemLayout={(_, index) => ({
          length: ITEM_HEIGHT,
          offset: ITEM_HEIGHT * index,
          index,
        })}
        initialScrollIndex={selectedIndex >= 0 ? selectedIndex : 0}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        contentContainerStyle={{
          paddingVertical: (PICKER_HEIGHT - ITEM_HEIGHT) / 2,
        }}
        style={{ height: PICKER_HEIGHT }}
      />
    </View>
  );
}

function parseInitial(time: string) {
  const { hour, min, period } = parseTime(time);
  return { hour, min, period };
}

export default function ActiveHoursModal({
  visible,
  initialFrom,
  initialUntil,
  onClose,
  onSave,
}: ActiveHoursModalProps) {
  const fromParsed = parseInitial(initialFrom);
  const untilParsed = parseInitial(initialUntil);

  const [fromHour, setFromHour] = useState(fromParsed.hour);
  const [fromMin, setFromMin] = useState(fromParsed.min);
  const [fromPeriod, setFromPeriod] = useState(fromParsed.period);

  const [untilHour, setUntilHour] = useState(untilParsed.hour);
  const [untilMin, setUntilMin] = useState(untilParsed.min);
  const [untilPeriod, setUntilPeriod] = useState(untilParsed.period);

  const handleSave = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSave(formatTime(fromHour, fromMin, fromPeriod), formatTime(untilHour, untilMin, untilPeriod));
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.sheet}>
              <View style={styles.handleContainer}>
                <View style={styles.handle} />
              </View>

              <View style={styles.header}>
                <Typography size="lg" weight="bold">
                  Active Hours
                </Typography>
                <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                  <MaterialIcons name="close" size={20} color={Colors.slate[500]} />
                </TouchableOpacity>
              </View>

              <Typography size="sm" weight="medium" color={Colors.slate[500]} style={styles.subtitle}>
                Shine will only send quotes during this time
              </Typography>

              {/* FROM */}
              <View style={styles.timeSection}>
                <Typography size="sm" weight="bold" color={Colors.slate[500]} style={styles.timeLabel}>
                  FROM
                </Typography>
                <View style={styles.pickerRow}>
                  <ScrollColumn data={HOURS} selected={fromHour} onSelect={setFromHour} />
                  <ScrollColumn data={MINUTES} selected={fromMin} onSelect={setFromMin} />
                  <ScrollColumn data={PERIODS} selected={fromPeriod} onSelect={setFromPeriod} />
                </View>
              </View>

              {/* UNTIL */}
              <View style={styles.timeSection}>
                <Typography size="sm" weight="bold" color={Colors.slate[500]} style={styles.timeLabel}>
                  UNTIL
                </Typography>
                <View style={styles.pickerRow}>
                  <ScrollColumn data={HOURS} selected={untilHour} onSelect={setUntilHour} />
                  <ScrollColumn data={MINUTES} selected={untilMin} onSelect={setUntilMin} />
                  <ScrollColumn data={PERIODS} selected={untilPeriod} onSelect={setUntilPeriod} />
                </View>
              </View>

              {/* Buttons */}
              <View style={styles.buttonRow}>
                <TouchableOpacity style={styles.cancelButton} onPress={onClose} activeOpacity={0.8}>
                  <Typography size="base" weight="bold" color={Colors.slate[600]}>
                    Cancel
                  </Typography>
                </TouchableOpacity>
                <TouchableOpacity style={styles.confirmButton} onPress={handleSave} activeOpacity={0.8}>
                  <Typography size="base" weight="bold" color="#fff">
                    Confirm
                  </Typography>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: Colors.background.light,
    borderTopLeftRadius: BorderRadius.lg,
    borderTopRightRadius: BorderRadius.lg,
    paddingBottom: Spacing.xl,
  },
  handleContainer: {
    alignItems: "center",
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xs,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.slate[300],
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.slate[100],
    justifyContent: "center",
    alignItems: "center",
  },
  subtitle: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  timeSection: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  timeLabel: {
    marginBottom: Spacing.sm,
  },
  pickerRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.md,
  },
  columnWrapper: {
    width: 72,
    height: PICKER_HEIGHT,
    overflow: "hidden",
  },
  selectionHighlight: {
    position: "absolute",
    left: 0,
    right: 0,
    height: ITEM_HEIGHT,
    backgroundColor: "rgba(238, 95, 43, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(238, 95, 43, 0.3)",
    borderRadius: BorderRadius.sm,
  },
  columnItem: {
    height: ITEM_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonRow: {
    flexDirection: "row",
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  cancelButton: {
    flex: 1,
    height: 52,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.slate[100],
    justifyContent: "center",
    alignItems: "center",
  },
  confirmButton: {
    flex: 1,
    height: 52,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
});
