import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../../../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../../../../src/catalogs/dungeon-layout.ts";
import { SpacePlacementQuery } from "../../../../src/queries/space-placement-query.ts";

const levels = [1, 2, 3, 4, 5, 6] as const;

const colorByLevel = {
  1: "caramel",
  2: "green",
  3: "orange",
  4: "purple",
  5: "red",
  6: "blue",
} as const;

describe("board rooms", () => {
  it("names every room for its own level, color, and reading-order number", () => {
    const rooms = dungeonBoard.spaces.filter((space) => {
      return space.kind === "room";
    });
    const identifiers = rooms.map((room) => room.identifier);

    expect(new Set(identifiers).size).toBe(identifiers.length);

    for (const level of levels) {
      const onLevel = rooms.filter((room) => room.level === level);
      const placed = onLevel.flatMap((room) => {
        const spacePlacementQuery = new SpacePlacementQuery(dungeonLayout);
        const placement = spacePlacementQuery.call(room.identifier);
        expect(placement === undefined, room.identifier).toBe(false);
        if (placement === undefined) {
          return [];
        }

        return [{ room, x: placement.x, y: placement.y }];
      });

      placed.sort((left, right) => left.y - right.y || left.x - right.x);

      const levelCode = String(level).padStart(2, "0");
      placed.forEach((entry, index) => {
        const roomNumber = String(index + 1).padStart(2, "0");
        expect(entry.room.identifier).toBe(
          `room-level-${levelCode}-${colorByLevel[level]}-${roomNumber}`,
        );
      });
    }
  });
});
