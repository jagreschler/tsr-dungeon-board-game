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
  ScriptedDie,
} from "../support/monster-fight-fixture.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("killing a Level 6 room monster", () => {
  it("gives the hero a Level 6 treasure card", () => {
    const treasure: TreasureCard = { name: "Huge Diamond", gold: 10000 };
    const empty = new Deck<TreasureCard>([]);
    const treasureDecks: TreasureDecks = {
      1: empty,
      2: empty,
      3: empty,
      4: empty,
      5: empty,
      6: new Deck<TreasureCard>([treasure]),
    };
    const faces = meetingFaces(12);
    const die = new ScriptedDie([faces[0], faces[1]]);
    const monsterDecks = monsterDecksWithLevel1(new Deck([]));
    monsterDecks[6] = new Deck(["Blue Dragon"]);
    const hero = createPiece("hero", "hero", "corridor-2095-751");
    const session = new DungeonSession(dungeonBoard, dungeonLayout, hero, {
      monsterDecks,
      treasureDecks,
      die,
    });
    const svg = drawPlayOverlay(
      session,
      dungeonBoard,
      dungeonLayout,
      new Deck([]),
    );
    document.body.append(svg);

    session.moveTo("room-level-06-blue-02");
    const skip = document.querySelector("[data-skip-clip]");
    if (skip instanceof HTMLElement) {
      skip.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    }
    const roll = document.querySelector("[data-roll-attack]");
    expect(roll instanceof HTMLButtonElement).toBe(true);
    if (roll instanceof HTMLButtonElement) {
      roll.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    }

    const held = session.heroTreasure.heldCards();
    expect(held).toEqual([treasure]);
  });
});
