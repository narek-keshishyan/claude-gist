'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');

test('plugin.json is valid and wires both hooks to existing files', () => {
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, '.claude-plugin', 'plugin.json'), 'utf8'));
  assert.strictEqual(m.name, 'gist');
  assert.ok(m.hooks.SessionStart && m.hooks.UserPromptSubmit);
  const cmds = JSON.stringify(m.hooks);
  for (const f of ['gist-rulebook.js', 'gist-classify.js']) {
    assert.ok(cmds.includes(f), `manifest references ${f}`);
    assert.ok(fs.existsSync(path.join(ROOT, 'hooks', f)), `${f} exists`);
  }
});

test('marketplace.json lists the gist plugin', () => {
  const mk = JSON.parse(fs.readFileSync(path.join(ROOT, '.claude-plugin', 'marketplace.json'), 'utf8'));
  assert.ok(Array.isArray(mk.plugins) && mk.plugins.some(p => p.name === 'gist'));
});
