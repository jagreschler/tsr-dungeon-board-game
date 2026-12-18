import { describe, expect, it } from "vitest";
import { pullRequestNumber } from "../../scripts/release-version.ts";

describe("pull request number", () => {
  it("reads a squash subject ending in (#62)", () => {
    const subject = "Fix doors (#62)";
    const number = pullRequestNumber(subject);
    expect(number).toBe(62);
  });

  it("reads a merge commit subject", () => {
    const subject = "Merge pull request #53 from jagreschler/DUN-gitflow-doc";
    const number = pullRequestNumber(subject);
    expect(number).toBe(53);
  });

  it("returns undefined when the subject has no pull request", () => {
    const subject = "Add the Gitflow reference to AGENTS.md.";
    const number = pullRequestNumber(subject);
    expect(number).toBeUndefined();
  });
});
