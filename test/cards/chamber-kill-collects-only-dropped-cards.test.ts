import { describe, expect, it } from "vitest";
import type { Board } from "../../src/board/board.ts";
import { createRoom, createSpace } from "../../src/board/space.ts";
import type { TreasureDecks } from "../../src/catalogs/treasure-decks.ts";
import { TreasureDrop } from "../../src/commands/treasure-drop.ts";
import { DiscoverNewTreasureListener } from "../../src/event-handlers/discover-new-treasure-listener.ts";
import { ReclaimDroppedTreasureListener } from "../../src/event-handlers/reclaim-dropped-treasure-listener.ts";
import { TreasureDropListener } from "../../src/event-handlers/treasure-drop-listener.ts";
import { HeroLightlyWounded } from "../../src/events/hero-lightly-wounded.ts";
import { MonsterKilled } from "../../src/events/monster-killed.ts";
import { Deck } from "../../src/models/deck.ts";
import { FairDie } from "../../src/models/die.ts";
import { HeroTreasure } from "../../src/models/hero-treasure.ts";
import type { TreasureCard } from "../../src/models/treasure-card.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";

const chamberIdentifier = "deep-chamber";

function board(): Board {
  return {
    spaces: [
      createRoom("green-room", 2),
      createSpace(chamberIdentifier, "chamber"),
    ],
    connections: [],
  };
}

function holds(hero: HeroTreasure, card: TreasureCard): boolean {
  const held = hero.heldCards();
  for (const candidate of held) {
    if (candidate === card) {
      return true;
    }
  }
  return false;
}

describe("dropped treasure in a chamber", () => {
  it("comes back on a chamber kill without a treasure draw", () => {
    const cheap = { name: "Secret Door Card", gold: 0 };
    const low = { name: "Sack of Gold", gold: 250 };
    const rich = { name: "Silver Ring", gold: 2000 };
    const stillInDeck = { name: "Silver Cup", gold: 1000 };
    const hero = new HeroTreasure();
    hero.receive(rich);
    hero.receive(cheap);
    hero.receive(low);
    const goldBefore = hero.goldTotal();
    const level2 = new Deck<TreasureCard>([stillInDeck]);
    const empty = new Deck<TreasureCard>([]);
    const decks: TreasureDecks = {
      1: empty,
      2: level2,
      3: empty,
      4: empty,
      5: empty,
      6: empty,
    };
    const gameContext = buildGameContextForTest(new FairDie(), {
      board: board(),
      treasureDecks: decks,
      heroTreasure: hero,
    });
    const dropped = gameContext.droppedTreasure;
    const events = new EventTarget();
    const treasureDrop = new TreasureDrop(hero, dropped, events);
    const listener = new TreasureDropListener(treasureDrop, events);
    listener.listenForHeroHarmEvents();
    events.dispatchEvent(
      new HeroLightlyWounded("Goblins", chamberIdentifier, 2, 5),
    );

    const afterDrop = hero.heldCards();
    expect(afterDrop.length).toBe(2);
    expect(holds(hero, cheap)).toBe(false);
    expect(hero.goldTotal()).toBe(goldBefore);

    const reclaimDroppedTreasureListener = new ReclaimDroppedTreasureListener(
      gameContext,
    );
    reclaimDroppedTreasureListener.listenForMonsterKilled();
    const discoverNewTreasureListener = new DiscoverNewTreasureListener(
      gameContext,
    );
    discoverNewTreasureListener.listenForMonsterKilled();
    const killed = new MonsterKilled("Goblins", chamberIdentifier, 8, 4);
    const eventBus = gameContext.eventBus;
    eventBus.publish(killed);

    const held = hero.heldCards();
    expect(held.length).toBe(3);
    expect(holds(hero, cheap)).toBe(true);
    expect(holds(hero, stillInDeck)).toBe(false);
    expect(hero.goldTotal()).toBe(goldBefore);
    expect(level2.draw()).toBe(stillInDeck);
  });
});
