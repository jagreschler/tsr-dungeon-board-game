# Release tags

A merge to main gets a version tag and a GitHub Release. The version is the major from `package.json`, the pull request number, and patch 0. The workflow does not commit a new version back to main. The tag is the version. The Pages build on that same push shows the same version in the corner badge. Local dev, and a commit that is not a merged pull request, keep the `package.json` version.

Before a pull request is pushed, `package.json` is set to `0.<pull request number>.0`, the same version the tag will use. CI reads that number from the pull request event and fails when the package version is different.

The release notes are that pull request's "What this does and why" section, plus a link to the pull request. The pull request number comes from a `v0.<number>.0` tag, or from the merge commit when the tag is not in that shape. If that section is missing, the release keeps GitHub's generated notes.

## Files

- `.github/workflows/tag-version.yml` runs on a push to main, tags that commit, and opens the release.
- `.github/workflows/release-on-tag.yml` opens the release when a tag is pushed from outside Actions.
- `scripts/publish-release.sh` finds the pull request and writes the release notes.
- `scripts/read-release-notes-section.ts` copies the "What this does and why" section and stops at the next heading.
- `.github/workflows/pages.yml` runs `scripts/release-version.ts` and passes the version into the Vite build.
- `scripts/release-version.ts` reads the pull request number and builds the version.
- `appVersion.ts` uses that release version when the build set it, and otherwise reads `package.json`.
- `test/scripts/release-version.test.ts` checks the minor, the major, and the patch.
- `test/scripts/pull-request-number.test.ts` checks a squash subject, a merge subject, and a subject with no number.
- `.github/workflows/ci.yml` runs `scripts/version-matches-pull-request.ts` on every pull request.
- `test/scripts/version-matches-pull-request.test.ts` checks the event number, the expected version, and a mismatch.
- `test/scripts/read-release-notes-section.test.ts` checks that the section is copied, that it stops at the next heading, and that a missing section returns nothing.
