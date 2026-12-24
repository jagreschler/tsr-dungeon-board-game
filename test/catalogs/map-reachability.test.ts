import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { NeighborSpacesAHeroCanStepToQuery } from "../../src/queries/neighbor-spaces-a-hero-can-step-to-query.ts";
import { ConnectedSpacesQuery } from "../../src/queries/connected-spaces-query.ts";

describe("map reachability", () => {
  it("can reach every space from the Main Staircase once secret doors are found", () => {
    const neighborSpacesQuery = new NeighborSpacesAHeroCanStepToQuery(dungeonBoard);
    const connectedSpacesQuery = new ConnectedSpacesQuery(
      (spaceIdentifier) => {
        const neighbors = neighborSpacesQuery.call(
          spaceIdentifier,
          secretDoorsThePartyHasFound(),
        );
        const identifiers: string[] = [];
        for (const space of neighbors) {
          identifiers.push(space.identifier);
        }
        return identifiers;
      },
    );
    const reachable = connectedSpacesQuery.call("main-staircase");

    const unreachable = dungeonBoard.spaces
      .map((space) => space.identifier)
      .filter((identifier) => reachable.has(identifier) === false)
      .sort();

    expect(unreachable).toEqual([]);
    expect(reachable.size).toBe(dungeonBoard.spaces.length);
  });
});

function secretDoorsThePartyHasFound() {
  return dungeonBoard.connections
    .filter((connection) => {
      return connection.kind === "secretDoor";
    })
    .map((connection) => {
      return {
        fromSpaceIdentifier: connection.fromSpaceIdentifier,
        toSpaceIdentifier: connection.toSpaceIdentifier,
      };
    });
}
