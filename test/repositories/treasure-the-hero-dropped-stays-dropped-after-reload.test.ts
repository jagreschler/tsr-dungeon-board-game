import { describe, expect, it } from "vitest";
import type { Board } from "../../src/models/board.ts";
import { BeginTurn } from "../../src/commands/begin-turn.ts";
import { HeroAttackMonster } from "../../src/commands/hero-attack-monster.ts";
import { createRoom } from "../../src/factories/space-factory.ts";
import type { TreasureDecks } from "../../src/catalogs/treasure-decks.ts";
import { prepareDungeonSession } from "../../src/factories/prepare-dungeon-session.ts";
import { Deck } from "../../src/models/deck.ts";
import type { TreasureCard } from "../../src/models/treasure-card.ts";
import { createPiece } from "../../src/factories/piece-factory.ts";
import { MemoryStore } from "../../src/repositories/memory-store.ts";
import { readDroppedTreasureFromStore } from "../../src/repositories/dropped-treasure-repository.ts";
import { roomIdentifier } from "../support/dropped-treasure-fixture.ts";
import {
  attackFaces,
  meetingFaces,
  missingFaces,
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

function countNamed(
  cards: readonly TreasureCard[],
  card: TreasureCard,
): number {
  let count = 0;
  for (const held of cards) {
    if (held.name === card.name && held.gold === card.gold) {
      count += 1;
    }
  }
  return count;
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

describe("treasure the hero dropped", () => {
  it("stays in the dropped pile after a reload, and is not copied back", () => {
    const drawnCard: TreasureCard = { name: "Sack of Gold", gold: 250 };
    const heroTreasureStore = new MemoryStore();
    const droppedTreasureStore = new MemoryStore();
    const names = twoMonsterNames("hero");
    const numberToBeat = numberForClass(names.fought, "hero");
    const killFaces = meetingFaces(numberToBeat);
    const missFaces = missingFaces(numberToBeat);
    const woundFaces = attackFaces(5);
    const first = prepareDungeonSession(
      createPiece("hero", "hero", roomIdentifier),
      oneRoomBoard(),
      {
        die: new ScriptedDie([
          killFaces[0],
          killFaces[1],
          missFaces[0],
          missFaces[1],
          woundFaces[0],
          woundFaces[1],
        ]),
        characterClass: "hero",
        treasureDecks: decksWith(drawnCard),
        heroTreasureStore,
        droppedTreasureStore,
      },
    );
    const firstContext = first.gameContext;
    const killingAttackCommand = new HeroAttackMonster(firstContext);
    killingAttackCommand.call({
      monsterName: names.fought,
      spaceIdentifier: roomIdentifier,
      characterClass: "hero",
    });
    const beginTurnCommand = new BeginTurn(firstContext);
    beginTurnCommand.call();
    const missedAttackCommand = new HeroAttackMonster(firstContext);
    missedAttackCommand.call({
      monsterName: names.fought,
      spaceIdentifier: roomIdentifier,
      characterClass: "hero",
    });
    const heldAfterDrop = first.heroTreasure.heldCards();
    expect(holds(heldAfterDrop, drawnCard)).toBe(false);

    const reloaded = prepareDungeonSession(
      createPiece("hero", "hero", roomIdentifier),
      oneRoomBoard(),
      {
        characterClass: "hero",
        treasureDecks: decksWith(drawnCard),
        heroTreasureStore,
        droppedTreasureStore,
      },
    );
    const heldAfterReload = reloaded.heroTreasure.heldCards();
    expect(holds(heldAfterReload, drawnCard)).toBe(false);
    const stored = readDroppedTreasureFromStore(droppedTreasureStore);
    const pile = stored.rooms[roomIdentifier];
    expect(pile === undefined).toBe(false);
    if (pile === undefined) {
      return;
    }
    expect(countNamed(pile, drawnCard)).toBe(1);
  });
});
