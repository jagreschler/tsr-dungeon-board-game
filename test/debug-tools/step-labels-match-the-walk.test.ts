import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { dungeonLayout } from "../../src/board/dungeon-layout.ts";
import { HeroAttackMonster } from "../../src/combat/hero-attack-monster.ts";
import { DebugMode } from "../../src/debug-tools/debug-mode.ts";
import { DebugOverlayListener } from "../../src/debug-tools/debug-overlay-listener.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { Deck } from "../../src/models/deck.ts";
import type { SecretDoor } from "../../src/movement/list-neighbor-spaces-a-hero-can-step-to.ts";
import { createPiece } from "../../src/pieces/piece.ts";
import { heroPiece } from "../../src/pieces/hero-piece.ts";
import { listStepCounts } from "../../src/queries/list-spaces-a-hero-can-move-to.ts";
import { writeClearedRoomsToStore } from "../../src/repositories/cleared-room-repository.ts";
import { MemoryStore } from "../../src/repositories/memory-store.ts";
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

function expectLabels(
  svg: SVGSVGElement,
  stepCounts: ReadonlyMap<string, number>,
): void {
  for (const [spaceIdentifier, steps] of stepCounts) {
    const label = svg.querySelector(
      `[data-move-step-label='${spaceIdentifier}']`,
    );
    expect(label?.textContent).toBe(String(steps));
  }
  expect(svg.querySelectorAll("[data-move-step-label]").length).toBe(
    stepCounts.size,
  );
}

describe("debug step labels", () => {
  it("prints the step count of each space the hero can reach", () => {
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    const svg = show(session);

    const stepCounts = listStepCounts(
      dungeonBoard,
      heroPiece.spaceIdentifier,
      [],
      [],
      [],
    );
    expectLabels(svg, stepCounts);
  });

  it("counts a cleared room the same way the walk does", () => {
    const walk = roomThatChangesTheWalk();
    expect(walk === undefined).toBe(false);
    if (walk === undefined) {
      return;
    }
    const clearedRoomStore = new MemoryStore();
    writeClearedRoomsToStore(clearedRoomStore, [walk.roomIdentifier]);
    const piece = createPiece("hero", "hero", walk.fromSpaceIdentifier);
    const session = new DungeonSession(dungeonBoard, dungeonLayout, piece, {
      clearedRoomStore,
    });
    const svg = show(session);

    const stepCounts = listStepCounts(
      dungeonBoard,
      walk.fromSpaceIdentifier,
      [],
      [],
      [walk.roomIdentifier],
    );
    expectLabels(svg, stepCounts);
  });

  it("uses a found secret door the same way the walk does", () => {
    const door = secretDoorThatChangesTheWalk();
    expect(door === undefined).toBe(false);
    if (door === undefined) {
      return;
    }
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece, {
      foundSecretDoors: [door],
    });
    const svg = show(session);

    const stepCounts = listStepCounts(
      dungeonBoard,
      heroPiece.spaceIdentifier,
      [door],
      [],
      [],
    );
    expectLabels(svg, stepCounts);
  });
});

function roomThatChangesTheWalk():
  | { fromSpaceIdentifier: string; roomIdentifier: string }
  | undefined {
  for (const space of dungeonBoard.spaces) {
    if (space.kind !== "room") {
      continue;
    }
    const fromSpaceIdentifier = corridorBeside(space.identifier);
    if (fromSpaceIdentifier === undefined) {
      continue;
    }
    const blocked = listStepCounts(dungeonBoard, fromSpaceIdentifier);
    const open = listStepCounts(
      dungeonBoard,
      fromSpaceIdentifier,
      [],
      [],
      [space.identifier],
    );
    if (countsDiffer(blocked, open) === true) {
      return { fromSpaceIdentifier, roomIdentifier: space.identifier };
    }
  }
  return undefined;
}

function corridorBeside(roomIdentifier: string): string | undefined {
  for (const connection of dungeonBoard.connections) {
    if (connection.kind !== "door") {
      continue;
    }
    if (connection.fromSpaceIdentifier !== roomIdentifier) {
      continue;
    }
    return connection.toSpaceIdentifier;
  }
  return undefined;
}

function countsDiffer(
  left: ReadonlyMap<string, number>,
  right: ReadonlyMap<string, number>,
): boolean {
  if (left.size !== right.size) {
    return true;
  }
  for (const [spaceIdentifier, steps] of left) {
    if (right.get(spaceIdentifier) !== steps) {
      return true;
    }
  }
  return false;
}

function secretDoorThatChangesTheWalk(): SecretDoor | undefined {
  const blocked = listStepCounts(dungeonBoard, heroPiece.spaceIdentifier);
  for (const connection of dungeonBoard.connections) {
    if (connection.kind !== "secretDoor") {
      continue;
    }
    const door: SecretDoor = {
      fromSpaceIdentifier: connection.fromSpaceIdentifier,
      toSpaceIdentifier: connection.toSpaceIdentifier,
    };
    const open = listStepCounts(dungeonBoard, heroPiece.spaceIdentifier, [
      door,
    ]);
    if (open.size !== blocked.size) {
      return door;
    }
  }
  return undefined;
}
