import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../../src/catalogs/dungeon-layout.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { createPiece } from "../../src/factories/piece-factory.ts";
import { Deck } from "../../src/models/deck.ts";
import { monsterDecksWithLevel1 } from "../support/build-game-context-for-test.ts";
import { drawPlayOverlay } from "../support/draw-play-overlay.ts";
import { ScriptedDie } from "../support/monster-fight-fixture.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("clicking the monster card before rolling", () => {
  it("keeps the overlay and the Roll button", () => {
    const monsterDeck = new Deck(["Giant Rats"]);
    const hero = createPiece("hero", "hero", "corridor-1196-1020");
    const session = new DungeonSession(dungeonBoard, dungeonLayout, hero, {
      monsterDecks: monsterDecksWithLevel1(monsterDeck),
      die: new ScriptedDie([]),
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

    const overlay = document.querySelector("[data-monster-card-overlay]");
    expect(overlay instanceof HTMLElement).toBe(true);
    if ((overlay instanceof HTMLElement) === false) {
      return;
    }
    overlay.click();

    expect(document.querySelector("[data-monster-card-overlay]") === null).toBe(
      false,
    );
    const roll = document.querySelector("[data-roll-attack]");
    expect(roll instanceof HTMLButtonElement).toBe(true);
    if (roll instanceof HTMLButtonElement) {
      expect(roll.disabled).toBe(false);
    }
  });
});
