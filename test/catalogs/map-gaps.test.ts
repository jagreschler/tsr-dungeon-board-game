import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { SpaceQuery } from "../../src/queries/space-query.ts";
import { NeighborSpacesAHeroCanStepToQuery } from "../../src/queries/neighbor-spaces-a-hero-can-step-to-query.ts";
import { SpacesAHeroCanMoveToQuery } from "../../src/queries/spaces-a-hero-can-move-to-query.ts";

const NORTH = "corridor-1116-162";
const UPPER = "corridor-1116-212";
const LOWER = "corridor-1124-272";
const SOUTH = "corridor-1124-318";

const FOUND_SECRET_DOOR = {
  fromSpaceIdentifier: UPPER,
  toSpaceIdentifier: LOWER,
};

function connectionKind(from: string, to: string) {
  const connection = dungeonBoard.connections.find((candidate) => {
    return (
      candidate.fromSpaceIdentifier === from &&
      candidate.toSpaceIdentifier === to
    );
  });

  return connection?.kind;
}

describe("corridor-1116-162 south gap", () => {
  it("adds two corridor squares between the dead end and corridor-1124-318", () => {
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const upper = spaceQuery.call(UPPER);
    const lower = spaceQuery.call(LOWER);

    expect(upper === undefined).toBe(false);
    expect(upper?.kind).toBe("corridor");
    if (upper !== undefined) {
      expect("level" in upper).toBe(false);
    }
    expect(lower === undefined).toBe(false);
    expect(lower?.kind).toBe("corridor");
    if (lower !== undefined) {
      expect("level" in lower).toBe(false);
    }
  });

  it("opens corridor-1116-162 south into the upper new square", () => {
    expect(connectionKind(NORTH, UPPER)).toBe("open");
  });

  it("opens the lower new square into corridor-1124-318", () => {
    expect(connectionKind(LOWER, SOUTH)).toBe("open");
  });

  it("joins the two new squares with a secret door", () => {
    expect(connectionKind(UPPER, LOWER)).toBe("secretDoor");
  });

  it("blocks a hero at corridor-1116-162 from passing the hidden door until it is found", () => {
    const neighborSpacesQuery = new NeighborSpacesAHeroCanStepToQuery(dungeonBoard);
    const neighborsBeforeFinding = neighborSpacesQuery.call(UPPER, []);
    const neighborsAfterFinding = neighborSpacesQuery.call(UPPER, [
      FOUND_SECRET_DOOR,
    ]);
    const spacesAHeroCanMoveToQuery = new SpacesAHeroCanMoveToQuery(
      dungeonBoard,
    );
    const beforeStepCounts = spacesAHeroCanMoveToQuery.call(NORTH, []);
    const beforeFinding = new Set(beforeStepCounts.keys());
    const afterStepCounts = spacesAHeroCanMoveToQuery.call(NORTH, [
      FOUND_SECRET_DOOR,
    ]);
    const afterFinding = new Set(afterStepCounts.keys());

    expect(beforeFinding.has(UPPER)).toBe(true);
    expect(beforeFinding.has(LOWER)).toBe(false);
    expect(beforeFinding.has(SOUTH)).toBe(false);
    expect(
      neighborsBeforeFinding.some((space) => {
        return space.identifier === LOWER;
      }),
    ).toBe(false);
    expect(
      neighborsAfterFinding.some((space) => {
        return space.identifier === LOWER;
      }),
    ).toBe(true);
    expect(afterFinding.has(LOWER)).toBe(true);
    expect(afterFinding.has(SOUTH)).toBe(true);
  });
});
