import { describe, expect, it } from "vitest";
import type { Board } from "../../src/models/board.ts";
import { treasureCards } from "../../src/catalogs/treasure-cards.ts";
import { createRoom } from "../../src/factories/space-factory.ts";
import { prepareDungeonSession } from "../../src/factories/prepare-dungeon-session.ts";
import { createPiece } from "../../src/factories/piece-factory.ts";
import type { Deck } from "../../src/models/deck.ts";
import type { Level } from "../../src/models/level.ts";
import type { TreasureCard } from "../../src/models/treasure-card.ts";
import { MemoryStore } from "../../src/repositories/memory-store.ts";
import { TREASURE_DECKS_STORAGE_KEY } from "../../src/repositories/treasure-decks-repository.ts";
import { roomIdentifier } from "../support/dropped-treasure-fixture.ts";

function oneRoomBoard(): Board {
  const board: Board = {
    spaces: [createRoom(roomIdentifier, 1)],
    connections: [],
  };
  return board;
}

function deckSize(deck: Deck<TreasureCard>): number {
  let count = 0;
  let card = deck.draw();
  while (card !== undefined) {
    count += 1;
    card = deck.draw();
  }
  return count;
}

function expectFullDecks(store: MemoryStore): void {
  const session = prepareDungeonSession(
    createPiece("hero", "hero", roomIdentifier),
    oneRoomBoard(),
    {
      characterClass: "hero",
      treasureDecksStore: store,
    },
  );
  const levels: Level[] = [1, 2, 3, 4, 5, 6];
  for (const level of levels) {
    const deck = session.gameContext.treasureDecks[level];
    expect(deckSize(deck)).toBe(treasureCards(level).length);
  }
}

describe("a treasure-decks repository", () => {
  it("starts with full decks when stored data is missing, bad JSON, or missing a level", () => {
    expectFullDecks(new MemoryStore());

    const badJsonStore = new MemoryStore();
    badJsonStore.setItem(TREASURE_DECKS_STORAGE_KEY, "{");
    expectFullDecks(badJsonStore);

    const missingLevelStore = new MemoryStore();
    missingLevelStore.setItem(
      TREASURE_DECKS_STORAGE_KEY,
      JSON.stringify({
        1: [],
        2: [],
        3: [],
        4: [],
        5: [],
      }),
    );
    expectFullDecks(missingLevelStore);
  });
});
