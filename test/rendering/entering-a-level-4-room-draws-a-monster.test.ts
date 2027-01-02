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

describe("a Level 4 room", () => {
  it("draws a Level 4 monster card when the hero enters", () => {
    const level4Deck = new Deck(["Giant"]);
    const monsterDecks = monsterDecksWithLevel1(new Deck([]));
    monsterDecks[4] = level4Deck;
    const hero = createPiece("hero", "hero", "corridor-988-153");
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

    session.moveTo("room-level-04-purple-02");

    expect(drawn).toEqual(["Giant"]);
  });
});
