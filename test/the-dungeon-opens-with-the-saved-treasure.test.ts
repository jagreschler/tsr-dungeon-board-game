import { afterEach, describe, expect, it } from "vitest";
import { DebugMode } from "../src/debug-tools/debug-mode.ts";
import { openDungeon } from "../src/open-dungeon.ts";

afterEach(() => {
  window.localStorage.clear();
});

describe("the dungeon", () => {
  it("opens with the treasure saved in localStorage", () => {
    window.localStorage.clear();
    window.localStorage.setItem(
      "dungeon.hero-treasure",
      JSON.stringify({
        cards: [{ name: "Sack of Gold", gold: 250 }],
      }),
    );
    const debugMode = new DebugMode("");
    const session = openDungeon(debugMode);

    expect(session.heroTreasure.goldTotal()).toBe(250);
  });
});
