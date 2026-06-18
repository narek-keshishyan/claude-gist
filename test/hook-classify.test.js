'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const HOOK = path.join(__dirname, '..', 'hooks', 'gist-classify.js');

function run(stdin) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gist-'));
  const out = execFileSync('node', [HOOK], {
    input: stdin,
    env: { ...process.env, CLAUDE_CONFIG_DIR: dir },
    encoding: 'utf8',
  });
  return { dir, out };
}

test('injects a terse directive for a coding prompt', () => {
  const { out, dir } = run(JSON.stringify({ hook_event_name: 'UserPromptSubmit', prompt: 'refactor this loop' }));
  const msg = JSON.parse(out);
  assert.strictEqual(msg.hookSpecificOutput.hookEventName, 'UserPromptSubmit');
  assert.match(msg.hookSpecificOutput.additionalContext, /THIS TURN: terse/);
  assert.strictEqual(fs.readFileSync(path.join(dir, '.gist-level'), 'utf8').trim(), 'terse');
  assert.strictEqual(fs.readFileSync(path.join(dir, '.gist-history'), 'utf8').trim(), 'terse');
});

test('safety prompt forces full', () => {
  const { out } = run(JSON.stringify({ prompt: 'delete the production database' }));
  assert.match(JSON.parse(out).hookSpecificOutput.additionalContext, /THIS TURN: full/);
});

test('malformed stdin → exit 0, no output (model falls back to full)', () => {
  const { out } = run('}{ not json');
  assert.strictEqual(out.trim(), '');
});
