import AsyncStorage from "@react-native-async-storage/async-storage";
import { OnboardingSettings, Quote, DailyActivity } from "../database/types";

const STORAGE_KEYS = {
  ONBOARDING_SETTINGS: "onboarding_settings",
  LIKED_PHRASES: "liked_phrases",
  QUOTE_OF_DAY: "quote_of_day",
  SAVED_QUOTES: "saved_quotes",
  USER_CREATIONS: "user_creations",
  DAILY_ACTIVITY: "daily_activity",
};

export const Storage = {
  async getOnboardingSettings(): Promise<OnboardingSettings | null> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING_SETTINGS);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error("Error getting onboarding settings:", e);
      return null;
    }
  },

  async saveOnboardingSettings(settings: Partial<OnboardingSettings>): Promise<void> {
    try {
      const current = await this.getOnboardingSettings();
      const newSettings = { ...current, ...settings };
      await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_SETTINGS, JSON.stringify(newSettings));
    } catch (e) {
      console.error("Error saving onboarding settings:", e);
    }
  },

  async clearOnboardingSettings(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEYS.ONBOARDING_SETTINGS);
  },

  async getLikedPhrases(): Promise<string[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.LIKED_PHRASES);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Error getting liked phrases:", e);
      return [];
    }
  },

  async toggleLikedPhrase(phraseId: string): Promise<void> {
    try {
      const liked = await this.getLikedPhrases();
      const newLiked = liked.includes(phraseId)
        ? liked.filter((id) => id !== phraseId)
        : [...liked, phraseId];
      await AsyncStorage.setItem(STORAGE_KEYS.LIKED_PHRASES, JSON.stringify(newLiked));
    } catch (e) {
      console.error("Error toggling liked phrase:", e);
    }
  },

  async getQuoteOfDay(): Promise<{ quote: Quote; timestamp: number } | null> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.QUOTE_OF_DAY);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error("Error getting quote of day:", e);
      return null;
    }
  },

  async saveQuoteOfDay(quote: Quote): Promise<void> {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.QUOTE_OF_DAY,
        JSON.stringify({ quote, timestamp: Date.now() })
      );
    } catch (e) {
      console.error("Error saving quote of day:", e);
    }
  },

  async getSavedQuotes(): Promise<Quote[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.SAVED_QUOTES);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Error getting saved quotes:", e);
      return [];
    }
  },

  async saveSavedQuotes(quotes: Quote[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SAVED_QUOTES, JSON.stringify(quotes));
    } catch (e) {
      console.error("Error saving saved quotes:", e);
    }
  },

  async getCustomQuotes(): Promise<Quote[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.USER_CREATIONS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Error getting custom quotes:", e);
      return [];
    }
  },

  async saveCustomQuotes(quotes: Quote[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.USER_CREATIONS, JSON.stringify(quotes));
    } catch (e) {
      console.error("Error saving custom quotes:", e);
    }
  },

  async getDailyActivity(): Promise<DailyActivity[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.DAILY_ACTIVITY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Error getting daily activity:", e);
      return [];
    }
  },

  async recordActivityToday(): Promise<void> {
    try {
      const activity = await this.getDailyActivity();
      const today = new Date().toISOString().split("T")[0];
      const existingIndex = activity.findIndex((a) => a.date === today);

      if (existingIndex >= 0) {
        activity[existingIndex].count += 1;
      } else {
        activity.push({ date: today, count: 1 });
      }

      await AsyncStorage.setItem(STORAGE_KEYS.DAILY_ACTIVITY, JSON.stringify(activity));
    } catch (e) {
      console.error("Error recording activity:", e);
    }
  },
};
