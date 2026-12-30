#!/usr/bin/env bash
# Prints the CHANGELOG.md section of a version, without its heading.
# Fails if the section is missing or empty.
#
# Usage: changelog-section.sh vX.Y.Z [changelog-file]
set -euo pipefail

version="${1:?usage: changelog-section.sh vX.Y.Z [changelog-file]}"
changelog="${2:-$(dirname "$0")/../../CHANGELOG.md}"

# The section ends at the next "## " heading. A "## " line inside a code block is not a heading
section="$(awk -v version="$version" '
  /^```/ { in_code = !in_code }
  !in_code && /^## / {
    if (found) exit
    if ($2 == version) { found = 1; next }
  }
  found && (started || NF) { started = 1; print }
' "$changelog")"

if [[ -z "$section" ]]; then
  echo "error: $changelog has no content under '## $version'" >&2
  exit 1
fi

printf '%s\n' "$section"
