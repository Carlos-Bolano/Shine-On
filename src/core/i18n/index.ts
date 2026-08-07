import { useState, useCallback, useMemo } from "react";
import { Storage } from "../storage/storage";

type Language = "en" | "es";

const translations = {
  en: {
    // Home
    "home.greeting.morning": "Good morning",
    "home.greeting.afternoon": "Good afternoon",
    "home.greeting.evening": "Good evening",
    "home.hero.title": "QUOTE OF THE DAY",
    "home.hero.cta": "Make it yours",
    "home.hero.loading": "Loading...",
    "home.streak.title": "Daily Light Map",
    "home.streak.days": "days active",
    "home.streak.journey": "Your Journey",
    "home.streak.monthDays": "{{count}} days shining this month ✨",
    "home.streak.banner": "You're on a {{count}}-day streak!",
    "home.streak.consistency": "Consistency is the key to clarity.",
    "home.carousel.title": "Explore Categories",

    // Feed
    "feed.header.badge": "SHINE ON",
    "feed.action.like": "Me tocó",
    "feed.action.customize": "Style",
    "feed.action.share": "Share",
    "feed.header.loading": "Loading...",

    // Collection
    "collection.title": "My Collection",
    "collection.tabs.saved": "Saved Quotes",
    "collection.tabs.creations": "My Creations",
    "collection.empty.saved.title": "No saved quotes yet",
    "collection.empty.saved.subtitle": "Start saving quotes from the Feed",
    "collection.empty.creations.title": "No creations yet",
    "collection.empty.creations.subtitle": "Create your first quote with the + button",
    "collection.empty.cta": "Browse Feed",
    "collection.fab": "Create",

    // Settings
    "settings.title": "Settings",
    "settings.section.general": "GENERAL",
    "settings.section.profile": "PROFILE",
    "settings.section.credits": "CREDITS",
    "settings.language": "Language",
    "settings.language.english": "English",
    "settings.language.spanish": "Español",
    "settings.notifications": "Notifications",
    "settings.activeHours": "Active Hours",
    "settings.editProfile": "Edit Profile",
    "settings.profile.setYourName": "Set your name",
    "settings.credits.createdBy": "Created by",
    "settings.credits.github": "GitHub",
    "settings.credits.portfolio": "Portfolio",
    "settings.version": "Shine On v1.0.0",

    // Onboarding — Welcome
    "onboarding.welcome.title": "A ray of light",
    "onboarding.welcome.titleItalic": "for your day ✨",
    "onboarding.welcome.subtitle": "Welcome to Shine On, where every quote is a step towards a brighter you.",
    "onboarding.welcome.cta": "Continue",

    // Onboarding — Profile
    "onboarding.profile.title": "Nice to meet you! What's your name?",
    "onboarding.profile.subtitle": "We'll use your name to personalize your quotes and keep you inspired every day.",
    "onboarding.profile.name": "Name",
    "onboarding.profile.name.placeholder": "Enter your name",
    "onboarding.profile.email": "Email (optional)",
    "onboarding.profile.email.placeholder": "Enter your email",
    "onboarding.profile.email.note": "Its optional. It will be use to send you updates and tips.",
    "onboarding.profile.next": "Continue",

    // Onboarding — Categories
    "onboarding.categories.step": "Step 3 of 4",
    "onboarding.categories.title": "What lights you up?",
    "onboarding.categories.subtitle": "Select the categories where you'd like to see daily inspiration.",
    "onboarding.categories.next": "Continue Journey",

    // Onboarding — Rhythm
    "onboarding.rhythm.title": "How often should we inspire you?",
    "onboarding.rhythm.subtitle": "Choose your daily frequency and active hours for personalized motivation.",
    "onboarding.rhythm.frequency": "Frequency",
    "onboarding.rhythm.frequency.times": "times per day",
    "onboarding.rhythm.frequency.1": "1 time",
    "onboarding.rhythm.frequency.5": "5 times",
    "onboarding.rhythm.activeHours": "Active hours",
    "onboarding.rhythm.from": "From",
    "onboarding.rhythm.until": "Until",
    "onboarding.rhythm.hint": "Shine will only send quotes during this time",
    "onboarding.rhythm.finish": "Start shining",
    "onboarding.rhythm.modal.startTitle": "Select Start Time",
    "onboarding.rhythm.modal.endTitle": "Select End Time",
    "onboarding.rhythm.modal.hour": "HOUR",
    "onboarding.rhythm.modal.min": "MIN",
    "onboarding.rhythm.modal.period": "PERIOD",
    "onboarding.rhythm.modal.cancel": "Cancel",
    "onboarding.rhythm.modal.confirm": "Confirm",

    // Common
    "common.continue": "Continue",
    "common.back": "Back",
    "common.loading": "Loading...",
    "common.day.sun": "Sun",
    "common.day.mon": "Mon",
    "common.day.tue": "Tue",
    "common.day.wed": "Wed",
    "common.day.thu": "Thu",
    "common.day.fri": "Fri",
    "common.day.sat": "Sat",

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
    "home.hero.title": "FRASE DEL DÍA",
    "home.hero.cta": "Hazla tuya",
    "home.hero.loading": "Cargando...",
    "home.streak.title": "Mapa de Luz Diaria",
    "home.streak.days": "días activos",
    "home.streak.journey": "Tu Camino",
    "home.streak.monthDays": "{{count}} días brillando este mes ✨",
    "home.streak.banner": "¡Llevas {{count}} días seguidos brillando!",
    "home.streak.consistency": "La constancia es la clave de la claridad.",
    "home.carousel.title": "Explorar Categorías",

    // Feed
    "feed.header.badge": "SHINE ON",
    "feed.action.like": "Me tocó",
    "feed.action.customize": "Estilo",
    "feed.action.share": "Compartir",
    "feed.header.loading": "Cargando...",

    // Collection
    "collection.title": "Mi Colección",
    "collection.tabs.saved": "Frases Guardadas",
    "collection.tabs.creations": "Mis Creaciones",
    "collection.empty.saved.title": "Aún no hay frases guardadas",
    "collection.empty.saved.subtitle": "Empieza a guardar frases del Feed",
    "collection.empty.creations.title": "Aún no hay creaciones",
    "collection.empty.creations.subtitle": "Crea tu primera frase con el botón +",
    "collection.empty.cta": "Explorar Feed",
    "collection.fab": "Crear",

    // Settings
    "settings.title": "Configuración",
    "settings.section.general": "GENERAL",
    "settings.section.profile": "PERFIL",
    "settings.section.credits": "CRÉDITOS",
    "settings.language": "Idioma",
    "settings.language.english": "English",
    "settings.language.spanish": "Español",
    "settings.notifications": "Notificaciones",
    "settings.activeHours": "Horas Activas",
    "settings.editProfile": "Editar Perfil",
    "settings.profile.setYourName": "Establece tu nombre",
    "settings.credits.createdBy": "Creado por",
    "settings.credits.github": "GitHub",
    "settings.credits.portfolio": "Portafolio",
    "settings.version": "Shine On v1.0.0",

    // Onboarding — Welcome
    "onboarding.welcome.title": "Un rayo de luz",
    "onboarding.welcome.titleItalic": "para tu día ✨",
    "onboarding.welcome.subtitle": "Bienvenido a Shine On, donde cada frase es un paso hacia una versión más brillante de ti.",
    "onboarding.welcome.cta": "Continuar",

    // Onboarding — Profile
    "onboarding.profile.title": "¡Encantado! ¿Cómo te llamas?",
    "onboarding.profile.subtitle": "Usaremos tu nombre para personalizar tus frases y mantenerte inspirado todos los días.",
    "onboarding.profile.name": "Nombre",
    "onboarding.profile.name.placeholder": "Ingresa tu nombre",
    "onboarding.profile.email": "Correo (opcional)",
    "onboarding.profile.email.placeholder": "Ingresa tu correo",
    "onboarding.profile.email.note": "Es opcional. Se usará para enviarte actualizaciones y consejos.",
    "onboarding.profile.next": "Continuar",

    // Onboarding — Categories
    "onboarding.categories.step": "Paso 3 de 4",
    "onboarding.categories.title": "¿Qué te enciende?",
    "onboarding.categories.subtitle": "Selecciona las categorías donde te gustaría ver inspiración diaria.",
    "onboarding.categories.next": "Continuar",

    // Onboarding — Rhythm
    "onboarding.rhythm.title": "¿Con qué frecuencia quieres inspirarte?",
    "onboarding.rhythm.subtitle": "Elige tu frecuencia diaria y horas activas para motivación personalizada.",
    "onboarding.rhythm.frequency": "Frecuencia",
    "onboarding.rhythm.frequency.times": "veces al día",
    "onboarding.rhythm.frequency.1": "1 vez",
    "onboarding.rhythm.frequency.5": "5 veces",
    "onboarding.rhythm.activeHours": "Horas activas",
    "onboarding.rhythm.from": "Desde",
    "onboarding.rhythm.until": "Hasta",
    "onboarding.rhythm.hint": "Shine solo enviará frases durante este horario",
    "onboarding.rhythm.finish": "Comenzar",
    "onboarding.rhythm.modal.startTitle": "Seleccionar Hora de Inicio",
    "onboarding.rhythm.modal.endTitle": "Seleccionar Hora de Fin",
    "onboarding.rhythm.modal.hour": "HORA",
    "onboarding.rhythm.modal.min": "MIN",
    "onboarding.rhythm.modal.period": "PERÍODO",
    "onboarding.rhythm.modal.cancel": "Cancelar",
    "onboarding.rhythm.modal.confirm": "Confirmar",

    // Common
    "common.continue": "Continuar",
    "common.back": "Volver",
    "common.loading": "Cargando...",
    "common.day.sun": "Dom",
    "common.day.mon": "Lun",
    "common.day.tue": "Mar",
    "common.day.wed": "Mié",
    "common.day.thu": "Jue",
    "common.day.fri": "Vie",
    "common.day.sat": "Sáb",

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
export function t(key: string, params?: Record<string, string | number>): string {
  const lang = currentLanguage;
  // Translations are flat with dot-separated keys (e.g. "home.greeting.morning")
  // Direct property access, not nested traversal
  const dict = translations[lang] as Record<string, string>;
  let result = dict?.[key] ?? key;

  if (params) {
    for (const [paramKey, paramValue] of Object.entries(params)) {
      result = result.replace(new RegExp(`\\{\\{${paramKey}\\}\\}`, "g"), String(paramValue));
    }
  }

  return result;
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
 * The t function is recreated when language changes, forcing re-renders.
 */
export function useTranslation() {
  const [language, setLanguageState] = useState<Language>(currentLanguage);

  const setLanguage = useCallback(async (lang: Language) => {
    currentLanguage = lang;
    setLanguageState(lang);
    await Storage.saveOnboardingSettings({ language: lang });
  }, []);

  // Recreate t function when language changes so components re-render
  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      const dict = translations[language] as Record<string, string>;
      let result = dict?.[key] ?? key;
      if (params) {
        for (const [paramKey, paramValue] of Object.entries(params)) {
          result = result.replace(new RegExp(`\\{\\{${paramKey}\\}\\}`, "g"), String(paramValue));
        }
      }
      return result;
    },
    [language],
  );

  return { t, language, setLanguage };
}
