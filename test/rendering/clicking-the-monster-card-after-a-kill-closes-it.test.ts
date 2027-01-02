import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../../src/catalogs/dungeon-layout.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { createPiece } from "../../src/factories/piece-factory.ts";
import { Deck } from "../../src/models/deck.ts";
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

function enterGiantRatsRoom(die: ScriptedDie): void {
  const monsterName = "Giant Rats";
  const monsterDeck = new Deck([monsterName]);
  const hero = createPiece("hero", "hero", "corridor-1196-1020");
  const session = new DungeonSession(dungeonBoard, dungeonLayout, hero, {
    monsterDecks: monsterDecksWithLevel1(monsterDeck),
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
}

describe("clicking the monster card after a kill", () => {
  it("closes the overlay", () => {
    const faces = meetingFaces(numberForClass("Giant Rats", "hero"));
    enterGiantRatsRoom(new ScriptedDie([faces[0], faces[1]]));
    const roll = document.querySelector("[data-roll-attack]");
    expect(roll instanceof HTMLButtonElement).toBe(true);
    if (roll instanceof HTMLButtonElement) {
      roll.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    }

    const treasure = document.querySelector("[data-treasure-card-overlay]");
    if (treasure instanceof HTMLElement) {
      treasure.click();
    }

    const overlay = document.querySelector("[data-monster-card-overlay]");
    expect(overlay instanceof HTMLElement).toBe(true);
    if ((overlay instanceof HTMLElement) === false) {
      return;
    }
    overlay.click();

    expect(document.querySelector("[data-monster-card-overlay]") === null).toBe(
      true,
    );
  });
});
