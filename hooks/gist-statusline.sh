#!/usr/bin/env bash
# gist statusline badge. Opt out with GIST_STATUSLINE=0.
[ "${GIST_STATUSLINE:-1}" = "0" ] && exit 0
CFG="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
LEVEL="$(cat "$CFG/.gist-level" 2>/dev/null)"
case "$LEVEL" in
  minimal|terse|full) ;;
  *) exit 0 ;;
esac
BADGE="[GIST:${LEVEL}]"
SAV="$(cat "$CFG/.gist-savings" 2>/dev/null)"
case "$SAV" in
  ''|*[!0-9]*) SAV="" ;;
esac
if [ -n "$SAV" ]; then
  if [ "$SAV" -ge 1000 ]; then
    BADGE="$BADGE ⛏ $(awk "BEGIN{printf \"%.1fk\", $SAV/1000}")"
  else
    BADGE="$BADGE ⛏ $SAV"
  fi
fi
printf '%s' "$BADGE"
