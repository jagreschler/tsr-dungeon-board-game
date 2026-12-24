import { describe, expect, it } from "vitest";
import type { Board } from "../../src/models/board.ts";
import { HeroAttackMonster } from "../../src/commands/hero-attack-monster.ts";
import { createRoom } from "../../src/factories/space-factory.ts";
import type { TreasureDecks } from "../../src/catalogs/treasure-decks.ts";
import { prepareDungeonSession } from "../../src/factories/prepare-dungeon-session.ts";
import { Deck } from "../../src/models/deck.ts";
import type { TreasureCard } from "../../src/models/treasure-card.ts";
import { createPiece } from "../../src/factories/piece-factory.ts";
import { MemoryStore } from "../../src/repositories/memory-store.ts";
import { roomIdentifier } from "../support/dropped-treasure-fixture.ts";
import {
  meetingFaces,
  numberForClass,
  ScriptedDie,
  twoMonsterNames,
} from "../support/monster-fight-fixture.ts";

function holds(
  cards: readonly TreasureCard[],
  card: TreasureCard,
): boolean {
  for (const held of cards) {
    if (held.name === card.name && held.gold === card.gold) {
      return true;
    }
  }
  return false;
}

function oneRoomBoard(): Board {
  const board: Board = {
    spaces: [createRoom(roomIdentifier, 1)],
    connections: [],
  };
  return board;
}

function decksWith(card: TreasureCard): TreasureDecks {
  const empty = new Deck<TreasureCard>([]);
  const decks: TreasureDecks = {
    1: new Deck<TreasureCard>([card]),
    2: empty,
    3: empty,
    4: empty,
    5: empty,
    6: empty,
  };
  return decks;
}

describe("hero treasure", () => {
  it("still holds the card from a room kill after a reload", () => {
    const drawnCard: TreasureCard = { name: "Sack of Gold", gold: 250 };
    const store = new MemoryStore();
    const names = twoMonsterNames("hero");
    const faces = meetingFaces(numberForClass(names.fought, "hero"));
    const first = prepareDungeonSession(
      createPiece("hero", "hero", roomIdentifier),
      oneRoomBoard(),
      {
        die: new ScriptedDie([faces[0], faces[1]]),
        characterClass: "hero",
        treasureDecks: decksWith(drawnCard),
        heroTreasureStore: store,
      },
    );
    const gameContext = first.gameContext;
    const heroAttackMonsterCommand = new HeroAttackMonster(gameContext);
    heroAttackMonsterCommand.call({
      monsterName: names.fought,
      spaceIdentifier: roomIdentifier,
      characterClass: "hero",
    });
    const heldAfterKill = first.heroTreasure.heldCards();
    expect(holds(heldAfterKill, drawnCard)).toBe(true);
    const goldAfterKill = first.heroTreasure.goldTotal();
    expect(goldAfterKill).toBe(drawnCard.gold);

    const reloaded = prepareDungeonSession(
      createPiece("hero", "hero", roomIdentifier),
      oneRoomBoard(),
      {
        characterClass: "hero",
        treasureDecks: decksWith(drawnCard),
        heroTreasureStore: store,
      },
    );
    const heldAfterReload = reloaded.heroTreasure.heldCards();
    expect(holds(heldAfterReload, drawnCard)).toBe(true);
    expect(reloaded.heroTreasure.goldTotal()).toBe(goldAfterKill);
  });
});
