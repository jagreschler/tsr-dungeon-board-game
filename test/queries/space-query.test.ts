import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { SpaceQuery } from "../../src/queries/space-query.ts";

describe("SpaceQuery", () => {
  it("returns the space with that identifier", () => {
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const space = spaceQuery.call("main-staircase");

    expect(space === undefined).toBe(false);
    if (space === undefined) {
      return;
    }
    expect(space.identifier).toBe("main-staircase");
  });

  it("returns undefined when the board has no such space", () => {
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const space = spaceQuery.call("missing-space");

    expect(space).toBe(undefined);
  });
});
