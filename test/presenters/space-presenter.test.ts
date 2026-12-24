import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { createRoom, createSpace } from "../../src/factories/space-factory.ts";
import { SpacePresenter } from "../../src/presenters/space-presenter.ts";

describe("SpacePresenter", () => {
  it("names a numbered room from its kind and identifier", () => {
    const space = createRoom("room-level-03-orange-14", 3);

    const spacePresenter = new SpacePresenter();
    const description = spacePresenter.call(space);
    expect(description).toBe("Room 14, orange, level 3");
  });

  it("uses the printed name when the space has one", () => {
    const space = createSpace("storeroom", "chamber", {
      printedName: "Storeroom",
    });

    const spacePresenter = new SpacePresenter();
    const description = spacePresenter.call(space);
    expect(description).toBe("Storeroom");
  });

  it("names a corridor from its kind and identifier", () => {
    const space = createSpace("corridor-1098-942", "corridor");

    const spacePresenter = new SpacePresenter();
    const description = spacePresenter.call(space);
    expect(description).toBe("Corridor 1098-942");
  });

  it("names the Main Staircase", () => {
    const staircase = createSpace("main-staircase", "mainStaircase", {
      printedName: "Main Staircase",
    });

    const spacePresenter = new SpacePresenter();
    const description = spacePresenter.call(staircase);
    expect(description).toBe("Main Staircase");
  });

  it("a room tooltip names its color", () => {
    const room = createRoom("room-level-02-green-06", 2);

    const spacePresenter = new SpacePresenter();
    const description = spacePresenter.call(room);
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

    const spacePresenter = new SpacePresenter();
    const description = spacePresenter.call(corridor);
    const lowered = description.toLowerCase();
    expect(lowered.includes("level")).toBe(false);

    const colorNames = ["caramel", "green", "orange", "purple", "red", "blue"];
    for (const colorName of colorNames) {
      expect(lowered.includes(colorName)).toBe(false);
    }
  });
});
