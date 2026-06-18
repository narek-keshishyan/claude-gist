'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const CLI = path.join(__dirname, '..', 'hooks', 'gist-stats-cli.js');
const FIXTURE = path.join(__dirname, 'fixtures', 'transcript.jsonl');

test('CLI prints stats and writes savings file', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gist-'));
  fs.writeFileSync(path.join(dir, '.gist-history'), 'terse\nterse\nfull\n');
  const out = execFileSync('node', [CLI, FIXTURE], {
    env: { ...process.env, CLAUDE_CONFIG_DIR: dir },
    encoding: 'utf8',
  });
  assert.match(out, /gist stats/);
  assert.strictEqual(fs.readFileSync(path.join(dir, '.gist-savings'), 'utf8').trim(), '160');
});

test('CLI never throws when no transcript exists', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gist-'));
  assert.doesNotThrow(() => execFileSync('node', [CLI, '/no/such.jsonl'], {
    env: { ...process.env, CLAUDE_CONFIG_DIR: dir },
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }));
});
