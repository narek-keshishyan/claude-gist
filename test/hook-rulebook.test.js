'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const HOOK = path.join(__dirname, '..', 'hooks', 'gist-rulebook.js');

function run(input) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gist-'));
  const out = execFileSync('node', [HOOK], {
    input: input || '{}',
    env: { ...process.env, CLAUDE_CONFIG_DIR: dir },
    encoding: 'utf8',
  });
  return { dir, out };
}

test('SessionStart prints rulebook to stdout', () => {
  const { out } = run('{"hook_event_name":"SessionStart","source":"startup"}');
  assert.match(out, /adaptive verbosity/i);
  assert.match(out, /THIS TURN/);
});

test('SessionStart sets default level to terse', () => {
  const { dir } = run('{}');
  assert.strictEqual(fs.readFileSync(path.join(dir, '.gist-level'), 'utf8').trim(), 'terse');
});

test('SessionStart exits 0 on malformed stdin', () => {
  // execFileSync throws on non-zero exit; absence of throw == exit 0
  assert.doesNotThrow(() => run('not json at all'));
});
