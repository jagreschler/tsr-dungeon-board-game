import { describe, expect, it } from "vitest";
import { ConnectedSpacesQuery } from "../../src/queries/connected-spaces-query.ts";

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

describe("ConnectedSpacesQuery", () => {
  it("includes the start space", () => {
    const connectedSpacesQuery = new ConnectedSpacesQuery(
      neighborsFrom({
        start: ["hall"],
        hall: ["start"],
      }),
    );
    const connected = connectedSpacesQuery.call("start");

    expect(connected.has("start")).toBe(true);
    expect(connected.has("hall")).toBe(true);
  });

  it("follows every neighbor edge, including past five steps", () => {
    const connectedSpacesQuery = new ConnectedSpacesQuery(
      neighborsFrom({
        a: ["b"],
        b: ["a", "c"],
        c: ["b", "d"],
        d: ["c", "e"],
        e: ["d", "f"],
        f: ["e", "g"],
        g: ["f"],
      }),
    );
    const connected = connectedSpacesQuery.call("a");

    expect(connected.has("g")).toBe(true);
  });

  it("omits a space with no path from the start", () => {
    const connectedSpacesQuery = new ConnectedSpacesQuery(
      neighborsFrom({
        start: ["hall"],
        hall: ["start"],
        island: ["other"],
        other: ["island"],
      }),
    );
    const connected = connectedSpacesQuery.call("start");

    expect(connected.has("island")).toBe(false);
    expect(connected.has("other")).toBe(false);
  });
});
