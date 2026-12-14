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
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 0);
}

export function checkPhraseShape(input: string): NormalizedPhrase {
  const words = normalizePhrase(input);
  const count = words.length;
  if (count === 0) {
    return { words, count, valid: false, reason: 'empty phrase' };
  }
  if (count < MIN_WORDS || count > MAX_WORDS) {
    return {
      words,
      count,
      valid: false,
      reason: `word count ${count} outside ${MIN_WORDS}-${MAX_WORDS}`,
    };
  }
  if (count % 3 !== 0) {
    return { words, count, valid: false, reason: 'word count must be a multiple of 3' };
  }
  const short = words.find((word) => word.length < 3);
  if (short !== undefined) {
    return { words, count, valid: false, reason: `word too short: ${short}` };
  }
  return { words, count, valid: true, reason: 'ok' };
}

export function maskPhrase(words: string[], visible: number): string {
  const keep = Math.max(0, Math.min(visible, words.length));
  const head = words.slice(0, keep);
  const rest = words.length - keep;
  const tail = rest > 0 ? ` [${rest} hidden]` : '';
  return `${head.join(' ')}${tail}`.trim();
}

export function isHexKey(input: string): boolean {
  const trimmed = input.trim().replace(/^0x/i, '');
  return /^[0-9a-fA-F]+$/.test(trimmed) && trimmed.length >= 32 && trimmed.length <= 128;
}

export function maskKey(input: string): string {
  const trimmed = input.trim();
  if (trimmed.length <= 10) {
    return '*'.repeat(trimmed.length);
  }
  const head = trimmed.slice(0, 6);
  const tail = trimmed.slice(-4);
  return `${head}${'*'.repeat(6)}${tail}`;
}

export function formatReportLine(label: string, value: string): string {
  return `${label.padEnd(14)} ${value}`;
}
