import { describe, expect, it } from "vitest";
import { dungeonLayout } from "../../src/catalogs/dungeon-layout.ts";
import { SpacePlacementQuery } from "../../src/queries/space-placement-query.ts";

describe("SpacePlacementQuery", () => {
  it("returns the placement for that space", () => {
    const spacePlacementQuery = new SpacePlacementQuery(dungeonLayout);
    const placement = spacePlacementQuery.call("main-staircase");

    expect(placement === undefined).toBe(false);
    if (placement === undefined) {
      return;
    }
    expect(placement.spaceIdentifier).toBe("main-staircase");
  });

  it("returns undefined when the layout has no such space", () => {
    const spacePlacementQuery = new SpacePlacementQuery(dungeonLayout);
    const placement = spacePlacementQuery.call("missing-space");

    expect(placement).toBe(undefined);
  });
});
