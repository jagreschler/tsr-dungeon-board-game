import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { SpaceQuery } from "../../src/queries/space-query.ts";
import { heroPiece } from "../../src/models/hero-piece.ts";

describe("hero piece", () => {
  it("starts the Hero on the Main Staircase", () => {
    expect(heroPiece.kind).toBe("hero");
    expect(heroPiece.spaceIdentifier).toBe("main-staircase");

    const spaceQuery = new SpaceQuery(dungeonBoard);
    const space = spaceQuery.call(heroPiece.spaceIdentifier);
    expect(space === undefined).toBe(false);
    expect(space?.isStart).toBe(true);
    expect(space?.printedName).toBe("Main Staircase");
  });
});
