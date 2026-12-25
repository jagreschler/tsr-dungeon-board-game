import { afterEach, describe, expect, it } from "vitest";
import { DebugMode } from "../src/debug-tools/debug-mode.ts";
import type { TreasureCard } from "../src/models/treasure-card.ts";
import { openDungeon } from "../src/open-dungeon.ts";

afterEach(() => {
  window.localStorage.clear();
});

function drawAll(deck: { draw(): TreasureCard | undefined }): TreasureCard[] {
  const drawn: TreasureCard[] = [];
  let card = deck.draw();
  while (card !== undefined) {
    drawn.push(card);
    card = deck.draw();
  }
  return drawn;
}

function holdsCard(
  cards: readonly TreasureCard[],
  name: string,
  gold: number,
): boolean {
  for (const card of cards) {
    if (card.name === name && card.gold === gold) {
      return true;
    }
  }
  return false;
}

describe("the dungeon", () => {
  it("opens without treasure that is already held or dropped", () => {
    window.localStorage.clear();
    window.localStorage.setItem(
      "dungeon.hero-treasure",
      JSON.stringify({
        cards: [{ name: "Magic Sword", gold: 500 }],
      }),
    );
    window.localStorage.setItem(
      "dungeon.dropped-treasure",
      JSON.stringify({
        rooms: {
          "gold-room": [{ name: "Sack of Gold", gold: 1000 }],
        },
      }),
    );
    const debugMode = new DebugMode("");
    const session = openDungeon(debugMode);
    const treasureDecks = session.gameContext.treasureDecks;
    const level1Deck = treasureDecks[1];
    const drawn = drawAll(level1Deck);

    expect(drawn.length).toBe(7);
    expect(holdsCard(drawn, "Magic Sword", 500)).toBe(false);
    expect(holdsCard(drawn, "Sack of Gold", 1000)).toBe(false);
  });
});
