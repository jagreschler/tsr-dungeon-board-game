#!/usr/bin/env bash
set -euo pipefail

tag="$1"
target="$2"
subject="${3:-}"
if [ -z "$subject" ]; then
  subject="$(git log -1 --pretty=%s)"
fi

version="${tag#v}"
number=""
if [[ "$version" =~ ^0\.[0-9]+\.0$ ]]; then
  number="${version#0.}"
  number="${number%.0}"
else
  parsed="$(node --experimental-strip-types scripts/release-version.ts "$subject")"
  number="${parsed#0.}"
  number="${number%.0}"
fi

publish_generated() {
  gh release create "$tag" --repo "$GITHUB_REPOSITORY" --target "$target" --generate-notes
}

if [[ "$number" =~ ^[0-9]+$ ]]; then
  body="$(gh pr view "$number" --repo "$GITHUB_REPOSITORY" --json body --jq .body || true)"
  section="$(printf '%s' "$body" | node --experimental-strip-types scripts/read-release-notes-section.ts)"
  if [ -z "$section" ]; then
    publish_generated
    exit 0
  fi
  url="https://github.com/${GITHUB_REPOSITORY}/pull/${number}"
  notes_file="$(mktemp)"
  printf '%s\n\n%s\n' "$section" "$url" > "$notes_file"
  gh release create "$tag" --repo "$GITHUB_REPOSITORY" --target "$target" --notes-file "$notes_file"
else
  publish_generated
  exit 0
fi
