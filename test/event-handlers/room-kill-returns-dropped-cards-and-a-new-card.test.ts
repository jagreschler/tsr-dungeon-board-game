import { describe, expect, it } from "vitest";
import type { Board } from "../../src/board/board.ts";
import { createRoom } from "../../src/board/space.ts";
import type { TreasureDecks } from "../../src/catalogs/treasure-decks.ts";
import { DiscoverNewTreasureListener } from "../../src/event-handlers/discover-new-treasure-listener.ts";
import { ReclaimDroppedTreasureListener } from "../../src/event-handlers/reclaim-dropped-treasure-listener.ts";
import { MonsterKilled } from "../../src/events/monster-killed.ts";
import {
  EVENT_TREASURE_FOUND,
  TreasureFound,
} from "../../src/events/treasure-found.ts";
import {
  EVENT_TREASURE_RECLAIMED,
  TreasureReclaimed,
} from "../../src/events/treasure-reclaimed.ts";
import { Deck } from "../../src/models/deck.ts";
import { HeroTreasure } from "../../src/models/hero-treasure.ts";
import type { TreasureCard } from "../../src/models/treasure-card.ts";
import { FairDie } from "../../src/secret-doors/die.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";

const roomIdentifier = "green-room";

function holds(hero: HeroTreasure, card: TreasureCard): boolean {
  const held = hero.heldCards();
  for (const candidate of held) {
    if (candidate === card) {
      return true;
    }
  }
  return false;
}

describe("a room kill with dropped cards", () => {
  it("gives those cards and the new card back, and publishes both events", () => {
    const cheap = { name: "Secret Door Card", gold: 0 };
    const low = { name: "Sack of Gold", gold: 250 };
    const kept = { name: "Silver Ring", gold: 2000 };
    const drawn = { name: "Silver Cup", gold: 1000 };
    const hero = new HeroTreasure();
    hero.receive(kept);
    const level2 = new Deck<TreasureCard>([drawn]);
    const empty = new Deck<TreasureCard>([]);
    const decks: TreasureDecks = {
      1: empty,
      2: level2,
      3: empty,
      4: empty,
      5: empty,
      6: empty,
    };
    const board: Board = {
      spaces: [createRoom(roomIdentifier, 2)],
      connections: [],
    };
    const gameContext = buildGameContextForTest(new FairDie(), {
      board,
      treasureDecks: decks,
      heroTreasure: hero,
    });
    const dropped = gameContext.droppedTreasure;
    dropped.dropTreasure(roomIdentifier, [cheap, low]);
    const eventBus = gameContext.eventBus;
    const published: string[] = [];
    const reclaimedNames: string[] = [];
    let foundName = "";
    eventBus.addEventListener(EVENT_TREASURE_RECLAIMED, (event) => {
      published.push(EVENT_TREASURE_RECLAIMED);
      if ((event instanceof TreasureReclaimed) === false) {
        return;
      }
      for (const card of event.cards) {
        reclaimedNames.push(card.name);
      }
    });
    eventBus.addEventListener(EVENT_TREASURE_FOUND, (event) => {
      published.push(EVENT_TREASURE_FOUND);
      if ((event instanceof TreasureFound) === false) {
        return;
      }
      foundName = event.name;
    });
    const reclaimDroppedTreasureListener = new ReclaimDroppedTreasureListener(
      gameContext,
    );
    reclaimDroppedTreasureListener.listenForMonsterKilled();
    const discoverNewTreasureListener = new DiscoverNewTreasureListener(
      gameContext,
    );
    discoverNewTreasureListener.listenForMonsterKilled();
    const killed = new MonsterKilled("Goblins", roomIdentifier, 8, 4);
    eventBus.publish(killed);

    const held = hero.heldCards();
    expect(held.length).toBe(4);
    expect(holds(hero, kept)).toBe(true);
    expect(holds(hero, cheap)).toBe(true);
    expect(holds(hero, low)).toBe(true);
    expect(holds(hero, drawn)).toBe(true);
    expect(hero.goldTotal()).toBe(kept.gold + cheap.gold + low.gold + drawn.gold);
    expect(published.includes(EVENT_TREASURE_RECLAIMED)).toBe(true);
    expect(published.includes(EVENT_TREASURE_FOUND)).toBe(true);
    expect(reclaimedNames.includes(drawn.name)).toBe(false);
    expect(reclaimedNames.includes(cheap.name)).toBe(true);
    expect(reclaimedNames.includes(low.name)).toBe(true);
    expect(foundName).toBe(drawn.name);
  });
});
