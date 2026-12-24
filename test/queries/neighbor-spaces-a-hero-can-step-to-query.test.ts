import { describe, expect, it } from "vitest";
import { buildBoard } from "../../src/factories/board-factory.ts";
import { createConnection } from "../../src/factories/connection-factory.ts";
import { createSpace } from "../../src/factories/space-factory.ts";
import { NeighborSpacesAHeroCanStepToQuery } from "../../src/queries/neighbor-spaces-a-hero-can-step-to-query.ts";

function hallYardAndNook() {
  return buildBoard(
    [
      createSpace("hall", "corridor"),
      createSpace("yard", "corridor"),
      createSpace("nook", "corridor"),
    ],
    [
      createConnection("hall", "yard", "door"),
      createConnection("hall", "nook", "secretDoor"),
    ],
  );
}

function neighborIdentifiers(
  found: { fromSpaceIdentifier: string; toSpaceIdentifier: string }[],
): string[] {
  const board = hallYardAndNook();
  const neighborSpacesQuery = new NeighborSpacesAHeroCanStepToQuery(board);
  const neighbors = neighborSpacesQuery.call("hall", found);
  const identifiers: string[] = [];
  for (const space of neighbors) {
    identifiers.push(space.identifier);
  }
  return identifiers;
}

describe("spaces a hero can step to", () => {
  it("includes an ordinary door", () => {
    const identifiers = neighborIdentifiers([]);
    expect(identifiers.includes("yard")).toBe(true);
  });

  it("leaves an unfound secret door shut", () => {
    const identifiers = neighborIdentifiers([]);
    expect(identifiers.includes("nook")).toBe(false);
  });

  it("opens a found secret door from either side of the record", () => {
    const forward = neighborIdentifiers([
      { fromSpaceIdentifier: "hall", toSpaceIdentifier: "nook" },
    ]);
    const reverse = neighborIdentifiers([
      { fromSpaceIdentifier: "nook", toSpaceIdentifier: "hall" },
    ]);
    expect(forward.includes("nook")).toBe(true);
    expect(reverse.includes("nook")).toBe(true);
  });
});
