import { describe, expect, it } from "vitest";
import { SpaceDescriptionQuery } from "../../src/queries/space-description-query.ts";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { SpaceQuery } from "../../src/queries/space-query.ts";
import { dungeonLayout } from "../../src/board/dungeon-layout.ts";
import { GenerateMoveHighlights } from "../../src/rendering/generate-move-highlights.ts";

describe("GenerateMoveHighlights", () => {
  it("draws a green glow on each reachable space", () => {
    const reachable = new Set(["main-staircase", "corridor-1098-942"]);
    const group = new GenerateMoveHighlights(
      dungeonBoard,
      dungeonLayout,
      reachable,
    ).element();
    const highlights = group.querySelectorAll("[data-move-highlight]");

    expect(highlights.length).toBe(2);
    expect(
      group.querySelector("[data-move-highlight='main-staircase']") === null,
    ).toBe(false);
    expect(
      group.querySelector("[data-move-highlight='corridor-1098-942']") ===
        null,
    ).toBe(false);

    for (const highlight of highlights) {
      const painted = highlight.querySelector("[fill]");
      expect(painted === null).toBe(false);
      expect(painted?.getAttribute("fill") ?? "").toContain("80, 220, 120");
    }
  });

  it("gives each glow the same tooltip as the space under it", () => {
    const reachable = new Set(["room-level-03-orange-14", "storeroom"]);
    const group = new GenerateMoveHighlights(
      dungeonBoard,
      dungeonLayout,
      reachable,
    ).element();

    for (const spaceIdentifier of reachable) {
      const spaceQuery = new SpaceQuery(dungeonBoard);
      const space = spaceQuery.call(spaceIdentifier);
      const highlight = group.querySelector(
        `[data-move-highlight='${spaceIdentifier}']`,
      );
      const title = highlight?.querySelector("title");

      expect(space === undefined).toBe(false);
      expect(title === null || title === undefined).toBe(false);
      if (space !== undefined) {
        const spaceDescriptionQuery = new SpaceDescriptionQuery();
        const description = spaceDescriptionQuery.call(space);
        expect(title?.textContent).toBe(description);
      }
    }
  });
});
