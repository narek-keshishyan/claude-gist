'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const SH = path.join(__dirname, '..', 'hooks', 'gist-statusline.sh');

function run(env) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gist-'));
  if (env.level) fs.writeFileSync(path.join(dir, '.gist-level'), env.level);
  if (env.savings) fs.writeFileSync(path.join(dir, '.gist-savings'), env.savings);
  return execFileSync('bash', [SH], {
    env: { ...process.env, CLAUDE_CONFIG_DIR: dir, GIST_STATUSLINE: env.GIST_STATUSLINE || '1' },
    encoding: 'utf8',
  });
}

test('renders badge with level and savings', () => {
  assert.strictEqual(run({ level: 'terse', savings: '9100' }).trim(), '[GIST:terse] ⛏ 9.1k');
});

test('whitelists the level token', () => {
  assert.strictEqual(run({ level: 'rm -rf /', savings: '5' }).trim(), '');
});

test('opt-out via GIST_STATUSLINE=0', () => {
  assert.strictEqual(run({ level: 'terse', GIST_STATUSLINE: '0' }).trim(), '');
});
