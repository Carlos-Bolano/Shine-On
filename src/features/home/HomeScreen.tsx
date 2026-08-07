import { PremiumButton } from "@/src/components/PremiumButton";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { FlatList, ScrollView, StyleSheet, View } from "react-native";
import { GradientBackground } from "../../components/GradientBackground";
import { Typography } from "../../components/Typography";
import { Storage } from "../../core/storage/storage";
import { MockPhrasesRepository } from "../../core/database/mockPhrasesRepository";
import { Category } from "../../core/database/types";
import { BorderRadius, Colors, Gradients, Spacing } from "../../core/theme";
import { useTranslation } from "../../core/i18n";
import { useQuoteOfTheDay, useDailyActivity, useRecordActivity } from "./hooks/useQuotes";
import StreakMapCard from "./components/StreakMapCard";

function getGreetingKey(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "home.greeting.morning";
  if (hour < 18) return "home.greeting.afternoon";
  return "home.greeting.evening";
}

export default function HomeScreen() {
  const router = useRouter();
  const { t, language } = useTranslation();
  const [userName, setUserName] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const { quote: quoteOfDay, loading: quoteLoading } = useQuoteOfTheDay();
  const { activity } = useDailyActivity();
  const { recordActivity } = useRecordActivity();

  useEffect(() => {
    const load = async () => {
      const settings = await Storage.getOnboardingSettings();
      setUserName(settings?.userName ?? "");
      
      // Load categories for carousel
      const repo = new MockPhrasesRepository();
      const cats = await repo.getCategories();
      setCategories(cats);
      
      // Record activity today on app open
      await recordActivity();
    };
    load();
  }, [recordActivity]);

  const handleMakeItYours = () => {
    if (!quoteOfDay) return;
    const params = new URLSearchParams({
      text: language === "es" ? quoteOfDay.text.es : quoteOfDay.text.en,
      author: quoteOfDay.author,
      style: JSON.stringify(quoteOfDay.style),
    });
    router.push(`/(modals)/customizer?${params.toString()}`);
  };

  const handleToggleLike = async () => {
    if (!quoteOfDay) return;
    await Storage.toggleLikedPhrase(quoteOfDay.id);
  };

  return (
    // <SafeAreaView style={styles.safeArea}>
    <GradientBackground colors={Gradients.dopamine} style={styles.container}>
      <View style={styles.header}>
        <View style={styles.profileContainer}>
          <ProfileAvatar name={userName} size={48} />
          <View>
            <Typography size="sm" weight="medium" color={Colors.slate[500]}>
              {t(getGreetingKey())} 🌞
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
            {t("home.hero.title")}
          </Typography>
          {quoteLoading ? (
            <Typography variant="serif" size="2xl" weight="regular" italic style={styles.heroQuote}>
              {t("home.hero.loading")}
            </Typography>
          ) : (
            <>
              <Typography variant="serif" size="2xl" weight="regular" italic style={styles.heroQuote}>
                {"\u201C"}{quoteOfDay ? (language === "es" ? quoteOfDay.text.es : quoteOfDay.text.en) : "The only way to do great work is to love what you do."}{"\u201D"}
              </Typography>
              <Typography size="sm" weight="medium" color={Colors.slate[600]}>
                — {quoteOfDay?.author ?? "Steve Jobs"}
              </Typography>
            </>
          )}

          <View style={styles.footerCard}>
            <PremiumButton
              style={styles.actionButton}
              onPress={handleMakeItYours}
              variant="whiteTranslucent"
              title={t("home.hero.cta")}
              size="sm"
            />
            <PremiumButton size="icon" onPress={handleToggleLike} variant="whiteTranslucent">
              <MaterialIcons name="favorite-border" size={24} color={Colors.background.light} />
            </PremiumButton>
          </View>
        </GradientBackground>

        {/* Category Carousel */}
        <View style={styles.carouselContainer}>
          <Typography size="base" weight="bold" style={styles.carouselTitle}>
            {t("home.carousel.title")}
          </Typography>
          <FlatList
            data={categories}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.carouselContent}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <PremiumButton
                style={styles.categoryChip}
                variant="whiteTranslucent"
                onPress={() => router.push(`/feed?categoryIds=${item.id}`)}
              >
                <MaterialIcons name={item.icon as any} size={18} color={item.iconColor} />
                <Typography size="sm" weight="medium" color={Colors.slate[700]}>
                  {item.name}
                </Typography>
              </PremiumButton>
            )}
          />
        </View>

        <StreakMapCard activity={activity} />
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
  carouselContainer: {
    gap: Spacing.sm,
  },
  carouselTitle: {
    paddingHorizontal: Spacing.xs,
  },
  carouselContent: {
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xs,
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
});
