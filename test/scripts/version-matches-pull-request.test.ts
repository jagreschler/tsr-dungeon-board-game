import { describe, expect, it } from "vitest";
import {
  findVersionMismatch,
  formatPackageVersion,
  readPullRequestNumber,
} from "../../scripts/version-matches-pull-request.ts";

describe("package version matches the pull request", () => {
  it("reads the pull request number from the event", () => {
    const eventText = JSON.stringify({
      pull_request: { number: 103 },
    });
    const number = readPullRequestNumber(eventText);
    expect(number).toBe(103);
  });

  it("expects version 0.<number>.0", () => {
    const version = formatPackageVersion(103);
    expect(version).toBe("0.103.0");
  });

  it("accepts the package version that matches the pull request", () => {
    const mismatch = findVersionMismatch("0.103.0", 103);
    expect(mismatch).toBeUndefined();
  });

  it("names the mismatch when the package version differs", () => {
    const mismatch = findVersionMismatch("0.2.0", 103);
    expect(mismatch).toBe(
      "package.json version is 0.2.0, expected 0.103.0",
    );
  });
});
