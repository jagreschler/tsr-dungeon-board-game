import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readAppVersion } from "../appVersion.ts";

const packagePath = join(process.cwd(), "package.json");
const packageText = readFileSync(packagePath, "utf8");
const packageJson = JSON.parse(packageText) as {
  version: string;
};
const version = packageJson.version;

describe("readAppVersion", () => {
  it("returns the version string from package.json", () => {
    expect(readAppVersion()).toBe(version);
  });

  it("returns the release version when the build set one", () => {
    const previous = process.env.RELEASE_VERSION;
    process.env.RELEASE_VERSION = "0.63.0";
    try {
      const releaseVersion = readAppVersion();
      expect(releaseVersion).toBe("0.63.0");
    } finally {
      if (previous === undefined) {
        delete process.env.RELEASE_VERSION;
      } else {
        process.env.RELEASE_VERSION = previous;
      }
    }
  });
});
