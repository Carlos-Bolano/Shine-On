/**
 * Shared text size configuration for quotes.
 * Used by both Feed and Customizer to ensure consistent rendering.
 *
 * Maps logical size keys (xs/sm/md/lg/xl) to Typography size tokens and line heights.
 */

export const QUOTE_TEXT_SIZES = {
  xs: { typographySize: "xl" as const, lineHeight: 24 },
  sm: { typographySize: "2xl" as const, lineHeight: 32 },
  md: { typographySize: "3xl" as const, lineHeight: 40 },
  lg: { typographySize: "4xl" as const, lineHeight: 48 },
  xl: { typographySize: "5xl" as const, lineHeight: 56 },
} as const;

export type QuoteTextSizeKey = keyof typeof QUOTE_TEXT_SIZES;
