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
  assert.equal(short.valid, false);
});

test('RecoveryEngine scans mixed backup lines and masks values', () => {
  const hexKey = 'a'.repeat(64);
  const text = [samplePhrase, hexKey, 'not a usable entry'].join('\n');
  const engine = new RecoveryEngine({ reveal: false, visibleWords: 2 });
  const summary = engine.scanText(text, 'backup.txt');
  assert.equal(summary.total, 3);
  assert.equal(summary.valid, 2);
  assert.equal(summary.invalid, 1);
  assert.equal(summary.findings[0].kind, 'phrase');
  assert.equal(summary.findings[1].kind, 'key');
  assert.equal(summary.findings[0].preview, 'abandon ability [10 hidden]');
  assert.equal(summary.findings[1].preview, maskKey(hexKey));
  assert.equal(summary.findings[0].fingerprint.length, 16);
  const rendered = renderSummary(summary);
  assert.match(rendered, /backup\.txt: 2 valid, 1 invalid/);
});

test('format helpers validate hex keys and mask short values', () => {
  assert.equal(isHexKey('a'.repeat(64)), true);
  assert.equal(isHexKey('xyz'), false);
  assert.equal(maskPhrase(['one', 'two', 'three'], 1), 'one [2 hidden]');
  assert.equal(maskKey('short'), '*****');
});
