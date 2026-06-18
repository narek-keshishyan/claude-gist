'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { classify } = require('../lib/classify');

const cases = [
  // safety floor wins over everything
  ['explain how to drop the users table', 'full'],   // 'drop' hits SAFETY first; 'explain' never evaluated
  ['delete the old migration files', 'full'],
  ['rm -rf node_modules then reinstall', 'full'],
  ['how do I rotate the auth token', 'full'],
  ['deploy to prod', 'full'],
  // minimal — simple lookup
  ['what is a closure', 'minimal'],
  ['which port does postgres use', 'minimal'],
  ['define idempotent', 'minimal'],
  // full — explanatory / design
  ['why does my react component re-render', 'full'],
  ['compare microservices vs monolith', 'full'],
  ['should I use a queue here', 'full'],
  // terse — default coding work
  ['add a dark mode toggle to the navbar', 'terse'],
  ['refactor this callback into async/await', 'terse'],
  ['fix the off-by-one in the pager', 'terse'],
];

for (const [prompt, expected] of cases) {
  test(`classify: ${JSON.stringify(prompt)} → ${expected}`, () => {
    assert.strictEqual(classify(prompt).level, expected);
  });
}

test('classify always returns a reason string', () => {
  assert.strictEqual(typeof classify('hello').reason, 'string');
});

test('classify tolerates non-string input', () => {
  assert.strictEqual(classify(undefined).level, 'terse');
});

test('classify whitespace-only prompt returns terse (fail-open)', () => {
  assert.strictEqual(classify('   ').level, 'terse');
});
