import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { dungeonLayout } from "../../src/board/dungeon-layout.ts";
import { HeroAttackMonster } from "../../src/commands/hero-attack-monster.ts";
import { Deck } from "../../src/models/deck.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";
import { drawPlayOverlay } from "../support/draw-play-overlay.ts";
import { EVENT_OVERLAY_DRAWN, OverlayDrawn } from "../../src/events/overlay-drawn.ts";
import { createPiece } from "../../src/models/piece.ts";
import { FixedDie, MemoryDoorStore } from "../support/secret-door-search-fixture.ts";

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
    const firstDie = new FixedDie(6);
    const first = new DungeonSession(dungeonBoard, dungeonLayout, hero, {
      die: firstDie,
      characterClass: "hero",
      doorStore: store,
    });
    const firstGameContext = buildGameContextForTest();
    const firstFight = new HeroAttackMonster(firstGameContext);
    drawPlayOverlay(
      first,
      dungeonBoard,
      dungeonLayout,
      new Deck([]),
      firstFight,
    );
    first.searchForSecretDoor({
      fromSpaceIdentifier: secret.fromSpaceIdentifier,
      toSpaceIdentifier: secret.toSpaceIdentifier,
    });

    const reloadedDie = new FixedDie(1);
    const reloaded = new DungeonSession(dungeonBoard, dungeonLayout, hero, {
      die: reloadedDie,
      characterClass: "hero",
      doorStore: store,
    });
    const drawn: OverlayDrawn[] = [];
    const eventBus = reloaded.gameContext.eventBus;
    eventBus.addEventListener(EVENT_OVERLAY_DRAWN, (event) => {
      if ((event instanceof OverlayDrawn) === false) {
        return;
      }
      drawn.push(event);
    });
    const reloadedGameContext = buildGameContextForTest();
    const reloadedFight = new HeroAttackMonster(reloadedGameContext);
    drawPlayOverlay(
      reloaded,
      dungeonBoard,
      dungeonLayout,
      new Deck([]),
      reloadedFight,
    );

    const loadedTurn = reloaded.heroTurnState();
    expect(loadedTurn.turnHasEnded).toBe(true);
    expect(drawn.length).toBe(1);
    const loadedOverlay = drawn[0];
    if (loadedOverlay === undefined) {
      return;
    }
    expect(loadedOverlay.secretDoorsToSearch.length).toBe(0);

    reloaded.beginNextTurn();

    const nextTurn = reloaded.heroTurnState();
    expect(nextTurn.turnHasEnded).toBe(false);
    expect(drawn.length).toBe(2);
    const nextOverlay = drawn[1];
    if (nextOverlay === undefined) {
      return;
    }
    expect(nextOverlay.secretDoorsToSearch.length > 0).toBe(true);
  });
});
