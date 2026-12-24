import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../../src/catalogs/dungeon-layout.ts";
import { SpacePlacementQuery } from "../../src/queries/space-placement-query.ts";
import { SpaceQuery } from "../../src/queries/space-query.ts";
import { boxFromPlacement } from "../../src/models/placement-box.ts";
import { storedDoorMarkInkGaps } from "../../src/debug-tools/stored-door-mark-ink-gaps.ts";
import { ConnectedSpacesQuery } from "../../src/queries/connected-spaces-query.ts";
import { NeighborSpacesAHeroCanStepToQuery } from "../../src/queries/neighbor-spaces-a-hero-can-step-to-query.ts";
import type { OutlinePoint } from "../../src/models/traced-space.ts";

const MERGED_SOUTH_SQUARE = "corridor-1004-1495";
const MOVED_YELLOW_SQUARE = "corridor-1567-765";
const CARAMEL_WEST_SQUARE = "corridor-1365-1028";

function connectionKind(left: string, right: string) {
  const connection = dungeonBoard.connections.find((candidate) => {
    return (
      candidate.fromSpaceIdentifier === left &&
      candidate.toSpaceIdentifier === right
    );
  });

  return connection?.kind;
}

function markKey(left: string, right: string): string {
  return [left, right].sort().join(" ");
}

function pointInPolygon(x: number, y: number, polygon: OutlinePoint[]): boolean {
  let inside = false;

  for (
    let index = 0, previous = polygon.length - 1;
    index < polygon.length;
    previous = index, index += 1
  ) {
    const current = polygon[index];
    const prior = polygon[previous];
    if (current === undefined || prior === undefined) {
      continue;
    }

    const crosses = (current.y > y) !== (prior.y > y);
    const xAtY =
      ((prior.x - current.x) * (y - current.y)) / (prior.y - current.y) +
      current.x;
    if (crosses && x < xAtY) {
      inside = inside === false;
    }
  }

  return inside;
}

