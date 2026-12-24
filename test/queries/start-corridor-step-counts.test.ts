import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { SpaceQuery } from "../../src/queries/space-query.ts";
import { SpacesAHeroCanMoveToQuery } from "../../src/queries/spaces-a-hero-can-move-to-query.ts";

function spacesAreLinked(
  fromSpaceIdentifier: string,
  toSpaceIdentifier: string,
): boolean {
  return dungeonBoard.connections.some((connection) => {
    return (
      connection.fromSpaceIdentifier === fromSpaceIdentifier &&
      connection.toSpaceIdentifier === toSpaceIdentifier
    );
  });
}

function listStartCorridorStepViolations(): string[] {
  const spacesAHeroCanMoveToQuery = new SpacesAHeroCanMoveToQuery(dungeonBoard);
  const steps = spacesAHeroCanMoveToQuery.call("main-staircase", []);
  const seen = new Set<string>();
  const violations: string[] = [];

  for (const connection of dungeonBoard.connections) {
    const fromIdentifier = connection.fromSpaceIdentifier;
    const toIdentifier = connection.toSpaceIdentifier;
    const pairKey = [fromIdentifier, toIdentifier].sort().join(" ");
    if (seen.has(pairKey)) {
      continue;
    }

    seen.add(pairKey);

    const spaceQuery = new SpaceQuery(dungeonBoard);
    const fromSpace = spaceQuery.call(fromIdentifier);
    const toSpace = spaceQuery.call(toIdentifier);
    if (fromSpace === undefined) {
      continue;
    }
    if (toSpace === undefined) {
      continue;
    }
    if (fromSpace.kind !== "corridor") {
      continue;
    }
    if (toSpace.kind !== "corridor") {
      continue;
    }

    const fromSteps = steps.get(fromIdentifier);
    const toSteps = steps.get(toIdentifier);
    if (fromSteps === undefined || toSteps === undefined) {
      continue;
    }

    if (connection.kind === "door" || connection.kind === "secretDoor") {
      continue;
    }

    if (fromSteps !== toSteps) {
      continue;
    }

    violations.push(
      `${fromIdentifier} (${fromSteps}) / ${toIdentifier} (${toSteps})`,
    );
  }

  return violations.sort();
}

describe("Start corridor step counts", () => {
  it("does not link Start to the second northeast square", () => {
    const spacesAHeroCanMoveToQuery = new SpacesAHeroCanMoveToQuery(dungeonBoard);
    const steps = spacesAHeroCanMoveToQuery.call("main-staircase", []);

    expect(
      spacesAreLinked("main-staircase", "corridor-1319-730"),
    ).toBe(false);
    expect(
      spacesAreLinked("corridor-1319-730", "main-staircase"),
    ).toBe(false);
    expect(steps.has("corridor-1319-730")).toBe(false);
  });

  it("does not link the west stub to the north bump", () => {
    const spacesAHeroCanMoveToQuery = new SpacesAHeroCanMoveToQuery(dungeonBoard);
    const steps = spacesAHeroCanMoveToQuery.call("main-staircase", []);

    expect(
      spacesAreLinked("corridor-1045-800", "corridor-1011-741"),
    ).toBe(false);
    expect(
      spacesAreLinked("corridor-1011-741", "corridor-1045-800"),
    ).toBe(false);
    expect(steps.get("corridor-1011-741")).toBe(3);
  });

  it("does not link the corner-only 1358-918 to 1385-982", () => {
    const spacesAHeroCanMoveToQuery = new SpacesAHeroCanMoveToQuery(dungeonBoard);
    const steps = spacesAHeroCanMoveToQuery.call("main-staircase", []);

    expect(
      spacesAreLinked("corridor-1358-918", "corridor-1385-982"),
    ).toBe(false);
    expect(
      spacesAreLinked("corridor-1385-982", "corridor-1358-918"),
    ).toBe(false);
    expect(
      spacesAreLinked("corridor-1358-918", "corridor-1417-934"),
    ).toBe(true);
    expect(
      spacesAreLinked("corridor-1417-934", "corridor-1385-982"),
    ).toBe(true);
    expect(steps.get("corridor-1385-982")).toBe(4);
  });

  it("does not give linked Start-glow corridor neighbors the same step count", () => {
    expect(listStartCorridorStepViolations()).toEqual([]);
  });
});
