import { describe, expect, it } from "vitest";
import { buildBoard } from "../../src/board/build-board.ts";
import { createConnection } from "../../src/board/connection.ts";
import { createRoom, createSpace } from "../../src/board/space.ts";
import { listSpacesAHeroCanMoveTo } from "../../src/movement/list-spaces-a-hero-can-move-to.ts";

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

    const blocked = listSpacesAHeroCanMoveTo(board, "near");
    expect(blocked.has("gold-room")).toBe(true);
    expect(blocked.has("far")).toBe(false);

    const open = listSpacesAHeroCanMoveTo(
      board,
      "near",
      [],
      [],
      ["gold-room"],
    );
    expect(open.has("gold-room")).toBe(true);
    expect(open.has("far")).toBe(true);
  });
});
