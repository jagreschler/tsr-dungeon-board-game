import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../../src/catalogs/dungeon-layout.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { createPiece } from "../../src/factories/piece-factory.ts";
import { MemoryStore } from "../../src/repositories/memory-store.ts";
import { HERO_TREASURE_STORAGE_KEY } from "../../src/repositories/hero-treasure-repository.ts";
import { mountWinOverlay } from "../../src/rendering/win-overlay.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("a hero who reaches Start with enough gold", () => {
  it("wins the game", () => {
    const store = new MemoryStore();
    store.setItem(
      HERO_TREASURE_STORAGE_KEY,
      JSON.stringify({ cards: [{ name: "Huge Diamond", gold: 10000 }] }),
    );
    const hero = createPiece("hero", "hero", "corridor-1098-942");
    const session = new DungeonSession(dungeonBoard, dungeonLayout, hero, {
      heroTreasureStore: store,
    });
    const app = document.createElement("div");
    document.body.append(app);
    mountWinOverlay(app, session);

    session.moveTo("main-staircase");

    const overlay = document.querySelector("[data-win-overlay]");
    expect(overlay === null).toBe(false);
    if (overlay === null) {
      return;
    }
    expect(overlay.textContent).toBe("Hero wins with 10000 gold!");
  });
});
