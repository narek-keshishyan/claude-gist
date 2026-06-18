'use strict';

const LEVELS = { MINIMAL: 'minimal', TERSE: 'terse', FULL: 'full' };

// Step 1 — safety floor → force `full` (highest precedence, cannot be overridden).
const SAFETY = [
  /\b(drop|delete|truncate|destroy|wipe|revoke|deploy|migrat\w*)\b/i,
  /\brm\s+-rf\b/i,
  /\b(force[- ]?push|reset\s+--hard|git\s+clean)\b/i,
  /\bprod(uction)?\b/i,
  /\bDROP\s+TABLE\b/i,
  /\b(auth|authentication|token|secret|credential|password|permission|cors|encrypt\w*|decrypt\w*|vuln\w*|injection|xss|csrf)\b/i,
  /\b(step\s*\d|step[- ]by[- ]step)\b/i,
  /\b(after|before)\b.+\b(then|next)\b/i,
];

// Step 2 — minimal: simple factual / lookup.
const MINIMAL_LEAD = /^\s*(what(?:'s| is| are)|when|where|which|who|define|how many|how much)\b/i;
const CODING_VERB = /^\s*(add|fix|refactor|implement|write|create|update|build|make|change|remove|rename|move|extract|wire|set up|install|configure|debug|test)\b/i;

// Step 3 — full: explanatory / design intent.
const FULL = [
  /\b(why|explain|reason|rationale)\b/i,
  /\b(design|architect\w*|approach|strateg\w*)\b/i,
  /\b(trade[- ]?offs?|compare|comparison|pros and cons|versus|vs)\b/i,
  /\b(should i|recommend\w*|opinion|review)\b/i,
];

function hasCodeFence(text) { return /```/.test(text); }
function wordCount(text) { const m = text.trim().match(/\S+/g); return m ? m.length : 0; }

function classify(promptText) {
  const text = typeof promptText === 'string' ? promptText : '';
  if (wordCount(text) === 0) return { level: LEVELS.TERSE, reason: 'empty prompt' };
  for (const re of SAFETY) {
    if (re.test(text)) return { level: LEVELS.FULL, reason: 'safety: destructive/security/multi-step' };
  }
  for (const re of FULL) {
    if (re.test(text)) return { level: LEVELS.FULL, reason: 'explanatory/design' };
  }
  if (MINIMAL_LEAD.test(text) ||
      (text.length > 0 && wordCount(text) <= 8 && !hasCodeFence(text) && !CODING_VERB.test(text))) {
    return { level: LEVELS.MINIMAL, reason: 'simple lookup' };
  }
  return { level: LEVELS.TERSE, reason: 'default coding task' };
}

module.exports = { classify, LEVELS };
