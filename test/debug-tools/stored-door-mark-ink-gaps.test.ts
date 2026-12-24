import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { SpaceQuery } from "../../src/queries/space-query.ts";
import { storedDoorMarkInkGaps } from "../../src/debug-tools/stored-door-mark-ink-gaps.ts";

function spacesAreLinked(left: string, right: string): boolean {
  return dungeonBoard.connections.some((connection) => {
    const forward =
      connection.fromSpaceIdentifier === left &&
      connection.toSpaceIdentifier === right;
    const backward =
      connection.fromSpaceIdentifier === right &&
      connection.toSpaceIdentifier === left;

    return forward || backward;
  });
}

describe("stored door mark ink gaps", () => {
  it("sits between two real spaces that are linked to each other", () => {
    for (const key of storedDoorMarkInkGaps.keys()) {
      const parts = key.split(" ");
      const left = parts[0];
      const right = parts[1];

      expect(parts.length, key).toBe(2);
      if (left === undefined || right === undefined) {
        continue;
      }

      const spaceQuery = new SpaceQuery(dungeonBoard);
      const leftSpace = spaceQuery.call(left);
      const rightSpace = spaceQuery.call(right);
      expect(leftSpace === undefined, key).toBe(false);
      expect(rightSpace === undefined, key).toBe(false);
      expect(spacesAreLinked(left, right), key).toBe(true);
    }
  });
});
