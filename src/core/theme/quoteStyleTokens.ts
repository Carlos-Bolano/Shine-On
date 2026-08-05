import { TextColorToken, GrainLevelType } from '../database/types';

export interface TextColorOption {
  id: TextColorToken;
  color: string;
  label: string;
}

export const TEXT_COLOR_OPTIONS: TextColorOption[] = [
  { id: 'white', color: '#ffffff', label: 'White' },
  { id: 'dark', color: '#0f172a', label: 'Dark' },
  { id: 'cream', color: '#fef3c7', label: 'Cream' },
  { id: 'vanilla', color: '#fef9ef', label: 'Vanilla' },
  { id: 'blush', color: '#ffe4e6', label: 'Blush' },
  { id: 'peach', color: '#ffedd5', label: 'Peach' },
  { id: 'sand', color: '#f5e6d3', label: 'Sand' },
  { id: 'lavender', color: '#ede9fe', label: 'Lavender' },
  { id: 'mint', color: '#d1fae5', label: 'Mint' },
  { id: 'sky', color: '#e0f2fe', label: 'Sky' },
  { id: 'orange', color: '#ee5f2b', label: 'Orange' },
  { id: 'rose', color: '#fda4af', label: 'Rose' },
  { id: 'emerald', color: '#6ee7b7', label: 'Emerald' },
  { id: 'violet', color: '#c4b5fd', label: 'Violet' },
  { id: 'gold', color: '#fbbf24', label: 'Gold' },
  { id: 'coral', color: '#fb7185', label: 'Coral' },
  { id: 'teal', color: '#2dd4bf', label: 'Teal' },
  { id: 'indigo', color: '#818cf8', label: 'Indigo' },
];

export function resolveTextColor(token: TextColorToken): string {
  return TEXT_COLOR_OPTIONS.find((t) => t.id === token)?.color ?? '#ffffff';
}

export const GRAIN_OPTIONS: { id: GrainLevelType; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
];
