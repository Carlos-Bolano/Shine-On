import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GradientBackground } from "../../components/GradientBackground";
import { Typography } from "../../components/Typography";
import { Quote } from "../../core/database/types";
import { useSavedQuotes, useUserCreations } from "../home/hooks/useQuotes";
import { BorderRadius, Colors, Gradients, Spacing } from "../../core/theme";
import { useTranslation } from "../../core/i18n";

type TabId = "saved" | "creations";

const TABS: { id: TabId; label: string }[] = [
  { id: "saved", label: "Saved Quotes" },
  { id: "creations", label: "My Creations" },
];

export default function CollectionScreen() {
  const router = useRouter();
  const { t, language } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabId>("saved");
  const { quotes: savedQuotes, loading: savedLoading } = useSavedQuotes();
  const { quotes: creations, loading: creationsLoading } = useUserCreations();

  const loading = activeTab === "saved" ? savedLoading : creationsLoading;
  const quotes = activeTab === "saved" ? savedQuotes : creations;

  const handleOpenCustomizer = () => {
    router.push("/(modals)/customizer");
  };

  const handleNavigateToFeed = () => {
    router.push("/(tabs)/feed");
  };

  const renderQuoteCard = ({ item }: { item: Quote }) => (
    <GradientBackground
      colors={Gradients.calm}
      style={styles.quoteCard}
    >
      <Typography variant="serif" size="sm" weight="regular" italic style={styles.quoteText}>
        {"\u201C"}{language === "es" ? item.text.es : item.text.en}{"\u201D"}
      </Typography>
      <Typography size="xs" weight="medium" color={Colors.slate[600]}>
        — {item.author}
      </Typography>
    </GradientBackground>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <MaterialIcons
        name={activeTab === "saved" ? "favorite-border" : "brush"}
        size={64}
        color={Colors.slate[300]}
      />
      <Typography size="lg" weight="medium" color={Colors.slate[500]}>
        {activeTab === "saved" ? t("collection.empty.saved.title") : t("collection.empty.creations.title")}
      </Typography>
      <Typography size="sm" weight="medium" color={Colors.slate[400]} style={styles.emptyHint}>
        {activeTab === "saved"
          ? t("collection.empty.saved.subtitle")
          : t("collection.empty.creations.subtitle")}
      </Typography>
      {activeTab === "saved" && (
        <TouchableOpacity style={styles.ctaButton} onPress={handleNavigateToFeed}>
          <MaterialIcons name="explore" size={20} color="#fff" />
          <Typography size="sm" weight="bold" color="#fff">
            {t("collection.empty.cta")}
          </Typography>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Typography size="2xl" weight="bold">
            {t("collection.title")}
          </Typography>
        </View>

        {/* Segmented Tabs */}
        <View style={styles.tabContainer}>
          {(["saved", "creations"] as TabId[]).map((tabId) => (
            <TouchableOpacity
              key={tabId}
              style={[styles.tab, activeTab === tabId && styles.tabActive]}
              onPress={() => setActiveTab(tabId)}
            >
              <Typography
                size="sm"
                weight={activeTab === tabId ? "bold" : "medium"}
                color={activeTab === tabId ? "#fff" : Colors.slate[500]}
              >
                {tabId === "saved" ? t("collection.tabs.saved") : t("collection.tabs.creations")}
              </Typography>
            </TouchableOpacity>
          ))}
        </View>

        {/* Content */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.primary} />
          </View>
        ) : quotes.length === 0 ? (
          renderEmptyState()
        ) : (
          <FlatList
            data={quotes}
            keyExtractor={(item) => item.id}
            renderItem={renderQuoteCard}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}

        {/* FAB */}
        <TouchableOpacity style={styles.fab} onPress={handleOpenCustomizer}>
          <MaterialIcons name="add" size={28} color="#fff" />
        </TouchableOpacity>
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
  tabContainer: {
    flexDirection: "row",
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    backgroundColor: Colors.slate[100],
    borderRadius: BorderRadius.full,
    padding: Spacing.xs,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: "center",
    borderRadius: BorderRadius.full,
  },
  tabActive: {
    backgroundColor: Colors.primary,
  },
  listContent: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  quoteCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.default,
    gap: Spacing.sm,
  },
  quoteText: {
    lineHeight: 24,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
  },
  emptyHint: {
    textAlign: "center",
  },
  ctaButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + Spacing.xs,
    borderRadius: BorderRadius.full,
    marginTop: Spacing.sm,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  fab: {
    position: "absolute",
    bottom: Spacing.xl,
    right: Spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
