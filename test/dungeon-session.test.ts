import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../src/board/dungeon-board.ts";
import { dungeonLayout } from "../src/board/dungeon-layout.ts";
import { findSpace } from "../src/board/find-space.ts";
import { isOccupiedLevel1Room } from "../src/board/is-occupied-level-1-room.ts";
import { DungeonSession } from "../src/dungeon-session.ts";
import { EVENT_HERO_MOVED, HeroMoved } from "../src/events/hero-moved.ts";
import { EVENT_PLAY_CHANGED } from "../src/events/play-changed.ts";
import {
  EVENT_ROOM_ENTERED,
  RoomEntered,
} from "../src/events/room-entered.ts";
import { listMoveStepCounts } from "../src/movement/list-spaces-a-hero-can-move-to.ts";
import { heroPiece } from "../src/pieces/hero-piece.ts";

function reachableSpace(wantOccupiedLevel1Room: boolean): string | undefined {
  const steps = listMoveStepCounts(
    dungeonBoard,
    heroPiece.spaceIdentifier,
    [],
    [],
    [],
  );
  for (const spaceIdentifier of steps.keys()) {
    const space = findSpace(dungeonBoard, spaceIdentifier);
    if (isOccupiedLevel1Room(space) === wantOccupiedLevel1Room) {
      return spaceIdentifier;
    }
  }
  return undefined;
}

describe("DungeonSession moveTo", () => {
  it("publishes HeroMoved and RoomEntered when the hero enters an occupied level 1 room", () => {
    const destination = reachableSpace(true);
    expect(destination === undefined).toBe(false);
    if (destination === undefined) {
      return;
    }

    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    const left: string[] = [];
    const entered: string[] = [];
    let playChanged = 0;
    session.addEventListener(EVENT_HERO_MOVED, (event) => {
      if ((event instanceof HeroMoved) === false) {
        return;
      }
      left.push(event.previousSpaceIdentifier);
    });
    session.addEventListener(EVENT_ROOM_ENTERED, (event) => {
      if ((event instanceof RoomEntered) === false) {
        return;
      }
      entered.push(event.spaceIdentifier);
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

  it("publishes HeroMoved and no RoomEntered when the landing is not an occupied level 1 room", () => {
    const destination = reachableSpace(false);
    expect(destination === undefined).toBe(false);
    if (destination === undefined) {
      return;
    }

    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    const left: string[] = [];
    let roomEntered = false;
    session.addEventListener(EVENT_HERO_MOVED, (event) => {
      if ((event instanceof HeroMoved) === false) {
        return;
      }
      left.push(event.previousSpaceIdentifier);
    });
    session.addEventListener(EVENT_ROOM_ENTERED, () => {
      roomEntered = true;
    });

    session.moveTo(destination);

    expect(left).toEqual([heroPiece.spaceIdentifier]);
    expect(roomEntered).toBe(false);
  });
});
