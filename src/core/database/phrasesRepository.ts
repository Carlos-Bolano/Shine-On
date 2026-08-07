import { Category, Quote, DailyActivity } from './types';

export interface PhrasesRepository {
  getCategories(): Promise<Category[]>;
  getPhrases(categoryIds?: string[]): Promise<Quote[]>;
  toggleLike(phraseId: string): Promise<void>;
  getQuoteOfTheDay(): Promise<Quote>;
  saveCustomQuote(quote: Omit<Quote, 'createdAt' | 'id'>): Promise<Quote>;
  getSavedQuotes(): Promise<Quote[]>;
  getUserCreations(): Promise<Quote[]>;
  getDailyActivity(): Promise<DailyActivity[]>;
  recordActivityToday(): Promise<void>;
}
