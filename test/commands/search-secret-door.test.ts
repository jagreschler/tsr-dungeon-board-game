import { describe, expect, it } from "vitest";
import { SearchSecretDoor } from "../../src/commands/search-secret-door.ts";
import { EVENT_SECRET_DOOR_FOUND, SecretDoorFound } from "../../src/events/secret-door-found.ts";
import {
  EVENT_SECRET_DOOR_SEARCH_FAILED,
  SecretDoorSearchFailed,
} from "../../src/events/secret-door-search-failed.ts";
import { FairDie } from "../../src/models/die.ts";
import type { SecretDoor } from "../../src/models/secret-door.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";
import {
  FixedDie,
  hallAndNook,
  SECRET_DOOR,
} from "../support/secret-door-search-fixture.ts";

describe("SearchSecretDoor", () => {
  it("finds the door, ends the turn, and publishes the roll", () => {
    const board = hallAndNook();
    const gameContext = buildGameContextForTest(new FairDie(), { board });
    const foundEvents: SecretDoorFound[] = [];
    const eventBus = gameContext.eventBus;
    eventBus.addEventListener(EVENT_SECRET_DOOR_FOUND, (event) => {
      if ((event instanceof SecretDoorFound) === false) {
        return;
      }
      foundEvents.push(event);
    });
    const searchSecretDoorCommand = new SearchSecretDoor(gameContext);

    const result = searchSecretDoorCommand.call({
      characterClass: "hero",
      die: new FixedDie(1),
      pieceIdentifier: "hero",
      spaceIdentifier: "hall",
      door: SECRET_DOOR,
    });

    expect(result === undefined).toBe(false);
    if (result === undefined) {
      return;
    }
    const published = foundEvents[0];
    expect(result.found).toBe(true);
    expect(gameContext.turn.ended).toBe(true);
    expect(gameContext.turn.searchedForSecretDoors).toBe(true);
    expect(foundEvents.length).toBe(1);
    expect(published === undefined).toBe(false);
    if (published === undefined) {
      return;
    }
    expect(published.roll).toBe(1);
  });

  it("publishes a miss and still ends the turn", () => {
    const board = hallAndNook();
    const gameContext = buildGameContextForTest(new FairDie(), { board });
    const missed: SecretDoorSearchFailed[] = [];
    const eventBus = gameContext.eventBus;
    eventBus.addEventListener(
      EVENT_SECRET_DOOR_SEARCH_FAILED,
      (event) => {
        if ((event instanceof SecretDoorSearchFailed) === false) {
          return;
        }
        missed.push(event);
      },
    );
    const searchSecretDoorCommand = new SearchSecretDoor(gameContext);

    const result = searchSecretDoorCommand.call({
      characterClass: "hero",
      die: new FixedDie(6),
      pieceIdentifier: "hero",
      spaceIdentifier: "hall",
      door: SECRET_DOOR,
    });

    expect(result === undefined).toBe(false);
    if (result === undefined) {
      return;
    }
    const published = missed[0];
    expect(result.found).toBe(false);
    expect(gameContext.turn.ended).toBe(true);
    expect(missed.length).toBe(1);
    expect(published === undefined).toBe(false);
    if (published === undefined) {
      return;
    }
    expect(published.roll).toBe(6);
  });

  it("does not roll a door that is not beside the piece", () => {
    const board = hallAndNook();
    const gameContext = buildGameContextForTest(new FairDie(), { board });
    const searchSecretDoorCommand = new SearchSecretDoor(gameContext);
    const otherDoor: SecretDoor = {
      fromSpaceIdentifier: "hall",
      toSpaceIdentifier: "cell",
    };

    const result = searchSecretDoorCommand.call({
      characterClass: "hero",
      die: new FixedDie(1),
      pieceIdentifier: "hero",
      spaceIdentifier: "hall",
      door: otherDoor,
    });

    expect(result).toBe(undefined);
    expect(gameContext.turn.ended).toBe(false);
    expect(gameContext.turn.searchedForSecretDoors).toBe(false);
  });
});
