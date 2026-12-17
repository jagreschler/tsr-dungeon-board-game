import { describe, expect, it } from "vitest";
import {
  ReachableSpaceStepCounts,
  type SpaceReachabilityRules,
} from "../../src/queries/reachable-space-step-counts.ts";

function neighborsFrom(
  edges: Record<string, readonly string[]>,
): (spaceIdentifier: string) => readonly string[] {
  return (spaceIdentifier) => {
    const neighbors = edges[spaceIdentifier];
    if (neighbors === undefined) {
      return [];
    }
    return neighbors;
  };
}

function reachableSpaces(
  startSpaceIdentifier: string,
  maximumStepCount: number,
  rules: SpaceReachabilityRules,
): Set<string> {
  const reachableStepCountsQuery = new ReachableSpaceStepCounts(rules);
  const stepCounts = reachableStepCountsQuery.call(
    startSpaceIdentifier,
    maximumStepCount,
  );
  return new Set(stepCounts.keys());
}

describe("ReachableSpaceStepCounts", () => {
  it("counts each space as one step and does not charge extra for a door-like edge", () => {
    const reachable = reachableSpaces("hall", 1, {
      neighborsOf: neighborsFrom({
        hall: ["room"],
        room: ["hall"],
      }),
    });

    expect(reachable.has("room")).toBe(true);
  });

  it("does not include a space six steps away when the limit is five", () => {
    const reachable = reachableSpaces("a", 5, {
      neighborsOf: neighborsFrom({
        a: ["b"],
        b: ["a", "c"],
        c: ["b", "d"],
        d: ["c", "e"],
        e: ["d", "f"],
        f: ["e", "g"],
        g: ["f"],
      }),
    });

    expect(reachable.has("b")).toBe(true);
    expect(reachable.has("f")).toBe(true);
    expect(reachable.has("g")).toBe(false);
  });

  it("omits a neighbor the rules mark as blocked", () => {
    const reachable = reachableSpaces("a", 5, {
      neighborsOf: neighborsFrom({
        a: ["secret-room"],
        "secret-room": ["a"],
      }),
      isBlocked: (spaceIdentifier) => spaceIdentifier === "secret-room",
    });

    expect(reachable.has("secret-room")).toBe(false);
  });

  it("can stop in a room without continuing past it", () => {
    const reachable = reachableSpaces("hall", 5, {
      neighborsOf: neighborsFrom({
        hall: ["room"],
        room: ["hall", "beyond"],
        beyond: ["room"],
      }),
      isStoppingSpace: (spaceIdentifier) => spaceIdentifier === "room",
    });

    expect(reachable.has("room")).toBe(true);
    expect(reachable.has("beyond")).toBe(false);
  });

  it("can leave a stopping space the piece already sits in", () => {
    const reachable = reachableSpaces("room", 5, {
      neighborsOf: neighborsFrom({
        room: ["hall"],
        hall: ["room", "beyond"],
        beyond: ["hall"],
      }),
      isStoppingSpace: (spaceIdentifier) => spaceIdentifier === "room",
    });

    expect(reachable.has("hall")).toBe(true);
    expect(reachable.has("beyond")).toBe(true);
  });

  it("can pass through Start and the Main Gallery", () => {
    const reachable = reachableSpaces("west-stub", 5, {
      neighborsOf: neighborsFrom({
        "west-stub": ["start"],
        start: ["west-stub", "gallery"],
        gallery: ["start", "east-stub"],
        "east-stub": ["gallery"],
      }),
      isStoppingSpace: (spaceIdentifier) => spaceIdentifier === "chamber",
    });

    expect(reachable.has("start")).toBe(true);
    expect(reachable.has("gallery")).toBe(true);
    expect(reachable.has("east-stub")).toBe(true);
  });

  it("records how many steps each reachable space is from start", () => {
    const rules: SpaceReachabilityRules = {
      neighborsOf: neighborsFrom({
        a: ["b"],
        b: ["a", "c"],
        c: ["b", "d"],
        d: ["c"],
      }),
    };
    const reachableStepCountsQuery = new ReachableSpaceStepCounts(rules);
    const steps = reachableStepCountsQuery.call("a", 5);

    expect(steps.get("b")).toBe(1);
    expect(steps.get("c")).toBe(2);
    expect(steps.get("d")).toBe(3);
    expect(steps.has("a")).toBe(false);
  });

  it("does not include the space the piece already sits on", () => {
    const reachable = reachableSpaces("start", 5, {
      neighborsOf: neighborsFrom({
        start: ["hall"],
        hall: ["start"],
      }),
    });

    expect(reachable.has("start")).toBe(false);
    expect(reachable.has("hall")).toBe(true);
  });
});
