import { MaterialIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { Linking, ScrollView, StyleSheet, Switch, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Typography } from "../../components/Typography";
import { Storage } from "../../core/storage/storage";
import { BorderRadius, Colors, Spacing } from "../../core/theme";
import ActiveHoursModal from "./components/ActiveHoursModal";
import EditProfileModal from "./components/EditProfileModal";

export default function SettingsScreen() {
  const router = useRouter();

  const [language, setLanguage] = useState<"es" | "en">("en");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [activeHoursVisible, setActiveHoursVisible] = useState(false);
  const [editProfileVisible, setEditProfileVisible] = useState(false);
  const [startTime, setStartTime] = useState("08:00 AM");
  const [endTime, setEndTime] = useState("09:00 PM");

  useEffect(() => {
    const load = async () => {
      const settings = await Storage.getOnboardingSettings();
      if (settings) {
        if (settings.language) setLanguage(settings.language);
        if (settings.notificationsEnabled !== undefined)
          setNotificationsEnabled(settings.notificationsEnabled);
        if (settings.userName) setUserName(settings.userName);
        if (settings.userEmail) setUserEmail(settings.userEmail);
        if (settings.startTime) setStartTime(settings.startTime);
        if (settings.endTime) setEndTime(settings.endTime);
      }
    };
    load();
  }, []);

  const toggleNotifications = useCallback(async () => {
    const next = !notificationsEnabled;
    setNotificationsEnabled(next);
    await Storage.saveOnboardingSettings({ notificationsEnabled: next });
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [notificationsEnabled]);

  const handleSaveActiveHours = useCallback(async (from: string, until: string) => {
    setStartTime(from);
    setEndTime(until);
    await Storage.saveOnboardingSettings({ startTime: from, endTime: until });
    setActiveHoursVisible(false);
  }, []);

  const handleSaveProfile = useCallback(async (name: string, email: string) => {
    setUserName(name);
    setUserEmail(email);
    await Storage.saveOnboardingSettings({
      userName: name,
      userEmail: email,
    });
    setEditProfileVisible(false);
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Modal Handle */}

        <View style={styles.header}>
          <Typography size="xl" weight="bold">
            Settings
          </Typography>
          <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
            <MaterialIcons name="close" size={22} color={Colors.slate[500]} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          {/* GENERAL */}
          <View style={styles.section}>
            <Typography size="sm" weight="bold" color={Colors.slate[500]} style={styles.sectionLabel}>
              GENERAL
            </Typography>

            {/* Language */}
            <View style={styles.row}>
              <View style={styles.rowLeft}>
                <MaterialIcons name="language" size={22} color={Colors.primary} />
                <Typography size="base" weight="medium">
                  Language
                </Typography>
              </View>
              <View style={styles.rowRight}>
                <View style={styles.badge}>
                  <Typography size="xs" weight="bold" color={Colors.primary}>
                    Coming Soon
                  </Typography>
                </View>
                <Typography size="base" weight="medium" color={Colors.slate[400]}>
                  {language === "en" ? "English" : "Español"}
                </Typography>
              </View>
            </View>

            {/* Notifications */}
            <View style={styles.row}>
              <View style={styles.rowLeft}>
                <MaterialIcons name="notifications-none" size={22} color={Colors.primary} />
                <Typography size="base" weight="medium">
                  Notifications
                </Typography>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={toggleNotifications}
                trackColor={{ false: Colors.slate[200], true: "rgba(238, 95, 43, 0.4)" }}
                thumbColor={notificationsEnabled ? Colors.primary : Colors.slate[400]}
              />
            </View>

            {/* Active Hours */}
            <TouchableOpacity style={styles.row} onPress={() => setActiveHoursVisible(true)}>
              <View style={styles.rowLeft}>
                <MaterialIcons name="schedule" size={22} color={Colors.primary} />
                <Typography size="base" weight="medium">
                  Active Hours
                </Typography>
              </View>
              <View style={styles.rowRight}>
                <Typography size="base" weight="medium" color={Colors.slate[500]}>
                  {startTime} – {endTime}
                </Typography>
                <MaterialIcons name="chevron-right" size={20} color={Colors.slate[400]} />
              </View>
            </TouchableOpacity>
          </View>

          {/* PROFILE */}
          <View style={styles.section}>
            <Typography size="sm" weight="bold" color={Colors.slate[500]} style={styles.sectionLabel}>
              PROFILE
            </Typography>

            <TouchableOpacity style={styles.row} onPress={() => setEditProfileVisible(true)}>
              <View style={styles.rowLeft}>
                <MaterialIcons name="person-outline" size={22} color={Colors.primary} />
                <Typography size="base" weight="medium">
                  Edit Profile
                </Typography>
              </View>
              <View style={styles.rowRight}>
                <Typography size="base" weight="medium" color={Colors.slate[500]} numberOfLines={1}>
                  {userName || "Set your name"}
                </Typography>
                <MaterialIcons name="chevron-right" size={20} color={Colors.slate[400]} />
              </View>
            </TouchableOpacity>
          </View>

          {/* CREDITS */}
          <View style={styles.section}>
            <Typography size="sm" weight="bold" color={Colors.slate[500]} style={styles.sectionLabel}>
              CREDITS
            </Typography>

            <View style={styles.creditsCard}>
              <View style={styles.creditsHeader}>
                <View style={styles.creditsAvatar}>
                  <MaterialIcons name="person" size={20} color={Colors.primary} />
                </View>
                <View>
                  <Typography size="xs" color={Colors.slate[500]}>Created by</Typography>
                  <Typography size="base" weight="bold">Calisto</Typography>
                </View>
              </View>

              <View style={styles.creditsButtons}>
                <TouchableOpacity
                  style={styles.creditsButton}
                  activeOpacity={0.7}
                  onPress={() => Linking.openURL("https://github.com/Carlos-Bolano")}
                >
                  <MaterialIcons name="code" size={16} color={Colors.primary} />
                  <Typography size="sm" weight="bold" color={Colors.primary}>GitHub</Typography>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.creditsButton}
                  activeOpacity={0.7}
                  onPress={() => Linking.openURL("https://carlos-bolano.vercel.app/")}
                >
                  <MaterialIcons name="language" size={16} color={Colors.primary} />
                  <Typography size="sm" weight="bold" color={Colors.primary}>Portfolio</Typography>
                </TouchableOpacity>
              </View>
            </View>

            <Typography size="xs" color={Colors.slate[400]} style={styles.versionText}>
              Shine On v1.0.0
            </Typography>
          </View>
        </ScrollView>
      </View>

      <ActiveHoursModal
        visible={activeHoursVisible}
        initialFrom={startTime}
        initialUntil={endTime}
        onClose={() => setActiveHoursVisible(false)}
        onSave={handleSaveActiveHours}
      />

      <EditProfileModal
        visible={editProfileVisible}
        initialName={userName}
        initialEmail={userEmail}
        onClose={() => setEditProfileVisible(false)}
        onSave={handleSaveProfile}
      />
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
  handleContainer: {
    alignItems: "center",
    paddingTop: Spacing.sm,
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
    paddingVertical: Spacing.md,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.slate[100],
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    padding: Spacing.lg,
    gap: Spacing.xl,
  },
  section: {
    gap: Spacing.sm,
  },
  sectionLabel: {
    paddingHorizontal: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    backgroundColor: "#fff",
    borderRadius: BorderRadius.default,
    borderWidth: 1,
    borderColor: Colors.slate[200],
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  rowRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  badge: {
    backgroundColor: "rgba(238, 95, 43, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(238, 95, 43, 0.25)",
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  creditsCard: {
    backgroundColor: "#fff",
    borderRadius: BorderRadius.default,
    borderWidth: 1,
    borderColor: Colors.slate[200],
    padding: Spacing.md,
    gap: Spacing.md,
  },
  creditsHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  creditsAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(238, 95, 43, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  creditsButtons: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  creditsButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    backgroundColor: "#fff",
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.slate[200],
    paddingVertical: Spacing.sm + 2,
  },
  versionText: {
    textAlign: "center",
    marginTop: Spacing.xs,
  },
});
