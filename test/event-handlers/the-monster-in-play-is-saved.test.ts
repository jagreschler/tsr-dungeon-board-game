import { describe, expect, it } from "vitest";
import { MonsterCardDealer } from "../../src/event-handlers/monster-card-dealer.ts";
import { SaveMonsterInPlayListener } from "../../src/event-handlers/save-monster-in-play-listener.ts";
import type { EventBus } from "../../src/events/event-bus.ts";
import { HeroMoved } from "../../src/events/hero-moved.ts";
import { MonsterKilled } from "../../src/events/monster-killed.ts";
import { RoomEntered } from "../../src/events/room-entered.ts";
import { TurnBegan } from "../../src/events/turn-began.ts";
import { Deck } from "../../src/models/deck.ts";
import { FairDie } from "../../src/models/die.ts";
import { MemoryStore } from "../../src/repositories/memory-store.ts";
import { MONSTER_IN_PLAY_STORAGE_KEY } from "../../src/repositories/monster-in-play-repository.ts";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import {
  buildGameContextForTest,
  monsterDecksWithLevel1,
} from "../support/build-game-context-for-test.ts";

const roomIdentifier = "room-level-01-caramel-06";

function savedMonster(store: MemoryStore): unknown {
  const raw = store.getItem(MONSTER_IN_PLAY_STORAGE_KEY);
  expect(raw === null).toBe(false);
  if (raw === null) {
    return undefined;
  }
  return JSON.parse(raw);
}

function eventBusWithDealer(store: MemoryStore): EventBus {
  const monsterDeck = new Deck(["Skeleton"]);
  const gameContext = buildGameContextForTest(new FairDie(), {
    board: dungeonBoard,
    monsterInPlayStore: store,
    monsterDecks: monsterDecksWithLevel1(monsterDeck),
  });
  const dealer = new MonsterCardDealer(gameContext);
  dealer.listenForRoomEntered("monster");
  dealer.listenForMonsterKilled();
  dealer.listenForHeroMoved();
  dealer.listenForTurnBegan();
  const saveMonsterInPlayListener = new SaveMonsterInPlayListener(gameContext);
  saveMonsterInPlayListener.listenForMonsterCardEvents();
  return gameContext.eventBus;
}

describe("the monster in play", () => {
  it("is saved when the hero enters a monster room", () => {
    const store = new MemoryStore();
    const eventBus = eventBusWithDealer(store);
    const roomEntered = new RoomEntered("monster", roomIdentifier);
    eventBus.publish(roomEntered);

    expect(savedMonster(store)).toEqual({
      monster: {
        monsterName: "Skeleton",
        spaceIdentifier: roomIdentifier,
        mustFight: true,
      },
    });
  });

  it("is saved with mustFight false when a new turn begins", () => {
    const store = new MemoryStore();
    const eventBus = eventBusWithDealer(store);
    const roomEntered = new RoomEntered("monster", roomIdentifier);
    eventBus.publish(roomEntered);
    const turnBegan = new TurnBegan();
    eventBus.publish(turnBegan);

    expect(savedMonster(store)).toEqual({
      monster: {
        monsterName: "Skeleton",
        spaceIdentifier: roomIdentifier,
        mustFight: false,
      },
    });
  });

  it("is saved as none when the monster is killed", () => {
    const store = new MemoryStore();
    const eventBus = eventBusWithDealer(store);
    const roomEntered = new RoomEntered("monster", roomIdentifier);
    eventBus.publish(roomEntered);
    const killed = new MonsterKilled("Skeleton", roomIdentifier, 8, 4);
    eventBus.publish(killed);

    expect(savedMonster(store)).toEqual({ monster: null });
  });

  it("is saved as none when the hero walks away", () => {
    const store = new MemoryStore();
    const eventBus = eventBusWithDealer(store);
    const roomEntered = new RoomEntered("monster", roomIdentifier);
    eventBus.publish(roomEntered);
    const moved = new HeroMoved(
      "hero",
      roomIdentifier,
      "main-staircase",
      "step",
    );
    eventBus.publish(moved);

    expect(savedMonster(store)).toEqual({ monster: null });
  });
});
