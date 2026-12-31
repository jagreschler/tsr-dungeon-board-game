import { describe, expect, it } from "vitest";
import { createMonsterDecks } from "../../src/factories/monster-decks-factory.ts";

describe("the Level 3 monster deck", () => {
  it("holds the ten Level 3 monster cards", () => {
    const monsterDecks = createMonsterDecks();
    const level3Deck = monsterDecks[3];
    const cards = [...level3Deck.availableCards()].sort();

    expect(cards).toEqual([
      "Evil Superhero",
      "Evil Superhero",
      "Gargoyle",
      "Giant Snake",
      "Giant Spider",
      "Mummy",
      "Ogre",
      "Ogre",
      "Werewolf",
      "Werewolf",
    ]);
    expect(cards.length).toBe(10);
  });
});
