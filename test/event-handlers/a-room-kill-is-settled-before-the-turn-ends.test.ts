import { describe, expect, it } from "vitest";
import type { Board } from "../../src/models/board.ts";
import { HeroAttackMonster } from "../../src/commands/hero-attack-monster.ts";
import { createRoom } from "../../src/factories/space-factory.ts";
import type { TreasureDecks } from "../../src/catalogs/treasure-decks.ts";
import { listen } from "../../src/events/listen.ts";
import { TurnEnded } from "../../src/events/turn-ended.ts";
import { prepareDungeonSession } from "../../src/factories/prepare-dungeon-session.ts";
import { Deck } from "../../src/models/deck.ts";
import { DroppedTreasure } from "../../src/repositories/dropped-treasure.ts";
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

function holds(cards: readonly TreasureCard[], name: string): boolean {
  for (const card of cards) {
    if (card.name === name) {
      return true;
    }
  }
  return false;
}

describe("a room kill", () => {
  it("settles the room before the turn ends", () => {
    const droppedCard: TreasureCard = { name: "Sack of Gold", gold: 250 };
    const drawnCard: TreasureCard = { name: "Silver Ring", gold: 2000 };
    const empty = new Deck<TreasureCard>([]);
    const decks: TreasureDecks = {
      1: new Deck<TreasureCard>([drawnCard]),
      2: empty,
      3: empty,
      4: empty,
      5: empty,
      6: empty,
    };
    const board: Board = {
      spaces: [createRoom(roomIdentifier, 1)],
      connections: [],
    };
    const droppedTreasureStore = new MemoryStore();
    const dropped = new DroppedTreasure(droppedTreasureStore);
    dropped.place(roomIdentifier, [droppedCard]);
    const names = twoMonsterNames("hero");
    const faces = meetingFaces(numberForClass(names.fought, "hero"));
    const die = new ScriptedDie([faces[0], faces[1]]);
    const prepared = prepareDungeonSession(
      createPiece("hero", "hero", roomIdentifier),
      board,
      {
        die,
        characterClass: "hero",
        treasureDecks: decks,
        droppedTreasureStore,
      },
    );
    let roomWasCleared = false;
    let heldTheNewCard = false;
    let heldTheDroppedCard = false;
    const eventBus = prepared.gameContext.eventBus;
    listen(eventBus, TurnEnded, () => {
      roomWasCleared = prepared.clearedRooms.has(roomIdentifier);
      const held = prepared.heroTreasure.heldCards();
      heldTheNewCard = holds(held, drawnCard.name);
      heldTheDroppedCard = holds(held, droppedCard.name);
    });

    const gameContext = prepared.gameContext;
    const heroAttackMonsterCommand = new HeroAttackMonster(gameContext);
    heroAttackMonsterCommand.call({
      monsterName: names.fought,
      spaceIdentifier: roomIdentifier,
      characterClass: "hero",
    });

    expect(roomWasCleared).toBe(true);
    expect(heldTheNewCard).toBe(true);
    expect(heldTheDroppedCard).toBe(true);
  });
});
