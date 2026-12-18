import { describe, expect, it } from "vitest";
import type { Board } from "../../src/board/board.ts";
import { createRoom } from "../../src/board/space.ts";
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

const roomIdentifier = "green-room";

function board(): Board {
  return {
    spaces: [createRoom(roomIdentifier, 2)],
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

describe("dropped treasure", () => {
  it("comes back with the next room kill, plus that room's draw", () => {
    const cheap = { name: "Secret Door Card", gold: 0 };
    const low = { name: "Sack of Gold", gold: 250 };
    const rich = { name: "Silver Ring", gold: 2000 };
    const drawn = { name: "Silver Cup", gold: 1000 };
    const leftInDeck = { name: "Gold Ring", gold: 3000 };
    const hero = new HeroTreasure();
    hero.receive(low);
    hero.receive(cheap);
    hero.receive(rich);
    const goldBefore = hero.goldTotal();
    const heldBefore = hero.heldCards();
    const countBefore = heldBefore.length;
    const level2 = new Deck<TreasureCard>([drawn, leftInDeck]);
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
      new HeroLightlyWounded("Goblins", roomIdentifier, 2, 5),
    );

    const afterDrop = hero.heldCards();
    expect(afterDrop.length).toBe(countBefore - 1);
    expect(holds(hero, cheap)).toBe(false);

    const reclaimDroppedTreasureListener = new ReclaimDroppedTreasureListener(
      gameContext,
    );
    reclaimDroppedTreasureListener.listenForMonsterKilled();
    const discoverNewTreasureListener = new DiscoverNewTreasureListener(
      gameContext,
    );
    discoverNewTreasureListener.listenForMonsterKilled();
    const killed = new MonsterKilled("Goblins", roomIdentifier, 8, 4);
    const eventBus = gameContext.eventBus;
    eventBus.publish(killed);

    const afterKill = hero.heldCards();
    expect(afterKill.length).toBe(countBefore + 1);
    expect(holds(hero, cheap)).toBe(true);
    expect(holds(hero, drawn)).toBe(true);
    expect(holds(hero, leftInDeck)).toBe(false);
    expect(hero.goldTotal()).toBe(goldBefore + drawn.gold);
    expect(level2.draw()).toBe(leftInDeck);
  });
});
