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

describe("a Cage Trap card", () => {
  it("rolls and cages the hero when Roll is clicked", () => {
    const die = new ScriptedDie([4]);
    const monsterDecks = monsterDecksWithLevel1(new Deck([]));
    monsterDecks[2] = new Deck(["Cage Trap"]);
    const hero = createPiece("hero", "hero", "corridor-336-520");
    const session = new DungeonSession(dungeonBoard, dungeonLayout, hero, {
      monsterDecks,
      die,
    });
    const svg = drawPlayOverlay(
      session,
      dungeonBoard,
      dungeonLayout,
      new Deck([]),
    );
    document.body.append(svg);

    session.moveTo("room-level-02-green-01");

    const image = document.querySelector("[data-monster-card] img");
    expect(image instanceof HTMLImageElement).toBe(true);
    if (image instanceof HTMLImageElement) {
      expect(image.getAttribute("src")).toContain("cards/cage-trap.jpg");
    }
    const roll = document.querySelector("[data-roll-attack]");
    expect(roll instanceof HTMLButtonElement).toBe(true);
    if (roll instanceof HTMLButtonElement) {
      roll.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    }

    const player = session.gameContext.player;
    expect(player.turnsToSkip).toBe(4);
  });
});
