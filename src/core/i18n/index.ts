import { useState, useCallback } from "react";
import { Storage } from "../storage/storage";

type Language = "en" | "es";

const translations = {
  en: {
    // Home
    "home.greeting.morning": "Good morning",
    "home.greeting.afternoon": "Good afternoon",
    "home.greeting.evening": "Good evening",
    "home.hero.title": "Quote of the Day",
    "home.hero.cta": "Make it yours",
    "home.streak.title": "Daily Light Map",
    "home.streak.days": "days active",

    // Feed
    "feed.header.badge": "Discover",
    "feed.action.like": "Me tocó",
    "feed.action.customize": "Make It Yours",
    "feed.action.share": "Share",

    // Collection
    "collection.tabs.saved": "Saved Quotes",
    "collection.tabs.creations": "My Creations",
    "collection.empty.title": "Your collection is empty",
    "collection.empty.subtitle": "Start saving quotes from the Feed",
    "collection.empty.cta": "Browse Feed",
    "collection.fab": "Create",

    // Settings
    "settings.title": "Settings",
    "settings.language": "Language",
    "settings.language.english": "English",
    "settings.language.spanish": "Español",
    "settings.notifications": "Notifications",
    "settings.profile": "Profile",
    "settings.about": "About",

    // Onboarding
    "onboarding.welcome.title": "A ray of light for your day ✨",
    "onboarding.welcome.subtitle": "Your personal sanctuary of inspiration",
    "onboarding.welcome.cta": "Get Started",
    "onboarding.profile.name": "Your Name",
    "onboarding.profile.name.placeholder": "Enter your name",
    "onboarding.profile.email": "Email (optional)",
    "onboarding.profile.email.placeholder": "your@email.com",
    "onboarding.profile.next": "Next",
    "onboarding.categories.title": "What inspires you?",
    "onboarding.categories.subtitle": "Select your interests",
    "onboarding.categories.next": "Next",
    "onboarding.rhythm.title": "Your daily rhythm",
    "onboarding.rhythm.frequency": "How many quotes per day?",
    "onboarding.rhythm.time": "Active hours",
    "onboarding.rhythm.finish": "Start My Journey",

    // Categories
    "category.self-love": "Self-Love",
    "category.growth": "Growth",
    "category.calm": "Calm",
    "category.focus": "Focus",
    "category.confidence": "Confidence",
    "category.gratitude": "Gratitude",
  },
  es: {
    // Home
    "home.greeting.morning": "Buenos días",
    "home.greeting.afternoon": "Buenas tardes",
    "home.greeting.evening": "Buenas noches",
    "home.hero.title": "Frase del Día",
    "home.hero.cta": "Hazla tuya",
    "home.streak.title": "Mapa de Luz Diaria",
    "home.streak.days": "días activos",

    // Feed
    "feed.header.badge": "Descubrir",
    "feed.action.like": "Me tocó",
    "feed.action.customize": "Hazla Tuya",
    "feed.action.share": "Compartir",

    // Collection
    "collection.tabs.saved": "Frases Guardadas",
    "collection.tabs.creations": "Mis Creaciones",
    "collection.empty.title": "Tu colección está vacía",
    "collection.empty.subtitle": "Empieza a guardar frases del Feed",
    "collection.empty.cta": "Explorar Feed",
    "collection.fab": "Crear",

    // Settings
    "settings.title": "Configuración",
    "settings.language": "Idioma",
    "settings.language.english": "English",
    "settings.language.spanish": "Español",
    "settings.notifications": "Notificaciones",
    "settings.profile": "Perfil",
    "settings.about": "Acerca de",

    // Onboarding
    "onboarding.welcome.title": "Un rayo de luz para tu día ✨",
    "onboarding.welcome.subtitle": "Tu santuario personal de inspiración",
    "onboarding.welcome.cta": "Comenzar",
    "onboarding.profile.name": "Tu Nombre",
    "onboarding.profile.name.placeholder": "Ingresa tu nombre",
    "onboarding.profile.email": "Correo (opcional)",
    "onboarding.profile.email.placeholder": "tu@correo.com",
    "onboarding.profile.next": "Siguiente",
    "onboarding.categories.title": "¿Qué te inspira?",
    "onboarding.categories.subtitle": "Selecciona tus intereses",
    "onboarding.categories.next": "Siguiente",
    "onboarding.rhythm.title": "Tu ritmo diario",
    "onboarding.rhythm.frequency": "¿Cuántas frases por día?",
    "onboarding.rhythm.time": "Horas activas",
    "onboarding.rhythm.finish": "Comenzar Mi Viaje",

    // Categories
    "category.self-love": "Amor Propio",
    "category.growth": "Crecimiento",
    "category.calm": "Calma",
    "category.focus": "Enfoque",
    "category.confidence": "Confianza",
    "category.gratitude": "Gratitud",
  },
} as const;

let currentLanguage: Language = "en";

/**
 * Translation function — returns the translated string for the given key.
 */
export function t(key: string): string {
  const lang = currentLanguage;
  const keys = key.split(".");
  let value: any = translations[lang];

  for (const k of keys) {
    value = value?.[k];
  }

  return (typeof value === "string" ? value : key) as string;
}

/**
 * Get the current language.
 */
export function getLanguage(): Language {
  return currentLanguage;
}

/**
 * Set the current language.
 */
export function setLanguage(lang: Language): void {
  currentLanguage = lang;
}

/**
 * React hook for translations.
 * Returns { t, language, setLanguage }.
 */
export function useTranslation() {
  const [language, setLanguageState] = useState<Language>(currentLanguage);

  const setLanguage = useCallback(async (lang: Language) => {
    currentLanguage = lang;
    setLanguageState(lang);
    await Storage.saveOnboardingSettings({ language: lang });
  }, []);

  return { t, language, setLanguage };
}
