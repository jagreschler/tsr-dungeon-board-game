import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { findSpace } from "../../src/board/find-space.ts";
import { ClearedRooms } from "../../src/models/cleared-rooms.ts";
import { SafeSpaceFinder } from "../../src/combat/safe-space-finder.ts";
import { HeroRelocationListener } from "../../src/event-handlers/hero-relocation-listener.ts";
import { HeroLightlyWounded } from "../../src/events/hero-lightly-wounded.ts";
import { listMoveStepCounts } from "../../src/movement/list-spaces-a-hero-can-move-to.ts";
import { SecretDoorDiscoveries } from "../../src/secret-doors/secret-door-discoveries.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { reachableMonsterRoom } from "../../src/test-support/reachable-monster-room.ts";

describe("a light wound", () => {
  it("moves the hero to the nearest empty corridor", () => {
    const roomIdentifier = reachableMonsterRoom();
    let heroSpace = roomIdentifier;
    let destination = "";
    const events = new EventTarget();
    const gameContext = buildGameContextForTest();
    const clearedRooms = new ClearedRooms(gameContext);
    const safeSpaceFinder = new SafeSpaceFinder(
      dungeonBoard,
      SecretDoorDiscoveries.open("hero", gameContext),
      clearedRooms,
      () => heroSpace,
    );
    const listener = new HeroRelocationListener(
      safeSpaceFinder,
      (spaceIdentifier) => {
        destination = spaceIdentifier;
        heroSpace = spaceIdentifier;
      },
      events,
    );
    listener.listenForHeroRelocationEvents();

    events.dispatchEvent(
      new HeroLightlyWounded("monster", roomIdentifier, 2, 5),
    );

    const space = findSpace(dungeonBoard, destination);
    expect(space?.kind).toBe("corridor");
    expect(isNearestEmptyCorridor(roomIdentifier, destination)).toBe(true);
  });
});

function isNearestEmptyCorridor(
  roomIdentifier: string,
  destinationIdentifier: string,
): boolean {
  const steps = listMoveStepCounts(dungeonBoard, roomIdentifier, [], [], []);
  const destinationSteps = steps.get(destinationIdentifier);
  if (destinationSteps === undefined) {
    return false;
  }
  for (const [identifier, stepCount] of steps) {
    const space = findSpace(dungeonBoard, identifier);
    if (space === undefined || space.kind !== "corridor") {
      continue;
    }
    if (stepCount < destinationSteps) {
      return false;
    }
    if (stepCount === destinationSteps && destinationIdentifier > identifier) {
      return false;
    }
  }
  return true;
}
