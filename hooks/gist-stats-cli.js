#!/usr/bin/env node
'use strict';
const flag = require('../lib/flag');
const stats = require('../lib/stats');
try {
  const tp = process.argv[2] || stats.findLatestTranscript();
  const s = stats.computeStats(tp, flag.getHistory());
  flag.setSavings(s.estSavedTokens);
  process.stdout.write(stats.formatStats(s) + '\n');
} catch {
  process.stdout.write('gist stats unavailable (no transcript found yet).\n');
}
process.exit(0);
