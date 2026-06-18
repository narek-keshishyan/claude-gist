'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { RULEBOOK, directive } = require('../lib/rulebook');

test('rulebook names all three levels and the fallback', () => {
  for (const lvl of ['minimal', 'terse', 'full']) assert.ok(RULEBOOK.includes(lvl));
  assert.match(RULEBOOK, /if no directive/i);
});

test('rulebook states the verbatim-preservation rule', () => {
  assert.match(RULEBOOK, /code blocks/i);
  assert.match(RULEBOOK, /error/i);
});

test('directive formats level and reason', () => {
  assert.strictEqual(directive('terse', 'default coding task'),
    'THIS TURN: terse — reason: default coding task');
  assert.strictEqual(directive('full'), 'THIS TURN: full');
});
