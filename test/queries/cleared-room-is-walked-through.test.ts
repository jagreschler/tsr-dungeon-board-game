import { describe, expect, it } from "vitest";
import { buildBoard } from "../../src/factories/board-factory.ts";
import { createConnection } from "../../src/factories/connection-factory.ts";
import { createRoom, createSpace } from "../../src/factories/space-factory.ts";
import { SpacesAHeroCanMoveToQuery } from "../../src/queries/spaces-a-hero-can-move-to-query.ts";

describe("a cleared room", () => {
  it("is walked through like a corridor", () => {
    const board = buildBoard(
      [
        createSpace("near", "corridor"),
        createRoom("gold-room", 1),
        createSpace("far", "corridor"),
      ],
      [
        createConnection("near", "gold-room", "door"),
        createConnection("gold-room", "far", "door"),
      ],
    );

    const spacesAHeroCanMoveToQuery = new SpacesAHeroCanMoveToQuery(board);
    const blockedStepCounts = spacesAHeroCanMoveToQuery.call("near");
    const blocked = new Set(blockedStepCounts.keys());
    expect(blocked.has("gold-room")).toBe(true);
    expect(blocked.has("far")).toBe(false);

    const openStepCounts = spacesAHeroCanMoveToQuery.call(
      "near",
      [],
      [],
      ["gold-room"],
    );
    const open = new Set(openStepCounts.keys());
    expect(open.has("gold-room")).toBe(true);
    expect(open.has("far")).toBe(true);
  });
});
