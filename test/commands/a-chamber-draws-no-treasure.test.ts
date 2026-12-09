import { describe, expect, it } from "vitest";
import type { Board } from "../../src/board/board.ts";
import { createSpace } from "../../src/board/space.ts";
import type { TreasureDecks } from "../../src/catalogs/treasure-decks.ts";
import { DiscoverNewTreasure } from "../../src/commands/discover-new-treasure.ts";
import { listen } from "../../src/events/listen.ts";
import {
  EVENT_TREASURE_FOUND,
  TreasureFound,
} from "../../src/events/treasure-found.ts";
import { Deck } from "../../src/models/deck.ts";
import { HeroTreasure } from "../../src/models/hero-treasure.ts";
import type { TreasureCard } from "../../src/models/treasure-card.ts";
import { FairDie } from "../../src/secret-doors/die.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";

const chamberIdentifier = "deep-chamber";

describe("a chamber", () => {
  it("draws no treasure", () => {
    const card = { name: "Sack of Gold", gold: 250 };
    const board: Board = {
      spaces: [createSpace(chamberIdentifier, "chamber")],
      connections: [],
    };
    const level1 = new Deck<TreasureCard>([card]);
    const empty = new Deck<TreasureCard>([]);
    const decks: TreasureDecks = {
      1: level1,
      2: empty,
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
    listen(eventBus, TreasureFound, () => {
      published.push(EVENT_TREASURE_FOUND);
    });
    const discoverNewTreasureCommand = new DiscoverNewTreasure(gameContext);
    discoverNewTreasureCommand.execute(chamberIdentifier);

    const held = hero.heldCards();
    expect(held.length).toBe(0);
    expect(published.length).toBe(0);
    const stillThere = level1.draw();
    expect(stillThere).toBe(card);
  });
});
