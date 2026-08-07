import { PhrasesRepository } from './phrasesRepository';
import { Category, Quote, DailyActivity } from './types';
import { MOCK_CATEGORIES, MOCK_PHRASES } from './mockData';
import { Storage } from '../storage/storage';

export class MockPhrasesRepository implements PhrasesRepository {
  private phrases: Quote[] = [...MOCK_PHRASES];

  async getCategories(): Promise<Category[]> {
    return MOCK_CATEGORIES;
  }

  async getPhrases(categoryIds?: string[]): Promise<Quote[]> {
    if (!categoryIds || categoryIds.length === 0) {
      return this.phrases;
    }
    return this.phrases.filter(phrase => categoryIds.includes(phrase.categoryId));
  }

  async toggleLike(phraseId: string): Promise<void> {
    const phraseIndex = this.phrases.findIndex(p => p.id === phraseId);
    if (phraseIndex !== -1) {
      this.phrases[phraseIndex] = {
        ...this.phrases[phraseIndex],
        likes: this.phrases[phraseIndex].likes + 1,
      };
    }
  }

  async getQuoteOfTheDay(): Promise<Quote> {
    const cached = await Storage.getQuoteOfDay();

    if (cached) {
      const hoursSince = (Date.now() - cached.timestamp) / (1000 * 60 * 60);
      if (hoursSince < 24) {
        return cached.quote;
      }
    }

    // Deterministic daily rotation based on date
    const today = new Date();
    const dayOfYear = Math.floor(
      (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24)
    );
    const index = dayOfYear % this.phrases.length;
    const quote = this.phrases[index];

    await Storage.saveQuoteOfDay(quote);
    return quote;
  }

  async saveCustomQuote(quoteData: Omit<Quote, 'createdAt' | 'id'>): Promise<Quote> {
    const newQuote: Quote = {
      ...quoteData,
      id: `custom-${Date.now()}`,
      createdAt: new Date().toISOString(),
      isCustom: true,
    };

    const customQuotes = await Storage.getCustomQuotes();
    customQuotes.push(newQuote);
    await Storage.saveCustomQuotes(customQuotes);

    return newQuote;
  }

  async getSavedQuotes(): Promise<Quote[]> {
    return Storage.getSavedQuotes();
  }

  async getUserCreations(): Promise<Quote[]> {
    return Storage.getCustomQuotes();
  }

  async getDailyActivity(): Promise<DailyActivity[]> {
    return Storage.getDailyActivity();
  }

  async recordActivityToday(): Promise<void> {
    await Storage.recordActivityToday();
  }
}
