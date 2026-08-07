import { useState, useEffect, useCallback } from "react";
import { MockPhrasesRepository } from "../../../core/database/mockPhrasesRepository";
import { Quote } from "../../../core/database/types";

const repository = new MockPhrasesRepository();

/**
 * Hook for fetching quotes, optionally filtered by category IDs.
 */
export function useQuotes(categoryIds?: string[]) {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchQuotes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await repository.getPhrases(categoryIds);
      setQuotes(data);
    } catch (e) {
      setError(e as Error);
    } finally {
      setLoading(false);
    }
  }, [categoryIds]);

  useEffect(() => {
    fetchQuotes();
  }, [fetchQuotes]);

  return { quotes, loading, error, refresh: fetchQuotes };
}

/**
 * Hook for fetching the Quote of the Day.
 */
export function useQuoteOfTheDay() {
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchQuote = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await repository.getQuoteOfTheDay();
      setQuote(data);
    } catch (e) {
      setError(e as Error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuote();
  }, [fetchQuote]);

  return { quote, loading, error, refresh: fetchQuote };
}

/**
 * Hook for fetching saved quotes.
 */
export function useSavedQuotes() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchQuotes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await repository.getSavedQuotes();
      setQuotes(data);
    } catch (e) {
      setError(e as Error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuotes();
  }, [fetchQuotes]);

  return { quotes, loading, error, refresh: fetchQuotes };
}
