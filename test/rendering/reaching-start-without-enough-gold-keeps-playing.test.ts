import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../../src/catalogs/dungeon-layout.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { createPiece } from "../../src/factories/piece-factory.ts";
import { MemoryStore } from "../../src/repositories/memory-store.ts";
import { HERO_TREASURE_STORAGE_KEY } from "../../src/repositories/hero-treasure-repository.ts";
import { mountWinOverlay } from "../../src/rendering/win-overlay.ts";
import { PieceLocationQuery } from "../../src/queries/piece-location-query.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("a hero who reaches Start without enough gold", () => {
  it("keeps playing", () => {
    const store = new MemoryStore();
    store.setItem(
      HERO_TREASURE_STORAGE_KEY,
      JSON.stringify({ cards: [{ name: "Sack of Gold", gold: 250 }] }),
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
    expect(overlay).toBe(null);
    session.moveTo("corridor-1098-942");
    const pieceLocationQuery = new PieceLocationQuery(session.gameContext);
    const spaceIdentifier = pieceLocationQuery.call("hero");
    expect(spaceIdentifier).toBe("corridor-1098-942");
  });
});
