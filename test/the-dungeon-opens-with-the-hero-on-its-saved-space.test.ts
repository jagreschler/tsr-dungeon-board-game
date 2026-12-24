import { afterEach, describe, expect, it } from "vitest";
import { DebugMode } from "../src/debug-tools/debug-mode.ts";
import { openDungeon } from "../src/open-dungeon.ts";

afterEach(() => {
  window.localStorage.clear();
});

describe("the dungeon", () => {
  it("opens with the hero on the space saved in localStorage", () => {
    window.localStorage.clear();
    window.localStorage.setItem(
      "board.positions",
      JSON.stringify({
        positions: { hero: "corridor-1098-942" },
      }),
    );
    const debugMode = new DebugMode("");
    const session = openDungeon(debugMode);
    const turn = session.heroTurnState();

    expect(turn.piece.spaceIdentifier).toBe("corridor-1098-942");
  });
});
