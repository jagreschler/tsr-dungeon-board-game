import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../../src/catalogs/dungeon-layout.ts";
import type { TreasureDecks } from "../../src/catalogs/treasure-decks.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { createPiece } from "../../src/factories/piece-factory.ts";
import { Deck } from "../../src/models/deck.ts";
import type { TreasureCard } from "../../src/models/treasure-card.ts";
import { monsterDecksWithLevel1 } from "../support/build-game-context-for-test.ts";
import { drawPlayOverlay } from "../support/draw-play-overlay.ts";
import {
  meetingFaces,
  numberForClass,
  ScriptedDie,
} from "../support/monster-fight-fixture.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("clicking the treasure card", () => {
  it("closes the overlay after a room kill", () => {
    const treasure: TreasureCard = { name: "Sack of Gold", gold: 750 };
    const empty = new Deck<TreasureCard>([]);
    const treasureDecks: TreasureDecks = {
      1: new Deck<TreasureCard>([treasure]),
      2: empty,
      3: empty,
      4: empty,
      5: empty,
      6: empty,
    };
    const monsterName = "Giant Rats";
    const faces = meetingFaces(numberForClass(monsterName, "hero"));
    const die = new ScriptedDie([faces[0], faces[1]]);
    const monsterDeck = new Deck([monsterName]);
    const hero = createPiece("hero", "hero", "corridor-1196-1020");
    const session = new DungeonSession(dungeonBoard, dungeonLayout, hero, {
      monsterDecks: monsterDecksWithLevel1(monsterDeck),
      treasureDecks,
      die,
    });
    const svg = drawPlayOverlay(
      session,
      dungeonBoard,
      dungeonLayout,
      monsterDeck,
    );
    document.body.append(svg);

    session.moveTo("room-level-01-caramel-06");
    const skip = document.querySelector("[data-skip-clip]");
    if (skip instanceof HTMLElement) {
      skip.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    }
    const roll = document.querySelector("[data-roll-attack]");
    expect(roll instanceof HTMLButtonElement).toBe(true);
    if (roll instanceof HTMLButtonElement) {
      roll.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    }

    const overlay = document.querySelector("[data-treasure-card-overlay]");
    expect(overlay instanceof HTMLElement).toBe(true);
    if ((overlay instanceof HTMLElement) === false) {
      return;
    }
    const card = overlay.querySelector("[data-treasure-card]");
    expect(card instanceof HTMLElement).toBe(true);
    if ((card instanceof HTMLElement) === false) {
      return;
    }
    card.click();

    expect(document.querySelector("[data-treasure-card-overlay]") === null).toBe(
      true,
    );
  });
});
