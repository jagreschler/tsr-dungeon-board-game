import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { dungeonLayout } from "../../src/board/dungeon-layout.ts";
import { HeroAttackMonster } from "../../src/combat/hero-attack-monster.ts";
import { DebugMode } from "../../src/debug-tools/debug-mode.ts";
import { DebugOverlayListener } from "../../src/debug-tools/debug-overlay-listener.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { Deck } from "../../src/models/deck.ts";
import type { SecretDoor } from "../../src/movement/list-neighbor-spaces-a-hero-can-step-to.ts";
import { heroPiece } from "../../src/pieces/hero-piece.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { drawPlayOverlay } from "../../src/test-support/draw-play-overlay.ts";

afterEach(() => {
  document.body.replaceChildren();
});

function show(session: DungeonSession): SVGSVGElement {
  new DebugOverlayListener(
    new DebugMode("?debug&debugOptions=steps"),
  ).listenForOverlayDrawn(session);
  const gameContext = buildGameContextForTest();
  const fight = new HeroAttackMonster(gameContext);
  return drawPlayOverlay(
    session,
    dungeonBoard,
    dungeonLayout,
    new Deck([]),
    fight,
  );
}

describe("debug step labels", () => {
  it("prints no step numbers after the turn ends", () => {
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    const svg = show(session);
    const destination = highlightBesideSecretDoor(svg);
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

function highlightBesideSecretDoor(svg: SVGSVGElement): string | undefined {
  const highlights = svg.querySelectorAll("[data-move-highlight]");
  for (const highlight of highlights) {
    const spaceIdentifier = highlight.getAttribute("data-move-highlight");
    if (spaceIdentifier === null) {
      continue;
    }
    if (secretDoorsFrom(spaceIdentifier).length > 0) {
      return spaceIdentifier;
    }
  }
  return undefined;
}

function secretDoorsFrom(spaceIdentifier: string): SecretDoor[] {
  const doors: SecretDoor[] = [];
  for (const connection of dungeonBoard.connections) {
    if (connection.kind !== "secretDoor") {
      continue;
    }
    if (connection.fromSpaceIdentifier !== spaceIdentifier) {
      continue;
    }
    const door: SecretDoor = {
      fromSpaceIdentifier: connection.fromSpaceIdentifier,
      toSpaceIdentifier: connection.toSpaceIdentifier,
    };
    doors.push(door);
  }
  return doors;
}
