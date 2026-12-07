# Release tags

A merge to main gets a version tag and a GitHub Release. The version is the major from `package.json`, the pull request number, and patch 0. The workflow does not commit a new version back to main. The tag is the version. The Pages build on that same push shows the same version in the corner badge. Local dev, and a commit that is not a merged pull request, keep the `package.json` version.

Before a pull request is pushed, `package.json` is set to `0.<pull request number>.0`, the same version the tag will use. CI reads that number from the pull request event and fails when the package version is different.

## Files

- `.github/workflows/tag-version.yml` runs on a push to main, tags that commit, and opens the release.
- `.github/workflows/pages.yml` runs the same script and passes the version into the Vite build.
- `scripts/release-version.ts` reads the pull request number and builds the version.
- `appVersion.ts` uses that release version when the build set it, and otherwise reads `package.json`.
- `scripts/release-version.test.ts` checks the minor, the major, and the patch.
- `scripts/pull-request-number.test.ts` checks a squash subject, a merge subject, and a subject with no number.
- `.github/workflows/ci.yml` runs `scripts/version-matches-pull-request.ts` on every pull request.
- `test/scripts/version-matches-pull-request.test.ts` checks the event number, the expected version, and a mismatch.
