import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../src/catalogs/dungeon-layout.ts";
import { SpaceQuery } from "../src/queries/space-query.ts";
import { OccupiedLevel1RoomQuery } from "../src/queries/occupied-level-1-room-query.ts";
import { DungeonSession } from "../src/dungeon-session.ts";
import { EVENT_HERO_MOVED, HeroMoved } from "../src/events/hero-moved.ts";
import {
  EVENT_ROOM_ENTERED,
  RoomEntered,
} from "../src/events/room-entered.ts";
import { SpacesAHeroCanMoveToQuery } from "../src/queries/spaces-a-hero-can-move-to-query.ts";
import { heroPiece } from "../src/models/hero-piece.ts";

function reachableSpace(wantOccupiedLevel1Room: boolean): string | undefined {
  const spacesAHeroCanMoveToQuery = new SpacesAHeroCanMoveToQuery(dungeonBoard);
  const steps = spacesAHeroCanMoveToQuery.call(
    heroPiece.spaceIdentifier,
    [],
    [],
    [],
  );
  for (const spaceIdentifier of steps.keys()) {
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const space = spaceQuery.call(spaceIdentifier);
    const occupiedLevel1RoomQuery = new OccupiedLevel1RoomQuery();
    if (occupiedLevel1RoomQuery.call(space) === wantOccupiedLevel1Room) {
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
    const eventBus = session.gameContext.eventBus;
    const left: string[] = [];
    const entered: string[] = [];
    eventBus.addEventListener(EVENT_HERO_MOVED, (event) => {
      if ((event instanceof HeroMoved) === false) {
        return;
      }
      left.push(event.previousSpaceIdentifier);
    });
    eventBus.addEventListener(EVENT_ROOM_ENTERED, (event) => {
      if ((event instanceof RoomEntered) === false) {
        return;
      }
      entered.push(event.spaceIdentifier);
    });
    session.moveTo(destination);

    const heroTurnState = session.heroTurnState();
    expect(left).toEqual([heroPiece.spaceIdentifier]);
    expect(entered).toEqual([destination]);
    expect(heroTurnState.piece.spaceIdentifier).toBe(destination);
  });

  it("publishes HeroMoved and no RoomEntered when the landing is not an occupied level 1 room", () => {
    const destination = reachableSpace(false);
    expect(destination === undefined).toBe(false);
    if (destination === undefined) {
      return;
    }

    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    const eventBus = session.gameContext.eventBus;
    const left: string[] = [];
    let roomEntered = false;
    eventBus.addEventListener(EVENT_HERO_MOVED, (event) => {
      if ((event instanceof HeroMoved) === false) {
        return;
      }
      left.push(event.previousSpaceIdentifier);
    });
    eventBus.addEventListener(EVENT_ROOM_ENTERED, () => {
      roomEntered = true;
    });

    session.moveTo(destination);

    expect(left).toEqual([heroPiece.spaceIdentifier]);
    expect(roomEntered).toBe(false);
  });
});
