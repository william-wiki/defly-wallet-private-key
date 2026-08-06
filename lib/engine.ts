import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { checkPhraseShape, isHexKey, maskKey, maskPhrase } from './format.ts';

export type FindingKind = 'phrase' | 'key' | 'unknown';

