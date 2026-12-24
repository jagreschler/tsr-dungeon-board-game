import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../../../src/catalogs/dungeon-board.ts";
import { dungeonLinkTuples } from "../../../../src/catalogs/map-data/board-links.ts";
import { grayGapOpenLinks } from "../../../../src/catalogs/map-data/open-links/gray-gap-open-links.ts";

function pairKey(left: string, right: string): string {
  return [left, right].sort().join(" ");
}

describe("gray-gap open links", () => {
  it("does not keep an open link across a gray-floor or corner-only skip", () => {
    const identifiers = new Set(
      dungeonBoard.spaces.map((space) => space.identifier),
    );
    const banned = new Set<string>();
    for (const link of grayGapOpenLinks) {
      banned.add(pairKey(link.fromSpaceIdentifier, link.toSpaceIdentifier));
    }

    expect(grayGapOpenLinks.length > 0).toBe(true);
    for (const link of grayGapOpenLinks) {
      expect(
        link.fromSpaceIdentifier === link.toSpaceIdentifier,
      ).toBe(false);
      expect(
        identifiers.has(link.fromSpaceIdentifier),
        link.fromSpaceIdentifier,
      ).toBe(true);
      expect(
        identifiers.has(link.toSpaceIdentifier),
        link.toSpaceIdentifier,
      ).toBe(true);
    }

    const stillOpen: string[] = [];
    for (const tuple of dungeonLinkTuples) {
      if (tuple[2] !== "open") {
        continue;
      }
      const key = pairKey(tuple[0], tuple[1]);
      if (banned.has(key)) {
        stillOpen.push(key);
      }
    }
    stillOpen.sort();

    expect(stillOpen).toEqual([]);
  });
});
