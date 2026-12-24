import { describe, expect, it } from "vitest";
import { MonsterCardDealer } from "../../src/event-handlers/monster-card-dealer.ts";
import { SaveMonsterInPlayListener } from "../../src/event-handlers/save-monster-in-play-listener.ts";
import { HeroMoved } from "../../src/events/hero-moved.ts";
import { MonsterKilled } from "../../src/events/monster-killed.ts";
import { RoomEntered } from "../../src/events/room-entered.ts";
import { TurnBegan } from "../../src/events/turn-began.ts";
import { Deck } from "../../src/models/deck.ts";
import { FairDie } from "../../src/models/die.ts";
import { MemoryStore } from "../../src/repositories/memory-store.ts";
import { MONSTER_IN_PLAY_STORAGE_KEY } from "../../src/repositories/monster-in-play-repository.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";

const roomIdentifier = "gold-room";

function savedMonster(store: MemoryStore): unknown {
  const raw = store.getItem(MONSTER_IN_PLAY_STORAGE_KEY);
  expect(raw === null).toBe(false);
  if (raw === null) {
    return undefined;
  }
  return JSON.parse(raw);
}

function startDealer(store: MemoryStore): {
  dealer: MonsterCardDealer;
  eventBus: ReturnType<typeof buildGameContextForTest>["eventBus"];
} {
  const gameContext = buildGameContextForTest(new FairDie(), {
    monsterInPlayStore: store,
  });
  const dealer = new MonsterCardDealer(gameContext, new Deck(["Skeleton"]));
  dealer.listenForRoomEntered("monster");
  dealer.listenForMonsterKilled();
  dealer.listenForHeroMoved();
  dealer.listenForTurnBegan();
  const saveMonsterInPlayListener = new SaveMonsterInPlayListener(gameContext);
  saveMonsterInPlayListener.listenForMonsterCardEvents();
  return { dealer, eventBus: gameContext.eventBus };
}

describe("the monster in play", () => {
  it("is saved when the hero enters a monster room", () => {
    const store = new MemoryStore();
    const started = startDealer(store);
    const roomEntered = new RoomEntered("monster", roomIdentifier);
    started.eventBus.publish(roomEntered);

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
    const started = startDealer(store);
    const roomEntered = new RoomEntered("monster", roomIdentifier);
    started.eventBus.publish(roomEntered);
    const turnBegan = new TurnBegan();
    started.eventBus.publish(turnBegan);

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
    const started = startDealer(store);
    const roomEntered = new RoomEntered("monster", roomIdentifier);
    started.eventBus.publish(roomEntered);
    const killed = new MonsterKilled("Skeleton", roomIdentifier, 8, 4);
    started.eventBus.publish(killed);

    expect(savedMonster(store)).toEqual({ monster: null });
  });

  it("is saved as none when the hero walks away", () => {
    const store = new MemoryStore();
    const started = startDealer(store);
    const roomEntered = new RoomEntered("monster", roomIdentifier);
    started.eventBus.publish(roomEntered);
    const moved = new HeroMoved(
      "hero",
      roomIdentifier,
      "main-staircase",
      "step",
    );
    started.eventBus.publish(moved);

    expect(savedMonster(store)).toEqual({ monster: null });
  });
});
