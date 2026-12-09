import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { dungeonLayout } from "../../src/board/dungeon-layout.ts";
import { HeroAttackMonster } from "../../src/combat/hero-attack-monster.ts";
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

function stepBesideSecretDoor(session: DungeonSession): string | undefined {
  const heroTurnState = session.heroTurnState();
  for (const spaceIdentifier of heroTurnState.spacesHeroCanMoveTo) {
    if (secretDoorsFrom(spaceIdentifier).length > 0) {
      return spaceIdentifier;
    }
  }
  return undefined;
}

function stepOnto(svg: SVGSVGElement, spaceIdentifier: string): void {
  const highlight = svg.querySelector(
    `[data-move-highlight='${spaceIdentifier}']`,
  );
  highlight?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
}

describe("a step beside a secret door", () => {
  it("ends the turn when the door is still unfound", () => {
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    const destination = stepBesideSecretDoor(session);
    expect(destination === undefined).toBe(false);
    if (destination === undefined) {
      return;
    }
    const svg = show(session);

    stepOnto(svg, destination);

    const heroTurnState = session.heroTurnState();
    expect(heroTurnState.piece.spaceIdentifier).toBe(destination);
    expect(heroTurnState.turnHasEnded).toBe(true);
    expect(svg.querySelector("[data-move-highlight]") === null).toBe(true);
  });

  it("leaves the turn open when that door is already found", () => {
    const scout = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    const destination = stepBesideSecretDoor(scout);
    expect(destination === undefined).toBe(false);
    if (destination === undefined) {
      return;
    }
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece, {
      foundSecretDoors: secretDoorsFrom(destination),
    });
    const svg = show(session);

    stepOnto(svg, destination);

    const heroTurnState = session.heroTurnState();
    expect(heroTurnState.piece.spaceIdentifier).toBe(destination);
    expect(heroTurnState.turnHasEnded).toBe(false);
    expect(svg.querySelector("[data-move-highlight]") === null).toBe(false);
  });
});
