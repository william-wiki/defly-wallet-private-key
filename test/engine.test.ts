import test from 'node:test';
import assert from 'node:assert/strict';
import { RecoveryEngine, renderSummary } from '../lib/engine.ts';
import { checkPhraseShape, isHexKey, maskKey, maskPhrase } from '../lib/format.ts';

const samplePhrase = 'abandon ability able about above absent absorb abstract absurd abuse access accident';
