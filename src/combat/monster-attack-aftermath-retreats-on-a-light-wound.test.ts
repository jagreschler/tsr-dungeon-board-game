import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../board/dungeon-board.ts";
import { findSpace } from "../board/find-space.ts";
import { DroppedTreasure } from "../cards/dropped-treasure.ts";
import { HeroTreasure } from "../cards/hero-treasure.ts";
import { listMoveStepCounts } from "../movement/list-spaces-a-hero-can-move-to.ts";
import { PlayerSecretDoors } from "../secret-doors/player-secret-doors.ts";
import { reachableMonsterRoom } from "../test-support/reachable-monster-room.ts";
import { Turn } from "../turns/turn.ts";
import { ClearedRooms } from "./cleared-rooms.ts";
import { MonsterAttackAftermath } from "./monster-attack-aftermath.ts";
import {
  EVENT_MONSTER_ATTACKED,
  type MonsterAttackDetail,
} from "../events/monster-attack-detail.ts";
import { MONSTER_ATTACK_LIGHT_WOUND } from "./monster-attack-result.ts";

describe("monster attack aftermath", () => {
  it("moves the hero to the nearest empty corridor after a light wound", () => {
    const roomIdentifier = reachableMonsterRoom();
    let heroSpace = roomIdentifier;
    let landing = "";
    const events = new EventTarget();
    const aftermath = new MonsterAttackAftermath({
      board: dungeonBoard,
      secretDoors: PlayerSecretDoors.open("hero"),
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
    aftermath.listen();

    const detail: MonsterAttackDetail = {
      monsterName: "monster",
      spaceIdentifier: roomIdentifier,
      heroTotal: 2,
      total: 5,
      result: MONSTER_ATTACK_LIGHT_WOUND,
    };
    events.dispatchEvent(
      new CustomEvent<MonsterAttackDetail>(EVENT_MONSTER_ATTACKED, {
        detail,
      }),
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
