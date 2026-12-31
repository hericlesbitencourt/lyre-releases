#!/usr/bin/env bash
# Runs a command without showing its output: these logs are public and the
# source is not. When it fails, only the lines that name the problem appear.
# Usage: quiet.sh <label> <command> [arguments...]
set -uo pipefail

label="$1"
shift
log="$(mktemp)"
started=$SECONDS
"$@" >"$log" 2>&1
status=$?
grep -E '^\[smoke\]|^test result:' "$log" | cut -c1-200
if [ "$status" -ne 0 ]; then
  echo "::error::$label failed with code $status"
  grep -E '^ *(error(\[E[0-9]+\])?:|Error:|npm (ERR!|error)|test .* FAILED|failed to )' "$log" | cut -c1-200 | tail -20
else
  echo "$label: ok ($((SECONDS - started)) s)"
fi
rm -f "$log"
exit "$status"
