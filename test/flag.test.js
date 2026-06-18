'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

function freshConfig() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gist-'));
  process.env.CLAUDE_CONFIG_DIR = dir;
  delete require.cache[require.resolve('../lib/flag')];
  return { dir, flag: require('../lib/flag') };
}

test('setLevel/getLevel round-trip', () => {
  const { flag } = freshConfig();
  assert.strictEqual(flag.setLevel('terse'), true);
  assert.strictEqual(flag.getLevel(), 'terse');
});

test('invalid level is coerced to full on write', () => {
  const { flag } = freshConfig();
  flag.setLevel('bogus');
  assert.strictEqual(flag.getLevel(), 'full');
});

test('recordTurn appends history in order', () => {
  const { flag } = freshConfig();
  flag.recordTurn('terse'); flag.recordTurn('full'); flag.recordTurn('minimal');
  assert.deepStrictEqual(flag.getHistory(), ['terse', 'full', 'minimal']);
});

test('savings round-trip, non-numeric reads null', () => {
  const { flag } = freshConfig();
  assert.strictEqual(flag.getSavings(), null);
  flag.setSavings(1234.6);
  assert.strictEqual(flag.getSavings(), 1235);
});

test('refuses to write through a symlinked target', () => {
  const { dir, flag } = freshConfig();
  const real = path.join(dir, 'real.txt');
  fs.writeFileSync(real, 'untouched');
  const link = path.join(dir, '.gist-level');
  fs.symlinkSync(real, link);
  assert.strictEqual(flag.setLevel('terse'), false);
  assert.strictEqual(fs.readFileSync(real, 'utf8'), 'untouched');
});

test('appendLine refuses to write through a symlinked target', () => {
  const { dir, flag } = freshConfig();
  const real = path.join(dir, 'real.txt');
  fs.writeFileSync(real, 'untouched');
  const link = flag.paths.history;
  fs.symlinkSync(real, link);
  assert.strictEqual(flag.recordTurn('terse'), false);
  assert.strictEqual(fs.readFileSync(real, 'utf8'), 'untouched');
});
