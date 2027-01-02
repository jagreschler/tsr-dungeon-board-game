import { describe, expect, it } from "vitest";
import { createMonsterDecks } from "../../src/factories/monster-decks-factory.ts";

describe("the Level 5 monster deck", () => {
  it("holds the thirteen Level 5 monster cards", () => {
    const monsterDecks = createMonsterDecks();
    const level5Deck = monsterDecks[5];
    const cards = [...level5Deck.availableCards()].sort();

    expect(cards).toEqual([
      "Black Pudding",
      "Black Pudding",
      "Giant",
      "Giant",
      "Green Slime",
      "Green Slime",
      "Purple Worm",
      "Purple Worm",
      "Troll",
      "Troll",
      "Vampire",
      "Witch",
      "Witch",
    ]);
    expect(cards.length).toBe(13);
  });
});
