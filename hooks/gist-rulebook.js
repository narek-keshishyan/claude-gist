#!/usr/bin/env node
'use strict';
// SessionStart: stdout is auto-added to the model's context by Claude Code.
try {
  const { RULEBOOK } = require('../lib/rulebook');
  const flag = require('../lib/flag');
  flag.setLevel('terse'); // session default
  process.stdout.write(RULEBOOK + '\n');
} catch { /* silent-fail: never block session start */ }
process.exit(0);
