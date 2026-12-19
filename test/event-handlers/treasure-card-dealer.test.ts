import { describe, expect, it } from "vitest";
import type { Board } from "../../src/models/board.ts";
import { createRoom, createSpace } from "../../src/factories/space-factory.ts";
import type { TreasureDecks } from "../../src/catalogs/treasure-decks.ts";
import type { GameContext } from "../../src/contexts/game-context.ts";
import { DiscoverNewTreasureListener } from "../../src/event-handlers/discover-new-treasure-listener.ts";
import { ReclaimDroppedTreasureListener } from "../../src/event-handlers/reclaim-dropped-treasure-listener.ts";
import type { EventBus } from "../../src/events/event-bus.ts";
import { MonsterKilled } from "../../src/events/monster-killed.ts";
import {
  EVENT_TREASURE_FOUND,
  TreasureFound,
} from "../../src/events/treasure-found.ts";
import { Deck } from "../../src/models/deck.ts";
import { FairDie } from "../../src/models/die.ts";
import { HeroTreasure } from "../../src/models/hero-treasure.ts";
import type { TreasureCard } from "../../src/models/treasure-card.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";

const roomIdentifier = "green-room";
const chamberIdentifier = "deep-chamber";

function board(): Board {
  return {
    spaces: [
      createRoom(roomIdentifier, 2),
      createSpace(chamberIdentifier, "chamber"),
    ],
    connections: [],
  };
}

function orderedDecks(): {
  level1: Deck<TreasureCard>;
  level2: Deck<TreasureCard>;
  decks: TreasureDecks;
} {
  const level1 = new Deck<TreasureCard>([{ name: "Magic Sword", gold: 500 }]);
  const level2 = new Deck<TreasureCard>([
    { name: "Sack of Gold", gold: 750 },
    { name: "Silver Ring", gold: 2000 },
  ]);
  const empty = new Deck<TreasureCard>([]);
  const decks: TreasureDecks = {
    1: level1,
    2: level2,
    3: empty,
    4: empty,
    5: empty,
    6: empty,
  };
  return { level1, level2, decks };
}

function kill(eventBus: EventBus, spaceIdentifier: string): void {
  const killed = new MonsterKilled("Goblins", spaceIdentifier, 8, 4);
  eventBus.publish(killed);
}

function hearKills(gameContext: GameContext): EventBus {
  const reclaimDroppedTreasureListener = new ReclaimDroppedTreasureListener(
    gameContext,
  );
  reclaimDroppedTreasureListener.listenForMonsterKilled();
  const discoverNewTreasureListener = new DiscoverNewTreasureListener(
    gameContext,
  );
  discoverNewTreasureListener.listenForMonsterKilled();
  const eventBus = gameContext.eventBus;
  return eventBus;
}

function contextFor(
  hero: HeroTreasure,
  decks: TreasureDecks,
): GameContext {
  const gameContext = buildGameContextForTest(new FairDie(), {
    board: board(),
    treasureDecks: decks,
    heroTreasure: hero,
  });
  return gameContext;
}

describe("dealing a treasure card", () => {
  it("gives the hero a card from that room's level and adds its gold", () => {
    const ordered = orderedDecks();
    const hero = new HeroTreasure();
    const gameContext = contextFor(hero, ordered.decks);
    const eventBus = hearKills(gameContext);
    const foundNames: string[] = [];
    eventBus.addEventListener(EVENT_TREASURE_FOUND, (event) => {
      if ((event instanceof TreasureFound) === false) {
        return;
      }
      foundNames.push(event.name);
    });

    kill(eventBus, roomIdentifier);

    const held = hero.heldCards();
    const card = held[0];
    const untouched = ordered.level1.draw();
    expect(held.length).toBe(1);
    expect(card === undefined).toBe(false);
    if (card !== undefined) {
      expect(card.name).toBe("Sack of Gold");
      expect(card.gold).toBe(750);
    }
    expect(hero.goldTotal()).toBe(750);
    expect(foundNames).toEqual(["Sack of Gold"]);
    expect(untouched === undefined).toBe(false);
    if (untouched !== undefined) {
      expect(untouched.name).toBe("Magic Sword");
    }
  });

  it("gives nothing when the kill is in a chamber", () => {
    const ordered = orderedDecks();
    const hero = new HeroTreasure();
    const gameContext = contextFor(hero, ordered.decks);
    const eventBus = hearKills(gameContext);
    const foundNames: string[] = [];
    eventBus.addEventListener(EVENT_TREASURE_FOUND, (event) => {
      if ((event instanceof TreasureFound) === false) {
        return;
      }
      foundNames.push(event.name);
    });

    kill(eventBus, chamberIdentifier);

    const remaining = ordered.level2.draw();
    const held = hero.heldCards();
    expect(held.length).toBe(0);
    expect(hero.goldTotal()).toBe(0);
    expect(foundNames.length).toBe(0);
    expect(remaining === undefined).toBe(false);
    if (remaining !== undefined) {
      expect(remaining.name).toBe("Sack of Gold");
    }
  });

  it("takes each drawn card out of that level's deck", () => {
    const ordered = orderedDecks();
    const hero = new HeroTreasure();
    const gameContext = contextFor(hero, ordered.decks);
    const eventBus = hearKills(gameContext);

    kill(eventBus, roomIdentifier);
    kill(eventBus, roomIdentifier);

    const held = hero.heldCards();
    const first = held[0];
    const second = held[1];
    expect(held.length).toBe(2);
    expect(first === undefined).toBe(false);
    expect(second === undefined).toBe(false);
    if (first !== undefined) {
      expect(first.name).toBe("Sack of Gold");
    }
    if (second !== undefined) {
      expect(second.name).toBe("Silver Ring");
    }
    expect(hero.goldTotal()).toBe(2750);
    expect(ordered.level2.draw()).toBe(undefined);
  });
});
