'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');

const VALID = new Set(['minimal', 'terse', 'full']);

function configDir() {
  return process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');
}

const paths = {
  get level() { return path.join(configDir(), '.gist-level'); },
  get history() { return path.join(configDir(), '.gist-history'); },
  get savings() { return path.join(configDir(), '.gist-savings'); },
};

function isSymlinkUnsafe(filePath) {
  try { if (fs.lstatSync(filePath).isSymbolicLink()) return true; } catch { /* missing ok */ }
  try { if (fs.lstatSync(path.dirname(filePath)).isSymbolicLink()) return true; } catch { /* missing ok */ }
  return false;
}

function safeWriteFlag(filePath, content) {
  try {
    if (isSymlinkUnsafe(filePath)) return false;
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    const tmp = `${filePath}.${process.pid}.tmp`;
    const flags = fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_TRUNC | (fs.constants.O_NOFOLLOW || 0);
    const fd = fs.openSync(tmp, flags, 0o600);
    try { fs.writeSync(fd, content); } finally { fs.closeSync(fd); }
    fs.renameSync(tmp, filePath);
    return true;
  } catch { return false; }
}

function readFlag(filePath) {
  try {
    if (isSymlinkUnsafe(filePath)) return null;
    return fs.readFileSync(filePath, 'utf8');
  } catch { return null; }
}

function appendLine(filePath, line) {
  try {
    if (isSymlinkUnsafe(filePath)) return false;
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    const flags = fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_APPEND | (fs.constants.O_NOFOLLOW || 0);
    const fd = fs.openSync(filePath, flags, 0o600);
    try { fs.writeSync(fd, line + '\n'); } finally { fs.closeSync(fd); }
    return true;
  } catch { return false; }
}

function setLevel(level) { return safeWriteFlag(paths.level, VALID.has(level) ? level : 'full'); }
function getLevel() { const v = readFlag(paths.level); return v && VALID.has(v.trim()) ? v.trim() : null; }
function recordTurn(level) { return appendLine(paths.history, VALID.has(level) ? level : 'full'); }
function getHistory() {
  const raw = readFlag(paths.history);
  if (!raw) return [];
  return raw.split('\n').map(s => s.trim()).filter(s => VALID.has(s));
}
function setSavings(tokens) { return safeWriteFlag(paths.savings, String(Math.max(0, Math.round(tokens)))); }
function getSavings() { const v = readFlag(paths.savings); const n = v ? parseInt(v.trim(), 10) : NaN; return Number.isFinite(n) ? n : null; }

module.exports = { configDir, paths, safeWriteFlag, readFlag, appendLine, setLevel, getLevel, recordTurn, getHistory, setSavings, getSavings, VALID };
