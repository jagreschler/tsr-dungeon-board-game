import { describe, expect, it } from "vitest";
import { createMonsterDecks } from "../../src/factories/monster-decks-factory.ts";

describe("the Level 4 monster deck", () => {
  it("holds the twelve Level 4 monster cards", () => {
    const monsterDecks = createMonsterDecks();
    const level4Deck = monsterDecks[4];
    const cards = [...level4Deck.availableCards()].sort();

    expect(cards).toEqual([
      "Cage Trap",
      "Evil Superhero",
      "Evil Superhero",
      "Giant",
      "Giant Snake",
      "Green Slime",
      "Green Slime",
      "Mummy",
      "Mummy",
      "Troll",
      "Troll",
      "Werewolf",
    ]);
    expect(cards.length).toBe(12);
  });
});
