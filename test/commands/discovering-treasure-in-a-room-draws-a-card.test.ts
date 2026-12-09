import { describe, expect, it } from "vitest";
import type { Board } from "../../src/board/board.ts";
import { createRoom } from "../../src/board/space.ts";
import type { TreasureDecks } from "../../src/catalogs/treasure-decks.ts";
import { DiscoverNewTreasure } from "../../src/commands/discover-new-treasure.ts";
import { listen } from "../../src/events/listen.ts";
import { TreasureFound } from "../../src/events/treasure-found.ts";
import { Deck } from "../../src/models/deck.ts";
import { HeroTreasure } from "../../src/models/hero-treasure.ts";
import type { TreasureCard } from "../../src/models/treasure-card.ts";
import { FairDie } from "../../src/secret-doors/die.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";

const roomIdentifier = "green-room";

describe("discovering treasure in a room", () => {
  it("draws one card from that level and publishes TreasureFound", () => {
    const drawn = { name: "Sack of Gold", gold: 750 };
    const board: Board = {
      spaces: [createRoom(roomIdentifier, 2)],
      connections: [],
    };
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
    const hero = new HeroTreasure();
    const gameContext = buildGameContextForTest(new FairDie(), {
      board,
      treasureDecks: decks,
      heroTreasure: hero,
    });
    const eventBus = gameContext.eventBus;
    const published: string[] = [];
    listen(eventBus, TreasureFound, (event) => {
      published.push(event.name);
    });
    const discoverNewTreasureCommand = new DiscoverNewTreasure(gameContext);
    discoverNewTreasureCommand.execute(roomIdentifier);

    const held = hero.heldCards();
    expect(held.length).toBe(1);
    expect(published).toEqual([drawn.name]);
    expect(hero.goldTotal()).toBe(drawn.gold);
  });
});
