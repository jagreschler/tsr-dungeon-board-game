import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { SpaceQuery } from "../../src/queries/space-query.ts";
import { RetreatHeroToCorridorListener } from "../../src/event-handlers/retreat-hero-to-corridor-listener.ts";
import { HeroLightlyWounded } from "../../src/events/hero-lightly-wounded.ts";
import { FairDie } from "../../src/models/die.ts";
import { SpacesAHeroCanMoveToQuery } from "../../src/queries/spaces-a-hero-can-move-to-query.ts";
import {
  readBoardPositionsFromStore,
  writeBoardPositionsToStore,
} from "../../src/repositories/board-position-repository.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";
import { reachableMonsterRoom } from "../support/reachable-monster-room.ts";

describe("a light wound", () => {
  it("moves the hero to the nearest empty corridor", () => {
    const roomIdentifier = reachableMonsterRoom();
    const gameContext = buildGameContextForTest(new FairDie(), {
      board: dungeonBoard,
    });
    writeBoardPositionsToStore(gameContext.boardPositionStore, {
      hero: roomIdentifier,
    });
    const eventBus = gameContext.eventBus;
    const listener = new RetreatHeroToCorridorListener(gameContext);
    listener.listenForHeroLightlyWounded(eventBus, "hero", () => []);

    const wound = new HeroLightlyWounded("monster", roomIdentifier, 2, 5);
    eventBus.publish(wound);

    const positions = readBoardPositionsFromStore(gameContext.boardPositionStore);
    const destination = positions.hero ?? "";
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const space = spaceQuery.call(destination);
    expect(space?.kind).toBe("corridor");
    expect(isNearestEmptyCorridor(roomIdentifier, destination)).toBe(true);
  });
});

function isNearestEmptyCorridor(
  roomIdentifier: string,
  destinationIdentifier: string,
): boolean {
  const spacesAHeroCanMoveToQuery = new SpacesAHeroCanMoveToQuery(dungeonBoard);
  const steps = spacesAHeroCanMoveToQuery.call(roomIdentifier, [], [], []);
  const destinationSteps = steps.get(destinationIdentifier);
  if (destinationSteps === undefined) {
    return false;
  }
  for (const [identifier, stepCount] of steps) {
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const space = spaceQuery.call(identifier);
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
