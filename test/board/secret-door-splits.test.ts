import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { SpaceQuery } from "../../src/queries/space-query.ts";
import { ConnectedSpacesQuery } from "../../src/queries/connected-spaces-query.ts";
import { NeighborSpacesAHeroCanStepToQuery } from "../../src/queries/neighbor-spaces-a-hero-can-step-to-query.ts";
import { storedDoorMarkInkGaps } from "../../src/debug-tools/stored-door-mark-ink-gaps.ts";

function connectionKind(from: string, to: string) {
  const connection = dungeonBoard.connections.find((candidate) => {
    return (
      candidate.fromSpaceIdentifier === from &&
      candidate.toSpaceIdentifier === to
    );
  });

  return connection?.kind;
}

function expectKind(identifier: string, kind: string, level?: number) {
  const spaceQuery = new SpaceQuery(dungeonBoard);
  const space = spaceQuery.call(identifier);

  expect(space === undefined, `${identifier} is missing`).toBe(false);
  expect(space?.kind).toBe(kind);
  if (space === undefined) {
    return;
  }

  if (space.kind === "room") {
    expect(space.level).toBe(level);
    return;
  }

  expect("level" in space).toBe(false);
}

function reachableWhenSecretsAreFound(): Set<string> {
  const found = dungeonBoard.connections.filter((connection) => {
    return connection.kind === "secretDoor";
  });

  const neighborSpacesQuery = new NeighborSpacesAHeroCanStepToQuery(dungeonBoard);
  const connectedSpacesQuery = new ConnectedSpacesQuery((spaceIdentifier) => {
    const neighbors = neighborSpacesQuery.call(spaceIdentifier, found);
    const identifiers: string[] = [];
    for (const space of neighbors) {
      identifiers.push(space.identifier);
    }
    return identifiers;
  });
  return connectedSpacesQuery.call("main-staircase");
}

describe("torture chamber secret-door split", () => {
  const chamber = "torture-chamber";
  const alcove = "corridor-1167-1389";

  it("keeps the named chamber and adds the east alcove as a corridor", () => {
    expectKind(chamber, "chamber");
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const chamberSpace = spaceQuery.call(chamber);
    expect(chamberSpace === undefined).toBe(false);
    if (chamberSpace === undefined) {
      return;
    }
    expect(chamberSpace.printedName).toBe("Torture Chamber");
    expectKind(alcove, "corridor");
  });

  it("joins the two halves with a secret door and leaves the hall links on the chamber", () => {
    expect(connectionKind(chamber, alcove)).toBe("secretDoor");
    expect(connectionKind(alcove, chamber)).toBe("secretDoor");

    for (const hall of [
      "corridor-1078-1246",
      "corridor-949-1298",
      "corridor-1155-1317",
    ]) {
      expect(connectionKind(chamber, hall)).toBe("open");
      expect(connectionKind(alcove, hall)).toBe(undefined);
    }
  });

  it("hides the alcove until the secret door is found, then both are reachable from Start", () => {
    const neighborSpacesQuery = new NeighborSpacesAHeroCanStepToQuery(dungeonBoard);
    const before = neighborSpacesQuery.call(chamber, []);

    expect(
      before.some((space) => space.identifier === alcove),
    ).toBe(false);

    const reachable = reachableWhenSecretsAreFound();

    expect(reachable.has(chamber)).toBe(true);
    expect(reachable.has(alcove)).toBe(true);
  });
});

describe("room-2-05 secret-door split", () => {
  const hall = "corridor-336-520";
  const north = "corridor-351-449";

  it("puts the vestibule opening on the north half and the other links on the south hall", () => {
    expect(connectionKind(hall, north)).toBe("secretDoor");
    expect(connectionKind(north, hall)).toBe("secretDoor");
    expect(connectionKind(north, "corridor-401-453")).toBe("open");
    expect(connectionKind(hall, "corridor-401-453")).toBe(undefined);
    expect(connectionKind(hall, "corridor-337-584")).toBe("open");
    expect(connectionKind(hall, "room-level-03-orange-08")).toBe("door");
    expect(connectionKind(hall, "room-level-03-orange-09")).toBe(undefined);
    expect(connectionKind(north, "room-level-03-orange-09")).toBe(undefined);
    expect(connectionKind(north, "room-level-03-orange-08")).toBe(undefined);
    expect(connectionKind(north, "corridor-337-584")).toBe(undefined);
  });
});

describe("room-level-03-orange-11 secret-door split", () => {
  const upper = "room-level-03-orange-11";
  const lower = "room-level-03-orange-13";

  it("splits the stacked orange rooms and keeps both on level 3", () => {
    expectKind(upper, "room", 3);
    expectKind(lower, "room", 3);
  });

  it("puts the east hall door on the upper room and keeps the solid wall to room-level-03-orange-16 unmarked", () => {
    expect(connectionKind(upper, lower)).toBe("secretDoor");
    expect(connectionKind(lower, upper)).toBe("secretDoor");
    expect(connectionKind(upper, "corridor-464-1279")).toBe("door");
    expect(connectionKind(lower, "corridor-464-1279")).toBe(undefined);
    expect(connectionKind(upper, "room-level-03-orange-16")).toBe(undefined);
    expect(connectionKind(lower, "room-level-03-orange-16")).toBe(undefined);
    expect(storedDoorMarkInkGaps.has("room-level-03-orange-11 room-level-03-orange-16")).toBe(false);
    expect(storedDoorMarkInkGaps.has("room-level-03-orange-13 room-level-03-orange-16")).toBe(false);
  });

  it("reaches both orange rooms from Start once the secret door is found", () => {
    const reachable = reachableWhenSecretsAreFound();

    expect(reachable.has(upper)).toBe(true);
    expect(reachable.has(lower)).toBe(true);
  });
});

describe("west stairs secret-door split", () => {
  const stairs = "corridor-855-765";
  const north = "corridor-897-706";

  it("keeps the stair oval as a corridor and adds the north flagstone", () => {
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const westStairs = spaceQuery.call("stairs-west");
    expect(westStairs).toBeUndefined();
    expectKind(stairs, "corridor");
    expectKind(north, "corridor");
  });

  it("puts the northeast hall on the flagstone and the other links on the stairs", () => {
    expect(connectionKind(stairs, north)).toBe("secretDoor");
    expect(connectionKind(north, stairs)).toBe("secretDoor");
    expect(connectionKind(north, "corridor-934-689")).toBe("open");
    expect(connectionKind(stairs, "corridor-934-689")).toBe(undefined);
    expect(connectionKind(stairs, "room-level-02-green-02")).toBe("door");
    expect(connectionKind(stairs, "corridor-792-768")).toBe("open");
    expect(connectionKind(stairs, "corridor-909-774")).toBe("open");
    expect(connectionKind(north, "room-level-02-green-02")).toBe(undefined);
    expect(storedDoorMarkInkGaps.has("corridor-855-765 room-level-02-green-02")).toBe(true);
  });

  it("blocks the north flagstone from the stairs until the secret door is found", () => {
    const neighborSpacesQuery = new NeighborSpacesAHeroCanStepToQuery(dungeonBoard);
    const before = neighborSpacesQuery.call(stairs, []);
    const after = neighborSpacesQuery.call(stairs, [
      { fromSpaceIdentifier: stairs, toSpaceIdentifier: north },
    ]);

    expect(before.some((space) => space.identifier === north)).toBe(false);
    expect(after.some((space) => space.identifier === north)).toBe(true);
  });
});
