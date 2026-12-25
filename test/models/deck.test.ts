import { describe, expect, it } from "vitest";
import {
  LEVEL_1_MONSTER_NAMES,
  shuffledLevel1MonsterDeck,
} from "../../src/catalogs/level-1-monster-deck.ts";
import { Deck } from "../../src/models/deck.ts";

describe("Deck", () => {
  it("draws the top card and can put it on the bottom", () => {
    const deck = new Deck(["Goblins", "Skeleton", "Hobgoblins"]);

    expect(deck.draw()).toBe("Goblins");
    deck.putOnBottom("Goblins");
    expect(deck.draw()).toBe("Skeleton");
    expect(deck.draw()).toBe("Hobgoblins");
    expect(deck.draw()).toBe("Goblins");
    expect(deck.draw()).toBe(undefined);
  });

  it("shuffles with an injected random source", () => {
    const deck = new Deck(["A", "B", "C"]);
    const floats = [0, 0];
    deck.shuffle({
      nextFloat: () => floats.shift() ?? 0,
    });

    expect(deck.draw()).toBe("B");
    expect(deck.draw()).toBe("C");
    expect(deck.draw()).toBe("A");
  });

  it("removes one Giant Rats and leaves the other", () => {
    const deck = new Deck(["Giant Rats", "Giant Rats"]);

    expect(deck.remove("Giant Rats")).toBe(true);
    expect(deck.draw()).toBe("Giant Rats");
    expect(deck.draw()).toBe(undefined);
  });

  it("finds the first match and leaves the deck unchanged", () => {
    const deck = new Deck(["Goblins", "Skeleton", "Goblins"]);

    expect(deck.find((card) => card === "Goblins")).toBe("Goblins");
    expect(deck.draw()).toBe("Goblins");
    expect(deck.draw()).toBe("Skeleton");
    expect(deck.draw()).toBe("Goblins");
  });

  it("returns undefined when find matches nothing", () => {
    const deck = new Deck(["Goblins", "Skeleton"]);

    expect(deck.find((card) => card === "Hobgoblins")).toBe(undefined);
    expect(deck.draw()).toBe("Goblins");
  });

  it("builds the 1981 Level 1 deck of 7 cards", () => {
    expect(LEVEL_1_MONSTER_NAMES).toEqual([
      "Giant Lizard",
      "Giant Rats",
      "Giant Rats",
      "Goblins",
      "Goblins",
      "Hobgoblins",
      "Skeleton",
    ]);

    const deck = shuffledLevel1MonsterDeck({
      nextFloat: () => 0.999,
    });
    const drawn: string[] = [];
    for (let index = 0; index < 7; index += 1) {
      const name = deck.draw();
      if (name !== undefined) {
        drawn.push(name);
      }
    }

    expect(drawn).toEqual(LEVEL_1_MONSTER_NAMES);
  });
});
