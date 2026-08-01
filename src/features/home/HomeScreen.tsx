import { PremiumButton } from "@/src/components/PremiumButton";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { GradientBackground } from "../../components/GradientBackground";
import { Typography } from "../../components/Typography";
import { Storage } from "../../core/storage/storage";
import { BorderRadius, Colors, Gradients, Spacing } from "../../core/theme";
import StreakMapCard from "./components/StreakMapCard";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning 🌞";
  if (hour < 18) return "Good afternoon  🌤️";
  return "Good evening  🌙";
}

export default function HomeScreen() {
  const router = useRouter();
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const load = async () => {
      const settings = await Storage.getOnboardingSettings();
      setUserName(settings?.userName ?? "");
    };
    load();
  }, []);

  return (
    // <SafeAreaView style={styles.safeArea}>
    <GradientBackground colors={Gradients.dopamine} style={styles.container}>
      <View style={styles.header}>
        <View style={styles.profileContainer}>
          <ProfileAvatar name={userName} size={48} />
          <View>
            <Typography size="sm" weight="medium" color={Colors.slate[500]}>
              {getGreeting()}
            </Typography>
            <Typography size="xl" weight="bold">
              {userName || "Welcome"}
            </Typography>
          </View>
        </View>
        <PremiumButton size="icon" variant="whiteTranslucent" onPress={() => router.push("/settings")}>
          <MaterialIcons name="settings" size={24} color={Colors.slate[500]} />
        </PremiumButton>
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <GradientBackground colors={Gradients.calm} style={styles.heroCard}>
          {/* <MaterialIcons name="auto-awesome" size={24} color={Colors.primary} /> */}
          <Typography size="xs" weight="bold" color={Colors.primary} style={styles.heroLabel}>
            QUOTE OF THE DAY
          </Typography>
          <Typography variant="serif" size="2xl" weight="regular" italic style={styles.heroQuote}>
            {"\u201C"}The only way to do great work is to love what you do.{"\u201D"}
          </Typography>
          <Typography size="sm" weight="medium" color={Colors.slate[600]}>
            — Steve Jobs
          </Typography>

          <View style={styles.footerCard}>
            <PremiumButton
              style={styles.actionButton}
              onPress={() => {}}
              variant="whiteTranslucent"
              title="Make it yours"
              size="sm"
            />
            <PremiumButton size="icon" onPress={() => {}} variant="whiteTranslucent">
              <MaterialIcons name="favorite-border" size={24} color={Colors.background.light} />
            </PremiumButton>
          </View>
        </GradientBackground>

        <StreakMapCard />
      </ScrollView>
    </GradientBackground>
    // </SafeAreaView>
  );
}

// Función auxiliar para obtener las iniciales (máximo 2 letras)
function getInitials(name: string): string {
  if (!name) return "✨";
  const parts = name.trim().split(" ").filter(Boolean);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

interface AvatarProps {
  name: string;
  size?: number;
}

export const ProfileAvatar: React.FC<AvatarProps> = ({ name, size = 44 }) => {
  const initials = getInitials(name);

  return (
    <View
      style={[
        avatarStyles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
      ]}
    >
      <Typography size="base" weight="bold" color={Colors.primary}>
        {initials}
      </Typography>
    </View>
  );
};

const avatarStyles = StyleSheet.create({
  container: {
    backgroundColor: "rgba(238, 95, 43, 0.12)", // Color primario traslúcido
    borderWidth: 1.5,
    borderColor: "rgba(238, 95, 43, 0.25)",
    justifyContent: "center",
    alignItems: "center",
  },
});

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background.light,
  },
  container: {
    paddingTop: Spacing.xxl,
    // padding: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xs,
  },
  scrollContent: {
    gap: Spacing.xl,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  profileContainer: {
    flexDirection: "row",
    gap: Spacing.sm,
    alignItems: "center",
  },
  heroCard: {
    flex: 0,
    paddingTop: Spacing.xl,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    gap: Spacing.md,
  },
  heroLabel: {
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  heroQuote: {
    textAlign: "center",
    lineHeight: 36,
  },
  footerCard: {
    width: "100%",
    flexDirection: "row",
    marginTop: Spacing.sm,
    alignItems: "center",
    gap: Spacing.md,
  },
  actionButton: {
    flex: 1,
  },
  iconButton: {
    width: 56,
    height: 56,
    backgroundColor: "rgba(238, 95, 43, 0.2)",
  },
});
