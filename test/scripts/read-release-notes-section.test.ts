import { describe, expect, it } from "vitest";
import { readReleaseNotesSection } from "../../scripts/read-release-notes-section.ts";

describe("release notes section", () => {
  it("extracts the section", () => {
    const body = "## What this does and why\n\nThe deck still shuffles the same way.";
    const section = readReleaseNotesSection(body);
    expect(section).toBe("The deck still shuffles the same way.");
  });

  it("stops at the next heading", () => {
    const body = "## What this does and why\n\nKept.\n\n## Next\n\nDropped.";
    const section = readReleaseNotesSection(body);
    expect(section).toBe("Kept.");
  });

  it("returns nothing when the section is missing", () => {
    const body = "## Summary\n\nNo release notes heading.";
    const section = readReleaseNotesSection(body);
    expect(section).toBeUndefined();
  });
});
