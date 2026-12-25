import { afterEach, describe, expect, it } from "vitest";
import { DebugMode } from "../src/debug-tools/debug-mode.ts";
import type { Deck } from "../src/models/deck.ts";
import type { TreasureCard } from "../src/models/treasure-card.ts";
import { openDungeon } from "../src/open-dungeon.ts";

afterEach(() => {
  window.localStorage.clear();
});

function drawAll(deck: Deck<TreasureCard>): TreasureCard[] {
  const drawn: TreasureCard[] = [];
  let card = deck.draw();
  while (card !== undefined) {
    drawn.push(card);
    card = deck.draw();
  }
  return drawn;
}

describe("the dungeon", () => {
  it("opens with the saved treasure decks from localStorage", () => {
    window.localStorage.clear();
    const savedDecks = {
      1: [
        { name: "Sack of Gold", gold: 250 },
        { name: "Sack of Gold", gold: 250 },
        { name: "Magic Sword", gold: 500 },
      ],
      2: [{ name: "Silver Ring", gold: 2000 }],
      3: [{ name: "Gold Cup", gold: 2500 }],
      4: [{ name: "Huge Emerald", gold: 5000 }],
      5: [{ name: "Huge Ruby", gold: 8000 }],
      6: [{ name: "Huge Diamond", gold: 10000 }],
    };
    window.localStorage.setItem(
      "dungeon.treasure-decks",
      JSON.stringify(savedDecks),
    );
    const debugMode = new DebugMode("");
    const session = openDungeon(debugMode);
    const treasureDecks = session.gameContext.treasureDecks;

    expect(drawAll(treasureDecks[1])).toEqual(savedDecks[1]);
    expect(drawAll(treasureDecks[2])).toEqual(savedDecks[2]);
    expect(drawAll(treasureDecks[3])).toEqual(savedDecks[3]);
    expect(drawAll(treasureDecks[4])).toEqual(savedDecks[4]);
    expect(drawAll(treasureDecks[5])).toEqual(savedDecks[5]);
    expect(drawAll(treasureDecks[6])).toEqual(savedDecks[6]);
  });
});
