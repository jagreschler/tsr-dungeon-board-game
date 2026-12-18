import { describe, expect, it } from "vitest";
import { readAppVersion } from "../../appVersion.ts";
import { releaseVersion } from "../../scripts/release-version.ts";

describe("release version", () => {
  it("uses the pull request number as the minor", () => {
    const pullRequestNumber = 63;
    const version = releaseVersion("1.2.3", pullRequestNumber);
    const segments = version.split(".");
    const minor = segments[1];
    expect(minor).toBe(String(pullRequestNumber));
  });

  it("keeps the major from package.json", () => {
    const packageVersion = readAppVersion();
    const packageSegments = packageVersion.split(".");
    const packageMajor = packageSegments[0];
    const version = releaseVersion(packageVersion, 12);
    const segments = version.split(".");
    const major = segments[0];
    expect(major).toBe(packageMajor);
  });

  it("sets the patch to zero", () => {
    const version = releaseVersion("1.2.3", 12);
    const segments = version.split(".");
    const patch = segments[2];
    expect(patch).toBe("0");
  });
});
