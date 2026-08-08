import test from 'node:test';
import assert from 'node:assert/strict';
import { RecoveryEngine, renderSummary } from '../lib/engine.ts';
import { checkPhraseShape, isHexKey, maskKey, maskPhrase } from '../lib/format.ts';

const samplePhrase = 'abandon ability able about above absent absorb abstract absurd abuse access accident';

test('checkPhraseShape accepts a 12 word phrase and rejects short counts', () => {
  const good = checkPhraseShape(samplePhrase);
  assert.equal(good.count, 12);
  assert.equal(good.valid, true);
  const short = checkPhraseShape('abandon ability able');
  assert.equal(short.count, 3);
