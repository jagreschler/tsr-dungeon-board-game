import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { buildBoard } from "../../src/factories/board-factory.ts";
import { createSpace } from "../../src/factories/space-factory.ts";
import { StartSpaceIdentifierQuery } from "../../src/queries/start-space-identifier-query.ts";

describe("StartSpaceIdentifierQuery", () => {
  it("returns the start space identifier on the dungeon board", () => {
    const startSpaceIdentifierQuery = new StartSpaceIdentifierQuery(dungeonBoard);
    const identifier = startSpaceIdentifierQuery.call();

    expect(identifier).toBe("main-staircase");
  });

  it("returns undefined when the board has no start space", () => {
    const hall = createSpace("hall", "corridor");
    const board = buildBoard([hall], []);
    const startSpaceIdentifierQuery = new StartSpaceIdentifierQuery(board);
    const identifier = startSpaceIdentifierQuery.call();

    expect(identifier).toBe(undefined);
  });
});
