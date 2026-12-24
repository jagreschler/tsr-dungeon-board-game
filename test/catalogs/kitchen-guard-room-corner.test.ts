import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { SpaceQuery } from "../../src/queries/space-query.ts";
import { SpacesAHeroCanMoveToQuery } from "../../src/queries/spaces-a-hero-can-move-to-query.ts";

function spacesAreLinked(
  fromSpaceIdentifier: string,
  toSpaceIdentifier: string,
  kind: string,
): boolean {
  return dungeonBoard.connections.some((connection) => {
    return (
      connection.fromSpaceIdentifier === fromSpaceIdentifier &&
      connection.toSpaceIdentifier === toSpaceIdentifier &&
      connection.kind === kind
    );
  });
}

describe("kitchen and guard room corner", () => {
  it("joins 522-949 to 480-996 and has neither extra square", () => {
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const extraWest = spaceQuery.call("corridor-489-949");
    const extraNorth = spaceQuery.call("corridor-480-960");
    const joinedWest = spaceQuery.call("corridor-522-949");
    const joinedSouth = spaceQuery.call("corridor-480-996");
    expect(extraWest).toBe(undefined);
    expect(extraNorth).toBe(undefined);
    expect(joinedWest === undefined).toBe(false);
    expect(joinedSouth === undefined).toBe(false);

    expect(
      spacesAreLinked("corridor-522-949", "corridor-480-996", "open"),
    ).toBe(true);
    expect(
      spacesAreLinked("corridor-480-996", "corridor-522-949", "open"),
    ).toBe(true);
    expect(
      spacesAreLinked("council-room", "corridor-522-949", "door"),
    ).toBe(true);
    expect(
      spacesAreLinked("corridor-522-949", "council-room", "door"),
    ).toBe(true);
    expect(
      spacesAreLinked("corridor-480-996", "corridor-478-1032", "open"),
    ).toBe(true);

    const spacesAHeroCanMoveToQuery = new SpacesAHeroCanMoveToQuery(
      dungeonBoard,
    );
    const steps = spacesAHeroCanMoveToQuery.call("corridor-522-949", []);

    expect(steps.get("corridor-480-996")).toBe(1);
    expect(steps.get("corridor-478-1032")).toBe(2);
    expect(steps.get("council-room")).toBe(1);
  });
});
