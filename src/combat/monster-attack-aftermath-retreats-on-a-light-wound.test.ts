import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../board/dungeon-board.ts";
import { findSpace } from "../board/find-space.ts";
import { DroppedTreasure } from "../cards/dropped-treasure.ts";
import { HeroTreasure } from "../cards/hero-treasure.ts";
import { listMoveStepCounts } from "../movement/list-spaces-a-hero-can-move-to.ts";
import { SecretDoorDiscoveries } from "../secret-doors/secret-door-discoveries.ts";
import { reachableMonsterRoom } from "../test-support/reachable-monster-room.ts";
import { Turn } from "../turns/turn.ts";
import { ClearedRooms } from "./cleared-rooms.ts";
import { MonsterAttackAftermath } from "./monster-attack-aftermath.ts";
import { MonsterAttacked } from "../events/monster-attacked.ts";
import { MONSTER_ATTACK_LIGHT_WOUND } from "./monster-attack-result.ts";

describe("monster attack aftermath", () => {
  it("moves the hero to the nearest empty corridor after a light wound", () => {
    const roomIdentifier = reachableMonsterRoom();
    let heroSpace = roomIdentifier;
    let landing = "";
    const events = new EventTarget();
    const aftermath = new MonsterAttackAftermath({
      board: dungeonBoard,
      secretDoors: SecretDoorDiscoveries.open("hero"),
      turn: new Turn(events),
      clearedRooms: new ClearedRooms(),
      heroSpaceIdentifier: () => heroSpace,
      moveHero: (spaceIdentifier) => {
        landing = spaceIdentifier;
        heroSpace = spaceIdentifier;
      },
      heroTreasure: new HeroTreasure(),
      droppedTreasure: new DroppedTreasure(),
      events,
    });
    aftermath.listenForMonsterAttacked();

    events.dispatchEvent(
      new MonsterAttacked(
        "monster",
        roomIdentifier,
        2,
        5,
        MONSTER_ATTACK_LIGHT_WOUND,
      ),
    );

    const space = findSpace(dungeonBoard, landing);
    expect(space?.kind).toBe("corridor");
    expect(landingIsNearestEmptyCorridor(roomIdentifier, landing)).toBe(true);
  });
});

function landingIsNearestEmptyCorridor(
  roomIdentifier: string,
  landingIdentifier: string,
): boolean {
  const steps = listMoveStepCounts(dungeonBoard, roomIdentifier, [], [], []);
  const landingSteps = steps.get(landingIdentifier);
  if (landingSteps === undefined) {
    return false;
  }
  for (const [identifier, stepCount] of steps) {
    const space = findSpace(dungeonBoard, identifier);
    if (space === undefined || space.kind !== "corridor") {
      continue;
    }
    if (stepCount < landingSteps) {
      return false;
    }
    if (stepCount === landingSteps && landingIdentifier > identifier) {
      return false;
    }
  }
  return true;
}
