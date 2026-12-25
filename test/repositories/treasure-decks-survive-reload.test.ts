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

function oneRoomBoard(): Board {
  const board: Board = {
    spaces: [createRoom(roomIdentifier, 1)],
    connections: [],
  };
  return board;
}

function decksWithLevel1(cards: readonly TreasureCard[]): TreasureDecks {
  const empty = new Deck<TreasureCard>([]);
  const decks: TreasureDecks = {
    1: new Deck<TreasureCard>(cards),
    2: empty,
    3: empty,
    4: empty,
    5: empty,
    6: empty,
  };
  return decks;
}

function drawAll(deck: Deck<TreasureCard>): TreasureCard[] {
  const drawn: TreasureCard[] = [];
  let card = deck.draw();
  while (card !== undefined) {
    drawn.push(card);
    card = deck.draw();
  }
  return drawn;
}

function killInRoom(
  treasureDecks: TreasureDecks,
  treasureDecksStore: MemoryStore,
  heroTreasureStore: MemoryStore,
) {
  const names = twoMonsterNames("hero");
  const faces = meetingFaces(numberForClass(names.fought, "hero"));
  const session = prepareDungeonSession(
    createPiece("hero", "hero", roomIdentifier),
    oneRoomBoard(),
    {
      die: new ScriptedDie([faces[0], faces[1]]),
      characterClass: "hero",
      treasureDecks,
      treasureDecksStore,
      heroTreasureStore,
    },
  );
  const gameContext = session.gameContext;
  const heroAttackMonsterCommand = new HeroAttackMonster(gameContext);
  heroAttackMonsterCommand.call({
    monsterName: names.fought,
    spaceIdentifier: roomIdentifier,
    characterClass: "hero",
  });
  return session;
}

function reloadedSession(
  treasureDecksStore: MemoryStore,
  heroTreasureStore: MemoryStore,
) {
  return prepareDungeonSession(
    createPiece("hero", "hero", roomIdentifier),
    oneRoomBoard(),
    {
      characterClass: "hero",
      treasureDecksStore,
      heroTreasureStore,
    },
  );
}

describe("treasure decks", () => {
  it("keeps the remaining level 1 cards in the same order after a reload", () => {
    const firstCard: TreasureCard = { name: "Magic Sword", gold: 500 };
    const secondCard: TreasureCard = { name: "Sack of Gold", gold: 250 };
    const thirdCard: TreasureCard = { name: "Sack of Gold", gold: 1000 };
    const treasureDecksStore = new MemoryStore();
    const heroTreasureStore = new MemoryStore();
    const first = killInRoom(
      decksWithLevel1([firstCard, secondCard, thirdCard]),
      treasureDecksStore,
      heroTreasureStore,
    );
    expect(first.heroTreasure.heldCards()).toEqual([firstCard]);
    const firstDecks = first.gameContext.treasureDecks;
    const remaining = drawAll(firstDecks[1]);
    expect(remaining).toEqual([secondCard, thirdCard]);

    const reloaded = reloadedSession(treasureDecksStore, heroTreasureStore);
    const reloadedDecks = reloaded.gameContext.treasureDecks;
    expect(drawAll(reloadedDecks[1])).toEqual(remaining);
  });

  it("keeps a fully drawn level empty after a reload", () => {
    const onlyCard: TreasureCard = { name: "Magic Sword", gold: 500 };
    const treasureDecksStore = new MemoryStore();
    const heroTreasureStore = new MemoryStore();
    const first = killInRoom(
      decksWithLevel1([onlyCard]),
      treasureDecksStore,
      heroTreasureStore,
    );
    const firstDecks = first.gameContext.treasureDecks;
    const firstLevel1Deck = firstDecks[1];
    expect(firstLevel1Deck.draw()).toBe(undefined);

    const reloaded = reloadedSession(treasureDecksStore, heroTreasureStore);
    const reloadedDecks = reloaded.gameContext.treasureDecks;
    const reloadedLevel1Deck = reloadedDecks[1];
    expect(reloadedLevel1Deck.draw()).toBe(undefined);
  });
});
