import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../board/dungeon-board.ts";
import { dungeonLayout } from "../board/dungeon-layout.ts";
import { MonsterDeck } from "../cards/monster-deck.ts";
import { MonsterFight } from "../combat/monster-fight.ts";
import { DungeonSession } from "../dungeon-session.ts";
import { FairDie } from "./die.ts";
import { drawPlayOverlay } from "../test-support/draw-play-overlay.ts";
import {
  EVENT_OVERLAY_DRAWN,
  type OverlayDrawnDetail,
} from "../rendering/overlay-drawn.ts";
import { createPiece } from "../pieces/piece.ts";
import { FixedDie, MemoryDoorStore } from "./secret-door-search-fixture.ts";

describe("secret door search", () => {
  it("does not let a failed search be rolled again after a reload", () => {
    const secret = dungeonBoard.connections.find((connection) => {
      return connection.kind === "secretDoor";
    });
    expect(secret === undefined).toBe(false);
    if (secret === undefined) {
      return;
    }

    const store = new MemoryDoorStore();
    const hero = createPiece("hero", "hero", secret.fromSpaceIdentifier);
    const first = new DungeonSession(dungeonBoard, dungeonLayout, hero, {
      die: new FixedDie(6),
      characterClass: "hero",
      doorStore: store,
    });
    drawPlayOverlay(
      first,
      dungeonBoard,
      dungeonLayout,
      new MonsterDeck([]),
      new MonsterFight("hero", new FairDie()),
    );
    first.searchForSecretDoor({
      fromSpaceIdentifier: secret.fromSpaceIdentifier,
      toSpaceIdentifier: secret.toSpaceIdentifier,
    });

    const reloaded = new DungeonSession(dungeonBoard, dungeonLayout, hero, {
      die: new FixedDie(1),
      characterClass: "hero",
      doorStore: store,
    });
    const drawn: OverlayDrawnDetail[] = [];
    reloaded.addEventListener(EVENT_OVERLAY_DRAWN, (event) => {
      if (event instanceof CustomEvent) {
        drawn.push(event.detail);
      }
    });
    drawPlayOverlay(
      reloaded,
      dungeonBoard,
      dungeonLayout,
      new MonsterDeck([]),
      new MonsterFight("hero", new FairDie()),
    );
    reloaded.beginNextTurn();

    expect(drawn.length).toBe(2);
    const loadedTurn = drawn[0];
    const nextTurn = drawn[1];
    if (loadedTurn === undefined || nextTurn === undefined) {
      return;
    }
    expect(loadedTurn.turnHasEnded).toBe(true);
    expect(loadedTurn.secretDoorsToSearch.length).toBe(0);
    expect(nextTurn.turnHasEnded).toBe(false);
    expect(nextTurn.secretDoorsToSearch.length > 0).toBe(true);
  });
});
