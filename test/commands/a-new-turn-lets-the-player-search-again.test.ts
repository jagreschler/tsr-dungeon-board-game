import { describe, expect, it } from "vitest";
import { BeginTurn } from "../../src/commands/begin-turn.ts";
import { SearchSecretDoor } from "../../src/commands/search-secret-door.ts";
import { FairDie } from "../../src/models/die.ts";
import { CanSearchSecretDoorQuery } from "../../src/queries/can-search-secret-door-query.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import {
  FixedDie,
  hallAndNook,
  MemoryDoorStore,
  SECRET_DOOR,
} from "../../src/test-support/secret-door-search-fixture.ts";

describe("a searched secret door", () => {
  it("can be searched again on the next turn, and a reload keeps that", () => {
    const store = new MemoryDoorStore();
    const board = hallAndNook();
    const gameContext = buildGameContextForTest(new FairDie(), {
      board,
      doorStore: store,
    });
    const canSearchSecretDoorQuery = new CanSearchSecretDoorQuery(gameContext);

    const searchSecretDoorCommand = new SearchSecretDoor(gameContext);
    searchSecretDoorCommand.call({
      characterClass: "hero",
      die: new FixedDie(6),
      pieceIdentifier: "hero",
      spaceIdentifier: "hall",
      door: SECRET_DOOR,
    });
    expect(canSearchSecretDoorQuery.call("hero", SECRET_DOOR)).toBe(false);

    const duringTheTurn = buildGameContextForTest(new FairDie(), {
      board,
      doorStore: store,
    });
    const savedTurn = duringTheTurn.turn;
    const savedCanSearchSecretDoorQuery = new CanSearchSecretDoorQuery(
      duringTheTurn,
    );
    expect(savedTurn.searchedForSecretDoors).toBe(true);
    expect(savedCanSearchSecretDoorQuery.call("hero", SECRET_DOOR)).toBe(
      false,
    );

    const beginTurnCommand = new BeginTurn(gameContext);
    beginTurnCommand.call();
    expect(canSearchSecretDoorQuery.call("hero", SECRET_DOOR)).toBe(true);

    const loaded = buildGameContextForTest(new FairDie(), {
      board,
      doorStore: store,
    });
    const loadedTurn = loaded.turn;
    const loadedCanSearchSecretDoorQuery = new CanSearchSecretDoorQuery(loaded);
    expect(loadedTurn.searchedForSecretDoors).toBe(false);
    expect(loadedCanSearchSecretDoorQuery.call("hero", SECRET_DOOR)).toBe(
      true,
    );
  });
});
