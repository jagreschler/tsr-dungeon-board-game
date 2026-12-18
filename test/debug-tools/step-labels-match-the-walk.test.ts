import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { dungeonLayout } from "../../src/board/dungeon-layout.ts";
import { HeroAttackMonster } from "../../src/commands/hero-attack-monster.ts";
import { DebugMode } from "../../src/debug-tools/debug-mode.ts";
import { DebugOverlayListener } from "../../src/debug-tools/debug-overlay-listener.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { Deck } from "../../src/models/deck.ts";
import { heroPiece } from "../../src/models/hero-piece.ts";
import { SpacesAHeroCanMoveToQuery } from "../../src/queries/spaces-a-hero-can-move-to-query.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { drawPlayOverlay } from "../../src/test-support/draw-play-overlay.ts";

afterEach(() => {
  document.body.replaceChildren();
});

function show(session: DungeonSession): SVGSVGElement {
  new DebugOverlayListener(
    new DebugMode("?debug&debugOptions=steps"),
  ).listenForOverlayDrawn(session);
  const fight = new HeroAttackMonster(buildGameContextForTest());
  return drawPlayOverlay(
    session,
    dungeonBoard,
    dungeonLayout,
    new Deck([]),
    fight,
  );
}

describe("debug step labels", () => {
  it("prints the same step numbers as the hero's walk", () => {
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    const svg = show(session);
    const spacesAHeroCanMoveToQuery = new SpacesAHeroCanMoveToQuery(
      dungeonBoard,
    );
    const stepCounts = spacesAHeroCanMoveToQuery.call(
      heroPiece.spaceIdentifier,
    );

    for (const [spaceIdentifier, steps] of stepCounts) {
      const label = svg.querySelector(
        `[data-move-step-label='${spaceIdentifier}']`,
      );
      expect(label?.textContent).toBe(String(steps));
    }
    expect(svg.querySelectorAll("[data-move-step-label]").length).toBe(
      stepCounts.size,
    );
  });

  it("prints nothing after the turn ends", () => {
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    const svg = show(session);
    const destination = stepBesideSecretDoor(session);
    expect(destination === undefined).toBe(false);
    if (destination === undefined) {
      return;
    }

    svg
      .querySelector(`[data-move-highlight='${destination}']`)
      ?.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    expect(svg.querySelectorAll("[data-move-step-label]").length).toBe(0);
  });
});

function stepBesideSecretDoor(session: DungeonSession): string | undefined {
  const heroTurnState = session.heroTurnState();
  const spaces = heroTurnState.spacesHeroCanMoveTo;
  for (const spaceIdentifier of spaces) {
    for (const connection of dungeonBoard.connections) {
      if (connection.kind !== "secretDoor") {
        continue;
      }
      if (connection.fromSpaceIdentifier === spaceIdentifier) {
        return spaceIdentifier;
      }
    }
  }
  return undefined;
}
