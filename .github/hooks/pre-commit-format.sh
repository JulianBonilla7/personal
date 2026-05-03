#!/usr/bin/env bash
# Pre-commit Prettier formatter hook
# Fires on PreToolUse for the migrate-step agent.
# Only acts when the tool about to run contains a "git commit" command.
# Formats all modified tracked files in one pass, then re-stages them so the
# commit captures the formatted output.

set -euo pipefail

INPUT=$(cat)

# Extract the command string from the tool input JSON
COMMAND=$(printf '%s' "$INPUT" | python3 -c "
import json, sys
try:
    d = json.load(sys.stdin)
    print(d.get('toolInput', {}).get('command', ''))
except Exception:
    print('')
" 2>/dev/null || echo "")

# Only proceed when a git commit is imminent
if ! echo "$COMMAND" | grep -qE '(^|&&|\|)\s*git\s+commit'; then
    exit 0
fi

# Collect staged + unstaged modifications (tracked files only), filter to
# file types Prettier handles
FILES=$(
    { git diff --name-only 2>/dev/null; git diff --name-only --cached 2>/dev/null; } \
    | sort -u \
    | grep -E '\.(vue|js|ts|json|css|scss|md)$' \
    || true
)

if [ -n "$FILES" ]; then
    echo "$FILES" | xargs npx prettier --write --ignore-unknown 2>/dev/null || true
    # Re-stage so the formatted versions are included in the commit
    echo "$FILES" | xargs git add 2>/dev/null || true
fi

exit 0
