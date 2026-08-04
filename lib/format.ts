export const MIN_WORDS = 12;
export const MAX_WORDS = 24;

export interface NormalizedPhrase {
  words: string[];
  count: number;
  valid: boolean;
  reason: string;
}

export function normalizePhrase(input: string): string[] {
  return input
