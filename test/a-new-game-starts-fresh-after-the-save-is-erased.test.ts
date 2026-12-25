import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../src/catalogs/dungeon-layout.ts";
import { treasureCards } from "../src/catalogs/treasure-cards.ts";
import { SaveHeroTreasure } from "../src/commands/save-hero-treasure.ts";
import { SaveTreasureDecks } from "../src/commands/save-treasure-decks.ts";
import { StartNewGame } from "../src/commands/start-new-game.ts";
import { DungeonSession } from "../src/dungeon-session.ts";
import { heroPiece } from "../src/models/hero-piece.ts";
import type { Level } from "../src/models/level.ts";
import type { TreasureCard } from "../src/models/treasure-card.ts";
import { PieceLocationQuery } from "../src/queries/piece-location-query.ts";
import { MemoryStore } from "../src/repositories/memory-store.ts";

function sharedStores(store: MemoryStore) {
  return {
    doorStore: store,
    boardPositionStore: store,
    clearedRoomStore: store,
    droppedTreasureStore: store,
    heroTreasureStore: store,
    treasureDecksStore: store,
    monsterInPlayStore: store,
    savedGameStore: store,
  };
}

function deckSize(deck: { draw(): TreasureCard | undefined }): number {
  let count = 0;
  let card = deck.draw();
  while (card !== undefined) {
    count += 1;
    card = deck.draw();
  }
  return count;
}

describe("a new game", () => {
  it("starts fresh on the same store after StartNewGame", () => {
    const store = new MemoryStore();
    const first = new DungeonSession(
      dungeonBoard,
      dungeonLayout,
      heroPiece,
      sharedStores(store),
    );
    first.moveTo("corridor-1098-942");
    const firstTreasure = first.heroTreasure;
    firstTreasure.receive({ name: "Sack of Gold", gold: 250 });
    const saveHeroTreasureCommand = new SaveHeroTreasure(first.gameContext);
    saveHeroTreasureCommand.call();
    const clearedRooms = first.clearedRooms;
    clearedRooms.markCleared("room-level-01-caramel-06");
    const firstDecks = first.gameContext.treasureDecks;
    const level1Deck = firstDecks[1];
    level1Deck.draw();
    const saveTreasureDecksCommand = new SaveTreasureDecks(first.gameContext);
    saveTreasureDecksCommand.call();

    const startNewGameCommand = new StartNewGame(first.gameContext);
    startNewGameCommand.call();

    const second = new DungeonSession(
      dungeonBoard,
      dungeonLayout,
      heroPiece,
      sharedStores(store),
    );
    const pieceLocationQuery = new PieceLocationQuery(second.gameContext);
    expect(pieceLocationQuery.call("hero")).toBe("main-staircase");
    expect(second.heroTreasure.goldTotal()).toBe(0);
    expect(second.clearedRooms.spaceIdentifiers()).toEqual([]);
    const levels: Level[] = [1, 2, 3, 4, 5, 6];
    const secondDecks = second.gameContext.treasureDecks;
    for (const level of levels) {
      expect(deckSize(secondDecks[level])).toBe(treasureCards(level).length);
    }
  });
});
