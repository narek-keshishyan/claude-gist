'use strict';
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { parseTranscript, computeStats, formatStats, COEFF, findLatestTranscript } = require('../lib/stats');

const FIXTURE = path.join(__dirname, 'fixtures', 'transcript.jsonl');

test('parseTranscript sums output tokens across assistant turns', () => {
  const r = parseTranscript(FIXTURE);
  assert.strictEqual(r.outputTokens, 600);
  assert.strictEqual(r.assistantTurns, 3);
});

test('parseTranscript on missing file returns zeros', () => {
  const r = parseTranscript('/no/such/file.jsonl');
  assert.deepStrictEqual(r, { outputTokens: 0, assistantTurns: 0 });
});

test('computeStats builds histogram and conservative savings', () => {
  const history = ['terse', 'terse', 'full']; // turns = 3, avg = 200
  const s = computeStats(FIXTURE, history);
  assert.strictEqual(s.outputTokens, 600);
  assert.strictEqual(s.turns, 3);
  assert.deepStrictEqual(s.histogram, { minimal: 0, terse: 2, full: 1 });
  // terse: aL=400, saved=400*0.4=160; full contributes 0.
  assert.strictEqual(s.estSavedTokens, 160);
});

test('full coefficient is zero', () => {
  assert.strictEqual(COEFF.full, 0);
});

test('formatStats labels the estimate and shows measured tokens', () => {
  const s = computeStats(FIXTURE, ['terse', 'terse', 'full']);
  const txt = formatStats(s);
  assert.match(txt, /measured/);
  assert.match(txt, /estimate/);
  assert.match(txt, /600/);
});

test('findLatestTranscript returns null for a nonexistent root directory', () => {
  assert.strictEqual(findLatestTranscript('/no/such/dir/at/all'), null);
});
