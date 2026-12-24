import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../../src/catalogs/dungeon-layout.ts";
import { EVENT_BOARD_DRAWING } from "../../src/events/board-drawing.ts";
import { EVENT_BOARD_DRAWN, BoardDrawn } from "../../src/events/board-drawn.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { heroPiece } from "../../src/models/hero-piece.ts";
import { placeBoard } from "../../src/rendering/place-board.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("placeBoard", () => {
  it("dispatches BoardDrawing, then BoardDrawn once the board is on the page", () => {
    const host = document.createElement("main");
    document.body.append(host);
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    const eventBus = session.gameContext.eventBus;
    const names: string[] = [];
    let parentAtDrawn: ParentNode | null = null;
    let boardMissingAtDrawing = false;

    eventBus.addEventListener(EVENT_BOARD_DRAWING, () => {
      names.push(EVENT_BOARD_DRAWING);
      boardMissingAtDrawing = host.querySelector(".dungeon-board") === null;
    });
    eventBus.addEventListener(EVENT_BOARD_DRAWN, (event) => {
      names.push(EVENT_BOARD_DRAWN);
      if ((event instanceof BoardDrawn) === false) {
        return;
      }
      parentAtDrawn = event.svg.parentElement;
    });

    placeBoard(host, session);

    expect(names).toEqual([EVENT_BOARD_DRAWING, EVENT_BOARD_DRAWN]);
    expect(boardMissingAtDrawing).toBe(true);
    expect(parentAtDrawn).toBe(host);
  });
});
