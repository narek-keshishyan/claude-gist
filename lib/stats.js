'use strict';
const fs = require('fs');
const path = require('path');
const { configDir } = require('./flag');

const COEFF = { minimal: 0.75, terse: 0.6, full: 0 };

function findLatestTranscript(projectsDir) {
  const root = projectsDir || path.join(configDir(), 'projects');
  let latest = null, latestMtime = -1;
  const stack = [root];
  while (stack.length) {
    const dir = stack.pop();
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { continue; }
    for (const e of entries) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) stack.push(p);
      else if (e.isFile() && p.endsWith('.jsonl')) {
        let mt; try { mt = fs.statSync(p).mtimeMs; } catch { continue; }
        if (mt > latestMtime) { latestMtime = mt; latest = p; }
      }
    }
  }
  return latest;
}

function parseTranscript(transcriptPath) {
  let outputTokens = 0, assistantTurns = 0;
  let raw;
  try { raw = fs.readFileSync(transcriptPath, 'utf8'); } catch { return { outputTokens, assistantTurns }; }
  for (const line of raw.split('\n')) {
    if (!line.trim()) continue;
    let entry; try { entry = JSON.parse(line); } catch { continue; }
    const usage = entry && entry.message && entry.message.usage;
    if (!usage) continue;
    outputTokens += usage.output_tokens || 0;
    assistantTurns += 1;
  }
  return { outputTokens, assistantTurns };
}

function computeStats(transcriptPath, history) {
  const { outputTokens, assistantTurns } = parseTranscript(transcriptPath);
  const histogram = { minimal: 0, terse: 0, full: 0 };
  for (const lvl of history) if (lvl in histogram) histogram[lvl] += 1;
  const turns = history.length || assistantTurns || 0;
  const avgPerTurn = turns > 0 ? outputTokens / turns : 0;
  let estSavedTokens = 0;
  for (const lvl of ['minimal', 'terse', 'full']) {
    const c = COEFF[lvl];
    if (c <= 0) continue;
    estSavedTokens += (avgPerTurn * histogram[lvl]) * (c / (1 - c));
  }
  return { outputTokens, turns, histogram, estSavedTokens: Math.round(estSavedTokens) };
}

function formatStats(s) {
  return [
    'gist stats — this session',
    `  Output tokens:     ${s.outputTokens.toLocaleString()}  (measured)`,
    `  Turns:             ${s.turns}`,
    `  Levels:            minimal ${s.histogram.minimal} · terse ${s.histogram.terse} · full ${s.histogram.full}`,
    `  Est. tokens saved: ~${s.estSavedTokens.toLocaleString()}  (estimate vs unconstrained baseline; full turns count 0)`,
  ].join('\n');
}

module.exports = { COEFF, findLatestTranscript, parseTranscript, computeStats, formatStats };
