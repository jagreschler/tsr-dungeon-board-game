import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { dungeonLayout } from "../../src/board/dungeon-layout.ts";
import { HeroAttackMonster } from "../../src/commands/hero-attack-monster.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { Deck } from "../../src/models/deck.ts";
import { createPiece } from "../../src/models/piece.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { drawPlayOverlay } from "../../src/test-support/draw-play-overlay.ts";
import { FixedDie } from "../../src/test-support/secret-door-search-fixture.ts";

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

function secretDoorFromSpace(): string | undefined {
  const secret = dungeonBoard.connections.find((connection) => {
    return connection.kind === "secretDoor";
  });
  return secret?.fromSpaceIdentifier;
}

function stepOntoSecretDoor(session: DungeonSession): string | undefined {
  const heroTurnState = session.heroTurnState();
  for (const spaceIdentifier of heroTurnState.spacesHeroCanMoveTo) {
    const beside = dungeonBoard.connections.some((connection) => {
      return (
        connection.kind === "secretDoor" &&
        connection.fromSpaceIdentifier === spaceIdentifier
      );
    });
    if (beside === true) {
      return spaceIdentifier;
    }
  }
  return undefined;
}

describe("the board redraws when the turn changes", () => {
  it("clears the glow after a step beside an unfound secret door", () => {
    const session = new DungeonSession(dungeonBoard, dungeonLayout, createPiece(
      "hero",
      "hero",
      "main-staircase",
    ));
    const svg = show(session);
    const destination = stepOntoSecretDoor(session);
    expect(destination === undefined).toBe(false);
    if (destination === undefined) {
      return;
    }

    svg
      .querySelector(`[data-move-highlight='${destination}']`)
      ?.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    expect(svg.querySelector("[data-move-highlight]") === null).toBe(true);
  });

  it("clears the glow after a failed secret door search", () => {
    const spaceIdentifier = secretDoorFromSpace();
    expect(spaceIdentifier === undefined).toBe(false);
    if (spaceIdentifier === undefined) {
      return;
    }
    const session = new DungeonSession(
      dungeonBoard,
      dungeonLayout,
      createPiece("hero", "hero", spaceIdentifier),
      { die: new FixedDie(6), characterClass: "hero" },
    );
    const svg = show(session);
    const heroTurnState = session.heroTurnState();
    const door = heroTurnState.secretDoorsToSearch[0];
    expect(door === undefined).toBe(false);
    expect(svg.querySelector("[data-move-highlight]") === null).toBe(false);
    if (door === undefined) {
      return;
    }

    session.searchForSecretDoor(door);

    expect(svg.querySelector("[data-move-highlight]") === null).toBe(true);
  });

  it("draws the glow again when the next turn begins", () => {
    const spaceIdentifier = secretDoorFromSpace();
    expect(spaceIdentifier === undefined).toBe(false);
    if (spaceIdentifier === undefined) {
      return;
    }
    const session = new DungeonSession(
      dungeonBoard,
      dungeonLayout,
      createPiece("hero", "hero", spaceIdentifier),
      { die: new FixedDie(6), characterClass: "hero" },
    );
    const svg = show(session);
    const door = session.heroTurnState().secretDoorsToSearch[0];
    expect(door === undefined).toBe(false);
    if (door === undefined) {
      return;
    }
    session.searchForSecretDoor(door);
    expect(svg.querySelector("[data-move-highlight]") === null).toBe(true);

    session.beginNextTurn();

    expect(svg.querySelector("[data-move-highlight]") === null).toBe(false);
  });
});
