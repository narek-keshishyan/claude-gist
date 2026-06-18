#!/usr/bin/env node
'use strict';
const { classify } = require('../lib/classify');
const { directive } = require('../lib/rulebook');
const flag = require('../lib/flag');

let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', c => { input += c; });
process.stdin.on('error', () => process.exit(0));
process.stdin.on('end', () => {
  try {
    const data = JSON.parse(input);
    const prompt = typeof data.prompt === 'string' ? data.prompt : '';

    let level, reason;
    try { ({ level, reason } = classify(prompt)); }
    catch { level = 'full'; reason = 'classifier error (fail-open)'; }

    flag.setLevel(level);
    flag.recordTurn(level);

    process.stdout.write(JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'UserPromptSubmit',
        additionalContext: directive(level, reason),
      },
    }));
  } catch {
    // Unparseable input → emit nothing → model uses `full` per rulebook fallback.
  }
  process.exit(0);
});
