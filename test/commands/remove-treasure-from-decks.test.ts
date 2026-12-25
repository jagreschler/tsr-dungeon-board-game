import { describe, expect, it } from "vitest";
import type { TreasureDecks } from "../../src/catalogs/treasure-decks.ts";
import { RemoveTreasureFromDecks } from "../../src/commands/remove-treasure-from-decks.ts";
import { Deck } from "../../src/models/deck.ts";
import { FairDie } from "../../src/models/die.ts";
import { HeroTreasure } from "../../src/models/hero-treasure.ts";
import type { TreasureCard } from "../../src/models/treasure-card.ts";
import { DroppedTreasure } from "../../src/repositories/dropped-treasure.ts";
import { MemoryStore } from "../../src/repositories/memory-store.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";

const magicSword: TreasureCard = { name: "Magic Sword", gold: 500 };
const sackOfGold: TreasureCard = { name: "Sack of Gold", gold: 250 };
const otherSack: TreasureCard = { name: "Sack of Gold", gold: 1000 };

function emptyDecks(): TreasureDecks {
  return {
    1: new Deck<TreasureCard>([]),
    2: new Deck<TreasureCard>([]),
    3: new Deck<TreasureCard>([]),
    4: new Deck<TreasureCard>([]),
    5: new Deck<TreasureCard>([]),
    6: new Deck<TreasureCard>([]),
  };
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

describe("RemoveTreasureFromDecks", () => {
  it("takes a held card out of the deck", () => {
    const heroTreasure = new HeroTreasure();
    heroTreasure.receive({ name: "Magic Sword", gold: 500 });
    const treasureDecks = emptyDecks();
    treasureDecks[1] = new Deck([magicSword, sackOfGold]);
    const gameContext = buildGameContextForTest(new FairDie(), {
      heroTreasure,
      treasureDecks,
    });
    const removeTreasureFromDecksCommand = new RemoveTreasureFromDecks(
      gameContext,
    );
    removeTreasureFromDecksCommand.call();

    expect(drawAll(treasureDecks[1])).toEqual([sackOfGold]);
  });

  it("takes a dropped card out of the deck", () => {
    const droppedTreasure = new DroppedTreasure(new MemoryStore());
    droppedTreasure.place("gold-room", [{ name: "Sack of Gold", gold: 1000 }]);
    const treasureDecks = emptyDecks();
    treasureDecks[1] = new Deck([otherSack, magicSword]);
    const gameContext = buildGameContextForTest(new FairDie(), {
      droppedTreasure,
      treasureDecks,
    });
    const removeTreasureFromDecksCommand = new RemoveTreasureFromDecks(
      gameContext,
    );
    removeTreasureFromDecksCommand.call();

    expect(drawAll(treasureDecks[1])).toEqual([magicSword]);
  });

  it("leaves the other copy when the hero holds one of two identical cards", () => {
    const heroTreasure = new HeroTreasure();
    heroTreasure.receive({ name: "Sack of Gold", gold: 250 });
    const firstCopy: TreasureCard = { name: "Sack of Gold", gold: 250 };
    const secondCopy: TreasureCard = { name: "Sack of Gold", gold: 250 };
    const treasureDecks = emptyDecks();
    treasureDecks[1] = new Deck([firstCopy, secondCopy]);
    const gameContext = buildGameContextForTest(new FairDie(), {
      heroTreasure,
      treasureDecks,
    });
    const removeTreasureFromDecksCommand = new RemoveTreasureFromDecks(
      gameContext,
    );
    removeTreasureFromDecksCommand.call();

    expect(drawAll(treasureDecks[1])).toEqual([secondCopy]);
  });

  it("removes a card that is in level 1 and level 2 only from level 1", () => {
    const heroTreasure = new HeroTreasure();
    heroTreasure.receive({ name: "Sack of Gold", gold: 500 });
    const level1Copy: TreasureCard = { name: "Sack of Gold", gold: 500 };
    const level2Copy: TreasureCard = { name: "Sack of Gold", gold: 500 };
    const treasureDecks = emptyDecks();
    treasureDecks[1] = new Deck([level1Copy, magicSword]);
    treasureDecks[2] = new Deck([level2Copy]);
    const gameContext = buildGameContextForTest(new FairDie(), {
      heroTreasure,
      treasureDecks,
    });
    const removeTreasureFromDecksCommand = new RemoveTreasureFromDecks(
      gameContext,
    );
    removeTreasureFromDecksCommand.call();

    expect(drawAll(treasureDecks[1])).toEqual([magicSword]);
    expect(drawAll(treasureDecks[2])).toEqual([level2Copy]);
  });

  it("changes nothing when a held card is in no deck", () => {
    const heroTreasure = new HeroTreasure();
    heroTreasure.receive({ name: "Huge Diamond", gold: 10000 });
    const treasureDecks = emptyDecks();
    treasureDecks[1] = new Deck([magicSword, sackOfGold]);
    const gameContext = buildGameContextForTest(new FairDie(), {
      heroTreasure,
      treasureDecks,
    });
    const removeTreasureFromDecksCommand = new RemoveTreasureFromDecks(
      gameContext,
    );
    removeTreasureFromDecksCommand.call();

    expect(drawAll(treasureDecks[1])).toEqual([magicSword, sackOfGold]);
  });
});
