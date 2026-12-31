import { describe, expect, it } from "vitest";
import { createMonsterDecks } from "../../src/factories/monster-decks-factory.ts";

describe("the Level 2 monster deck", () => {
  it("holds the eight Level 2 monster cards", () => {
    const monsterDecks = createMonsterDecks();
    const level2Deck = monsterDecks[2];
    const cards = [...level2Deck.availableCards()].sort();

    expect(cards).toEqual([
      "Cage Trap",
      "Evil Hero",
      "Ghouls",
      "Ghouls",
      "Giant Lizard",
      "Giant Spider",
      "Giant Spider",
      "Hobgoblins",
    ]);
    expect(cards.length).toBe(8);
  });
});