describe("DUN-40 map fixes", () => {
  it("doors corridor-313-1411 into room-level-03-orange-13", () => {
    expect(
      connectionKind("corridor-313-1411", "room-level-03-orange-13"),
    ).toBe("door");
    expect(
      storedDoorMarkInkGaps.has(
        markKey("corridor-313-1411", "room-level-03-orange-13"),
      ),
    ).toBe(true);
  });

  it("keeps one corridor for the square that was split into 989-1495 and 1019-1495", () => {
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const splitWest = spaceQuery.call("corridor-989-1495");
    const splitEast = spaceQuery.call("corridor-1019-1495");
    expect(splitWest).toBeUndefined();
    expect(splitEast).toBeUndefined();
    expect(connectionKind("corridor-989-1495", "corridor-1019-1495")).toBe(
      undefined,
    );

    const square = spaceQuery.call(MERGED_SOUTH_SQUARE);
    const spacePlacementQuery = new SpacePlacementQuery(dungeonLayout);
    const placement = spacePlacementQuery.call(MERGED_SOUTH_SQUARE);
    expect(square?.kind).toBe("corridor");
    expect(placement === undefined).toBe(false);
    if (placement === undefined) {
      return;
    }

    const box = boxFromPlacement(placement);
    expect(box.x).toBeLessThanOrEqual(974);
    expect(box.x + box.width).toBeGreaterThanOrEqual(1034);
    expect(box.y).toBeLessThanOrEqual(1479);
    expect(box.y + box.height).toBeGreaterThanOrEqual(1511);
    expect(connectionKind(MERGED_SOUTH_SQUARE, "corridor-949-1495")).toBe(
      "open",
    );
    expect(connectionKind(MERGED_SOUTH_SQUARE, "corridor-1047-1494")).toBe(
      "open",
    );
  });

  it("does not link room-level-06-blue-01 to room-level-06-blue-02", () => {
    expect(
      connectionKind("room-level-06-blue-01", "room-level-06-blue-02"),
    ).toBeUndefined();
    expect(
      connectionKind("room-level-06-blue-02", "room-level-06-blue-01"),
    ).toBeUndefined();
    expect(
      storedDoorMarkInkGaps.has(
        markKey("room-level-06-blue-01", "room-level-06-blue-02"),
      ),
    ).toBe(false);
  });

  it("sets the yellow square by room-level-06-blue-04 on the printed flagstone", () => {
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const oldYellowSquare = spaceQuery.call("corridor-1567-755");
    expect(oldYellowSquare).toBeUndefined();

    const square = spaceQuery.call(MOVED_YELLOW_SQUARE);
    const spacePlacementQuery = new SpacePlacementQuery(dungeonLayout);
    const placement = spacePlacementQuery.call(MOVED_YELLOW_SQUARE);
    expect(square?.kind).toBe("corridor");
    expect(placement === undefined).toBe(false);
    if (placement === undefined) {
      return;
    }

    const box = boxFromPlacement(placement);
    expect(box.y).toBeGreaterThanOrEqual(745);
    expect(box.y).toBeLessThanOrEqual(750);
    expect(connectionKind(MOVED_YELLOW_SQUARE, "room-level-06-blue-04")).toBe(
      "secretDoor",
    );
    expect(connectionKind(MOVED_YELLOW_SQUARE, "room-level-06-blue-07")).toBe(
      "secretDoor",
    );
    expect(
      storedDoorMarkInkGaps.has(
        markKey(MOVED_YELLOW_SQUARE, "room-level-06-blue-04"),
      ),
    ).toBe(true);
    expect(
      storedDoorMarkInkGaps.has(
        markKey(MOVED_YELLOW_SQUARE, "room-level-06-blue-07"),
      ),
    ).toBe(true);
  });

  it("joins the wizard rooms through the corridor between them", () => {
    expect(
      connectionKind("wizards-treasure-room", "wizards-laboratory"),
    ).toBeUndefined();
    expect(
      connectionKind("wizards-laboratory", "wizards-treasure-room"),
    ).toBeUndefined();
    expect(
      storedDoorMarkInkGaps.has(
        markKey("wizards-laboratory", "wizards-treasure-room"),
      ),
    ).toBe(false);
    expect(
      connectionKind("wizards-treasure-room", "corridor-1671-350"),
    ).toBe("door");
    expect(connectionKind("wizards-laboratory", "corridor-1671-350")).toBe(
      "open",
    );
    expect(
      storedDoorMarkInkGaps.has(
        markKey("wizards-laboratory", "corridor-1671-350"),
      ),
    ).toBe(false);
  });

  it("keeps the Main Staircase as the one safe start on the central circle", () => {
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const staircase = spaceQuery.call("main-staircase");

    const mainGallery = spaceQuery.call("main-gallery");
    expect(mainGallery).toBeUndefined();
    expect(staircase?.kind).toBe("mainStaircase");
    expect(staircase?.isStart).toBe(true);
    expect(staircase?.isSafe).toBe(true);
    expect(connectionKind("main-staircase", "main-gallery")).toBeUndefined();
    expect(connectionKind("main-staircase", "corridor-1098-942")).toBe("open");
    expect(connectionKind("main-staircase", "corridor-1045-800")).toBe("open");
    expect(connectionKind("main-staircase", "corridor-1304-898")).toBe("open");
    expect(connectionKind("main-staircase", "corridor-1197-970")).toBe("open");

    const neighborSpacesQuery = new NeighborSpacesAHeroCanStepToQuery(dungeonBoard);
    const foundSecretDoors: {
      fromSpaceIdentifier: string;
      toSpaceIdentifier: string;
    }[] = [];
    for (const connection of dungeonBoard.connections) {
      if (connection.kind === "secretDoor") {
        foundSecretDoors.push(connection);
      }
    }
    const connectedSpacesQuery = new ConnectedSpacesQuery(
      (spaceIdentifier) => {
        const neighbors = neighborSpacesQuery.call(
          spaceIdentifier,
          foundSecretDoors,
        );
        const identifiers: string[] = [];
        for (const space of neighbors) {
          identifiers.push(space.identifier);
        }
        return identifiers;
      },
    );
    const reachable = connectedSpacesQuery.call("main-staircase");

    expect(reachable.size).toBe(dungeonBoard.spaces.length);
  });

  it("splits the yellow square out of room-level-01-caramel-07", () => {
    const spacePlacementQuery = new SpacePlacementQuery(dungeonLayout);
    const room = spacePlacementQuery.call("room-level-01-caramel-07");
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const square = spaceQuery.call(CARAMEL_WEST_SQUARE);
    const placement = spacePlacementQuery.call(CARAMEL_WEST_SQUARE);

    expect(room === undefined).toBe(false);
    expect(square?.kind).toBe("corridor");
    expect(placement === undefined).toBe(false);
    if (room === undefined || placement === undefined) {
      return;
    }

    const box = boxFromPlacement(placement);
    const centerX = box.x + box.width / 2;
    const centerY = box.y + box.height / 2;
    expect(pointInPolygon(centerX, centerY, room.outline)).toBe(false);
    expect(connectionKind(CARAMEL_WEST_SQUARE, "room-level-01-caramel-07")).toBe(
      "door",
    );
    expect(
      storedDoorMarkInkGaps.has(
        markKey(CARAMEL_WEST_SQUARE, "room-level-01-caramel-07"),
      ),
    ).toBe(true);
    expect(connectionKind(CARAMEL_WEST_SQUARE, "corridor-1385-982")).toBe(
      "open",
    );
    expect(connectionKind(CARAMEL_WEST_SQUARE, "corridor-1363-1074")).toBe(
      "open",
    );
    expect(
      connectionKind("room-level-01-caramel-07", "corridor-1385-982"),
    ).toBeUndefined();
    expect(
      connectionKind("room-level-01-caramel-07", "corridor-1363-1074"),
    ).toBeUndefined();
    expect(
      storedDoorMarkInkGaps.has(
        markKey("corridor-1385-982", "room-level-01-caramel-07"),
      ),
    ).toBe(false);
  });
});
