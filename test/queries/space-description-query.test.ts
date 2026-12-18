import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { createRoom, createSpace } from "../../src/models/space.ts";
import { SpaceDescriptionQuery } from "../../src/queries/space-description-query.ts";

describe("SpaceDescriptionQuery", () => {
  it("names a numbered room from its kind and identifier", () => {
    const space = createRoom("room-level-03-orange-14", 3);

    const spaceDescriptionQuery = new SpaceDescriptionQuery();
    const description = spaceDescriptionQuery.call(space);
    expect(description).toBe("Room 14, orange, level 3");
  });

  it("uses the printed name when the space has one", () => {
    const space = createSpace("storeroom", "chamber", {
      printedName: "Storeroom",
    });

    const spaceDescriptionQuery = new SpaceDescriptionQuery();
    const description = spaceDescriptionQuery.call(space);
    expect(description).toBe("Storeroom");
  });

  it("names a corridor from its kind and identifier", () => {
    const space = createSpace("corridor-1098-942", "corridor");

    const spaceDescriptionQuery = new SpaceDescriptionQuery();
    const description = spaceDescriptionQuery.call(space);
    expect(description).toBe("Corridor 1098-942");
  });

  it("names the Main Staircase", () => {
    const staircase = createSpace("main-staircase", "mainStaircase", {
      printedName: "Main Staircase",
    });

    const spaceDescriptionQuery = new SpaceDescriptionQuery();
    const description = spaceDescriptionQuery.call(staircase);
    expect(description).toBe("Main Staircase");
  });

  it("a room tooltip names its color", () => {
    const room = createRoom("room-level-02-green-06", 2);

    const spaceDescriptionQuery = new SpaceDescriptionQuery();
    const description = spaceDescriptionQuery.call(room);
    expect(description).toBe("Room 06, green, level 2");
  });

  it("a corridor tooltip shows no color or level", () => {
    const corridor = dungeonBoard.spaces.find((space) => {
      return space.kind === "corridor";
    });

    expect(corridor === undefined).toBe(false);
    if (corridor === undefined) {
      return;
    }

    const spaceDescriptionQuery = new SpaceDescriptionQuery();
    const description = spaceDescriptionQuery.call(corridor);
    const lowered = description.toLowerCase();
    expect(lowered.includes("level")).toBe(false);

    const colorNames = ["caramel", "green", "orange", "purple", "red", "blue"];
    for (const colorName of colorNames) {
      expect(lowered.includes(colorName)).toBe(false);
    }
  });
});
