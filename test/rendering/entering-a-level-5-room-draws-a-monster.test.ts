import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../../src/catalogs/dungeon-layout.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { listen } from "../../src/events/listen.ts";
import { MonsterCardDrawn } from "../../src/events/monster-card-drawn.ts";
import { createPiece } from "../../src/factories/piece-factory.ts";
import { Deck } from "../../src/models/deck.ts";
import { drawPlayOverlay } from "../support/draw-play-overlay.ts";
import { monsterDecksWithLevel1 } from "../support/build-game-context-for-test.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("a Level 5 room", () => {
  it("draws a Level 5 monster card when the hero enters", () => {
    const level5Deck = new Deck(["Vampire"]);
    const monsterDecks = monsterDecksWithLevel1(new Deck([]));
    monsterDecks[5] = level5Deck;
    const hero = createPiece("hero", "hero", "corridor-1827-174");
    const session = new DungeonSession(dungeonBoard, dungeonLayout, hero, {
      monsterDecks,
    });
    const eventBus = session.gameContext.eventBus;
    const drawn: string[] = [];
    listen(eventBus, MonsterCardDrawn, (event) => {
      drawn.push(event.monsterName);
    });
    const svg = drawPlayOverlay(
      session,
      dungeonBoard,
      dungeonLayout,
      new Deck([]),
    );
    document.body.append(svg);

    session.moveTo("room-level-05-red-02");

    expect(drawn).toEqual(["Vampire"]);
  });
});
