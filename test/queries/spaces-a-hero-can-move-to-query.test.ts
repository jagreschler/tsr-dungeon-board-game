import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { SpaceQuery } from "../../src/queries/space-query.ts";
import type { SecretDoor } from "../../src/models/secret-door.ts";
import { ReachableSpacesQuery } from "../../src/queries/reachable-spaces-query.ts";
import {
  heroMoveReachabilityRules,
  SpacesAHeroCanMoveToQuery,
} from "../../src/queries/spaces-a-hero-can-move-to-query.ts";
import { wallSeparatedSpacePairs } from "../../src/catalogs/wall-separated-space-pairs.ts";

function reachableSpaces(
  fromSpaceIdentifier: string,
  foundSecretDoors: readonly SecretDoor[] = [],
  occupiedSpaceIdentifiers: readonly string[] = [],
  clearedRoomIdentifiers: readonly string[] = [],
): Set<string> {
  const spacesAHeroCanMoveToQuery = new SpacesAHeroCanMoveToQuery(
    dungeonBoard,
  );
  const stepCounts = spacesAHeroCanMoveToQuery.call(
    fromSpaceIdentifier,
    foundSecretDoors,
    occupiedSpaceIdentifiers,
    clearedRoomIdentifiers,
  );
  return new Set(stepCounts.keys());
}

describe("SpacesAHeroCanMoveToQuery", () => {
  it("lets a hero step through an ordinary door at no extra cost", () => {
    const reachable = reachableSpaces("main-staircase");

    expect(reachable.has("corridor-1098-942")).toBe(true);
    expect(reachable.has("room-level-01-caramel-09")).toBe(true);
  });

  it("blocks every secret door while none are found", () => {
    const fromTreasure = reachableSpaces("wizards-treasure-room");
    const fromRoomEast = reachableSpaces("room-level-01-caramel-04");

    expect(fromTreasure.has("wizards-laboratory")).toBe(true);
    expect(fromTreasure.has("corridor-1828-214")).toBe(true);
    expect(fromTreasure.has("corridor-1764-226")).toBe(false);
    expect(fromTreasure.has("corridor-1709-223")).toBe(false);
    expect(fromRoomEast.has("corridor-1319-730")).toBe(false);
    expect(fromRoomEast.has("corridor-1417-864")).toBe(false);
  });

  it("stops in a room or chamber and does not continue past it", () => {
    const reachable = reachableSpaces("main-staircase");

    expect(reachable.has("room-level-01-caramel-09")).toBe(true);
    expect(reachable.has("room-level-01-caramel-05")).toBe(false);
    const pastTheKitchen = reachableSpaces("corridor-338-786");
    expect(pastTheKitchen.has("kitchen")).toBe(true);
    expect(pastTheKitchen.has("corridor-338-1048")).toBe(false);
  });

  it("can pass through the Main Staircase", () => {
    const reachable = reachableSpaces("corridor-1098-942");

    expect(reachable.has("main-staircase")).toBe(true);
    expect(reachable.has("corridor-1045-800")).toBe(true);
  });

  it.each(wallSeparatedSpacePairs)(
    "does not jump walls from $fromSpaceIdentifier to $toSpaceIdentifier",
    ({ fromSpaceIdentifier, toSpaceIdentifier }) => {
      const reachable = reachableSpaces(fromSpaceIdentifier);

      expect(reachable.has(toSpaceIdentifier)).toBe(false);
    },
  );

  it("stops after five spaces when a sixth space is one step further", () => {
    const rules = heroMoveReachabilityRules(dungeonBoard, "main-staircase");
    const spacesAHeroCanMoveToQuery = new SpacesAHeroCanMoveToQuery(
      dungeonBoard,
    );
    const steps = spacesAHeroCanMoveToQuery.call("main-staircase", []);
    const reachableSpacesQuery = new ReachableSpacesQuery(rules);
    const further = reachableSpacesQuery.call("main-staircase", 6);
    let reachesFive = false;
    let hasSixth = false;

    for (const stepCount of steps.values()) {
      if (stepCount === 5) {
        reachesFive = true;
      }
      expect(stepCount <= 5).toBe(true);
    }
    for (const [identifier, stepCount] of further) {
      if (stepCount === 6) {
        hasSixth = true;
        expect(steps.has(identifier)).toBe(false);
      }
    }

    expect(reachesFive).toBe(true);
    expect(hasSixth).toBe(true);
  });

  it("labels the squares off the Main Staircase as one step", () => {
    const spacesAHeroCanMoveToQuery = new SpacesAHeroCanMoveToQuery(
      dungeonBoard,
    );
    const steps = spacesAHeroCanMoveToQuery.call("main-staircase", []);

    expect(steps.get("corridor-1098-942")).toBe(1);
    expect(steps.get("corridor-1045-800")).toBe(1);
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const westStair = spaceQuery.call("corridor-855-765");
    expect(westStair === undefined).toBe(false);
    expect(steps.get("corridor-855-765")).toBe(5);
  });

  it("walks the southwest gold squares one step each from the Main Staircase", () => {
    const spacesAHeroCanMoveToQuery = new SpacesAHeroCanMoveToQuery(
      dungeonBoard,
    );
    const steps = spacesAHeroCanMoveToQuery.call("main-staircase", []);

    expect(steps.get("corridor-1098-942")).toBe(1);
    expect(steps.get("corridor-1057-974")).toBe(2);
    expect(steps.get("corridor-1018-1011")).toBe(3);
    expect(steps.get("corridor-966-968")).toBe(4);
    expect(steps.get("corridor-916-921")).toBe(5);
    expect(steps.has("room-level-01-caramel-08")).toBe(true);
    expect(steps.has("corridor-869-893")).toBe(false);
  });

  it("reaches the east gold square in five steps and not the level-6 hall", () => {
    const reachable = reachableSpaces("main-staircase");

    expect(reachable.has("corridor-1433-799")).toBe(true);
    expect(reachable.has("corridor-1438-716")).toBe(false);
    expect(reachable.has("corridor-1429-681")).toBe(false);
    expect(reachable.has("corridor-1482-762")).toBe(false);
    expect(reachable.has("corridor-1491-803")).toBe(false);
    expect(reachable.has("corridor-1499-850")).toBe(false);
  });

  it("reaches the west stair oval in five steps", () => {
    const reachable = reachableSpaces("main-staircase");

    const spaceQuery = new SpaceQuery(dungeonBoard);
    const westStair = spaceQuery.call("corridor-855-765");
    expect(westStair === undefined).toBe(false);
    expect(reachable.has("corridor-855-765")).toBe(true);
    expect(reachable.has("corridor-909-774")).toBe(true);
  });

  it("does not land on another pawn in a corridor", () => {
    const reachable = reachableSpaces("main-staircase", [], [
      "corridor-1196-1020",
    ]);

    expect(reachable.has("corridor-1196-1020")).toBe(false);
    expect(reachable.has("room-level-01-caramel-09")).toBe(false);
    expect(reachable.has("room-level-01-caramel-06")).toBe(false);
  });
});
