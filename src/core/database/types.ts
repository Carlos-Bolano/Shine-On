export interface Category {
  id: string;
  name: string;
  icon: string;
  colorLight: string;
  colorDark: string;
  iconColor: string;
  gradients: string[];
}

export type TextColorToken = 'white' | 'dark' | 'cream' | 'vanilla' | 'blush' | 'peach' | 'sand' | 'lavender' | 'mint' | 'sky' | 'orange' | 'rose' | 'emerald' | 'violet' | 'gold' | 'coral' | 'teal' | 'indigo';
export type GrainLevelType = 'light' | 'medium' | 'high';

export type AuthorStyle = 'dash' | 'by' | 'name' | 'quoted';

export interface QuoteStyle {
  fontFamily: 'poppins' | 'jakarta' | 'dmSerif' | 'serif' | 'playfair' | 'cormorant' | 'lora' | 'nunito' | 'mono';
  fontSize: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  textAlign: 'left' | 'center' | 'right';
  textColor: TextColorToken;
  showQuotes: boolean;
  showLogo: boolean;
  backgroundId: string;
  showGrain: boolean;
  grainLevel: GrainLevelType;
  authorStyle: AuthorStyle;
}

export interface Phrase {
  id: string;
  text: string;
  author: string;
  categoryId: string;
  style: QuoteStyle;
  createdAt: string;
  isActive: boolean;
  likes: number;
}

export interface OnboardingSettings {
  hasCompletedOnboarding: boolean;
  selectedCategories: string[];
  frequency: number;
  startTime: string;
  endTime: string;
  userName?: string;
  userEmail?: string;
  language?: "es" | "en";
  notificationsEnabled?: boolean;
}
