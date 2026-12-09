import { describe, expect, it } from "vitest";
import type { Board } from "../../src/board/board.ts";
import { createRoom } from "../../src/board/space.ts";
import type { TreasureDecks } from "../../src/catalogs/treasure-decks.ts";
import { DiscoverNewTreasureListener } from "../../src/event-handlers/discover-new-treasure-listener.ts";
import { MonsterKilled } from "../../src/events/monster-killed.ts";
import { Deck } from "../../src/models/deck.ts";
import { HeroTreasure } from "../../src/models/hero-treasure.ts";
import type { TreasureCard } from "../../src/models/treasure-card.ts";
import { FairDie } from "../../src/secret-doors/die.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";

describe("a killed room monster", () => {
  it("deals that room's treasure card only when the handler hears the kill", () => {
    const roomIdentifier = "green-room";
    const board: Board = {
      spaces: [createRoom(roomIdentifier, 2)],
      connections: [],
    };
    const level2 = new Deck<TreasureCard>([
      { name: "Sack of Gold", gold: 750 },
      { name: "Silver Ring", gold: 2000 },
    ]);
    const empty = new Deck<TreasureCard>([]);
    const decks: TreasureDecks = {
      1: empty,
      2: level2,
      3: empty,
      4: empty,
      5: empty,
      6: empty,
    };
    const hero = new HeroTreasure();
    const gameContext = buildGameContextForTest(new FairDie(), {
      board,
      treasureDecks: decks,
      heroTreasure: hero,
    });
    const eventBus = gameContext.eventBus;
    const killed = new MonsterKilled("Goblins", roomIdentifier, 8, 4);
    eventBus.publish(killed);

    const heldBefore = hero.heldCards();
    expect(heldBefore.length).toBe(0);

    const discoverNewTreasureListener = new DiscoverNewTreasureListener(
      gameContext,
    );
    discoverNewTreasureListener.listenForMonsterKilled();
    eventBus.publish(killed);

    const held = hero.heldCards();
    const card = held[0];
    expect(held.length).toBe(1);
    expect(card === undefined).toBe(false);
    if (card !== undefined) {
      expect(card.name).toBe("Sack of Gold");
      expect(card.gold).toBe(750);
    }
    expect(hero.goldTotal()).toBe(750);
  });
});
