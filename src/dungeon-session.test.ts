import { describe, expect, it } from "vitest";
import { dungeonBoard } from "./board/dungeon-board.ts";
import { dungeonLayout } from "./board/dungeon-layout.ts";
import { findSpace } from "./board/find-space.ts";
import { isOccupiedLevel1Room } from "./board/is-occupied-level-1-room.ts";
import {
  EVENT_ROOM_ENTERED,
  roomEnteredDetail,
} from "./events/room-entered.ts";
import { EVENT_PLAY_CHANGED } from "./events/play-changed.ts";
import { DungeonSession } from "./dungeon-session.ts";
import { listMoveStepCounts } from "./movement/list-spaces-a-hero-can-move-to.ts";
import { EVENT_SPACE_LEFT, spaceLeftDetail } from "./events/space-left.ts";
import { heroPiece } from "./pieces/hero-piece.ts";

function reachableSpace(wantMonsterRoom: boolean): string | undefined {
  const steps = listMoveStepCounts(
    dungeonBoard,
    heroPiece.spaceIdentifier,
    [],
    [],
    [],
  );
  for (const spaceIdentifier of steps.keys()) {
    const space = findSpace(dungeonBoard, spaceIdentifier);
    if (isOccupiedLevel1Room(space) === wantMonsterRoom) {
      return spaceIdentifier;
    }
  }
  return undefined;
}

describe("DungeonSession moveTo", () => {
  it("publishes SpaceLeft and RoomEntered when the hero enters a monster room", () => {
    const destination = reachableSpace(true);
    expect(destination === undefined).toBe(false);
    if (destination === undefined) {
      return;
    }

    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    const left: string[] = [];
    const entered: string[] = [];
    let playChanged = 0;
    session.addEventListener(EVENT_SPACE_LEFT, (event) => {
      const detail = spaceLeftDetail(event);
      if (detail !== undefined) {
        left.push(detail.spaceIdentifier);
      }
    });
    session.addEventListener(EVENT_ROOM_ENTERED, (event) => {
      const detail = roomEnteredDetail(event);
      if (detail !== undefined) {
        entered.push(detail.spaceIdentifier);
      }
    });
    session.addEventListener(EVENT_PLAY_CHANGED, () => {
      playChanged += 1;
    });

    session.moveTo(destination);

    const play = session.play();
    expect(left).toEqual([heroPiece.spaceIdentifier]);
    expect(entered).toEqual([destination]);
    expect(playChanged).toBe(1);
    expect(play.piece.spaceIdentifier).toBe(destination);
  });

  it("publishes SpaceLeft and no RoomEntered when the landing is not a monster room", () => {
    const destination = reachableSpace(false);
    expect(destination === undefined).toBe(false);
    if (destination === undefined) {
      return;
    }

    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    const left: string[] = [];
    let roomEntered = false;
    session.addEventListener(EVENT_SPACE_LEFT, (event) => {
      const detail = spaceLeftDetail(event);
      if (detail !== undefined) {
        left.push(detail.spaceIdentifier);
      }
    });
    session.addEventListener(EVENT_ROOM_ENTERED, () => {
      roomEntered = true;
    });

    session.moveTo(destination);

    expect(left).toEqual([heroPiece.spaceIdentifier]);
    expect(roomEntered).toBe(false);
  });
});
