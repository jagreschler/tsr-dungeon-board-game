import { describe, expect, it } from "vitest";
import { createMonsterDecks } from "../../src/factories/monster-decks-factory.ts";

describe("the Level 6 monster deck", () => {
  it("holds the nine Level 6 monster cards", () => {
    const monsterDecks = createMonsterDecks();
    const level6Deck = monsterDecks[6];
    const cards = [...level6Deck.availableCards()].sort();

    expect(cards).toEqual([
      "Black Pudding",
      "Blue Dragon",
      "Blue Dragon",
      "Evil Wizard",
      "Evil Wizard",
      "Purple Worm",
      "Red Dragon",
      "Vampire",
      "Vampire",
    ]);
    expect(cards.length).toBe(9);
  });
});
