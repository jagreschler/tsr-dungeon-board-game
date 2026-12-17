import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { findSpace } from "../../src/board/find-space.ts";
import { ReachableSpaceStepCounts } from "../../src/queries/reachable-space-step-counts.ts";
import {
  heroMoveReachabilityRules,
  listStepCounts,
  listSpacesAHeroCanMoveTo,
} from "../../src/queries/list-spaces-a-hero-can-move-to.ts";
import { wallSeparatedSpacePairs } from "../../src/catalogs/wall-separated-space-pairs.ts";

describe("listSpacesAHeroCanMoveTo", () => {
  it("lets a hero step through an ordinary door at no extra cost", () => {
    const reachable = listSpacesAHeroCanMoveTo(
      dungeonBoard,
      "main-staircase",
      [],
    );

    expect(reachable.has("corridor-1098-942")).toBe(true);
    expect(reachable.has("room-level-01-caramel-09")).toBe(true);
  });

  it("blocks every secret door while none are found", () => {
    const fromTreasure = listSpacesAHeroCanMoveTo(
      dungeonBoard,
      "wizards-treasure-room",
      [],
    );
    const fromRoomEast = listSpacesAHeroCanMoveTo(
      dungeonBoard,
      "room-level-01-caramel-04",
      [],
    );

    expect(fromTreasure.has("wizards-laboratory")).toBe(true);
    expect(fromTreasure.has("corridor-1828-214")).toBe(true);
    expect(fromTreasure.has("corridor-1764-226")).toBe(false);
    expect(fromTreasure.has("corridor-1709-223")).toBe(false);
    expect(fromRoomEast.has("corridor-1319-730")).toBe(false);
    expect(fromRoomEast.has("corridor-1417-864")).toBe(false);
  });

  it("stops in a room or chamber and does not continue past it", () => {
    const reachable = listSpacesAHeroCanMoveTo(
      dungeonBoard,
      "main-staircase",
      [],
    );

    expect(reachable.has("room-level-01-caramel-09")).toBe(true);
    expect(reachable.has("room-level-01-caramel-05")).toBe(false);
    const pastTheKitchen = listSpacesAHeroCanMoveTo(
      dungeonBoard,
      "corridor-338-786",
      [],
    );
    expect(pastTheKitchen.has("kitchen")).toBe(true);
    expect(pastTheKitchen.has("corridor-338-1048")).toBe(false);
  });

  it("can pass through the Main Staircase", () => {
    const reachable = listSpacesAHeroCanMoveTo(
      dungeonBoard,
      "corridor-1098-942",
      [],
    );

    expect(reachable.has("main-staircase")).toBe(true);
    expect(reachable.has("corridor-1045-800")).toBe(true);
  });

  it.each(wallSeparatedSpacePairs)(
    "does not jump walls from $fromSpaceIdentifier to $toSpaceIdentifier",
    ({ fromSpaceIdentifier, toSpaceIdentifier }) => {
      const reachable = listSpacesAHeroCanMoveTo(
        dungeonBoard,
        fromSpaceIdentifier,
        [],
      );

      expect(reachable.has(toSpaceIdentifier)).toBe(false);
    },
  );

  it("stops after five spaces when a sixth space is one step further", () => {
    const rules = heroMoveReachabilityRules(dungeonBoard, "main-staircase");
    const steps = listStepCounts(dungeonBoard, "main-staircase", []);
    const reachableStepCountsQuery = new ReachableSpaceStepCounts(rules);
    const further = reachableStepCountsQuery.call("main-staircase", 6);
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
    const steps = listStepCounts(dungeonBoard, "main-staircase", []);

    expect(steps.get("corridor-1098-942")).toBe(1);
    expect(steps.get("corridor-1045-800")).toBe(1);
    expect(findSpace(dungeonBoard, "corridor-855-765") === undefined).toBe(
      false,
    );
    expect(steps.get("corridor-855-765")).toBe(5);
  });

  it("walks the southwest gold squares one step each from the Main Staircase", () => {
    const steps = listStepCounts(dungeonBoard, "main-staircase", []);

    expect(steps.get("corridor-1098-942")).toBe(1);
    expect(steps.get("corridor-1057-974")).toBe(2);
    expect(steps.get("corridor-1018-1011")).toBe(3);
    expect(steps.get("corridor-966-968")).toBe(4);
    expect(steps.get("corridor-916-921")).toBe(5);
    expect(steps.has("room-level-01-caramel-08")).toBe(true);
    expect(steps.has("corridor-869-893")).toBe(false);
  });

  it("reaches the east gold square in five steps and not the level-6 hall", () => {
    const reachable = listSpacesAHeroCanMoveTo(
      dungeonBoard,
      "main-staircase",
      [],
    );

    expect(reachable.has("corridor-1433-799")).toBe(true);
    expect(reachable.has("corridor-1438-716")).toBe(false);
    expect(reachable.has("corridor-1429-681")).toBe(false);
    expect(reachable.has("corridor-1482-762")).toBe(false);
    expect(reachable.has("corridor-1491-803")).toBe(false);
    expect(reachable.has("corridor-1499-850")).toBe(false);
  });

  it("reaches the west stair oval in five steps", () => {
    const reachable = listSpacesAHeroCanMoveTo(
      dungeonBoard,
      "main-staircase",
      [],
    );

    expect(findSpace(dungeonBoard, "corridor-855-765") === undefined).toBe(
      false,
    );
    expect(reachable.has("corridor-855-765")).toBe(true);
    expect(reachable.has("corridor-909-774")).toBe(true);
  });

  it("does not land on another pawn in a corridor", () => {
    const reachable = listSpacesAHeroCanMoveTo(
      dungeonBoard,
      "main-staircase",
      [],
      ["corridor-1196-1020"],
    );

    expect(reachable.has("corridor-1196-1020")).toBe(false);
    expect(reachable.has("room-level-01-caramel-09")).toBe(false);
    expect(reachable.has("room-level-01-caramel-06")).toBe(false);
  });
});
