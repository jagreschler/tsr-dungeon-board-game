import { describe, expect, it } from "vitest";
import { BeginTurn } from "../../src/commands/begin-turn.ts";
import { searchSecretDoor } from "../../src/commands/secret-door-search.ts";
import { ResetSecretDoorTurnListener } from "../../src/event-handlers/reset-secret-door-turn-listener.ts";
import { FairDie } from "../../src/models/die.ts";
import { SecretDoorDiscoveries } from "../../src/models/secret-door-discoveries.ts";
import { loadSecretDoorDiscoveries } from "../../src/repositories/secret-door-turn-record-repository.ts";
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
    const gameContext = buildGameContextForTest(new FairDie(), {
      board: hallAndNook(),
      doorStore: store,
    });
    const found = gameContext.secretDoorsFound;
    const doors = SecretDoorDiscoveries.open("hero", found);
    gameContext.secretDoorDiscoveries = doors;
    const listener = new ResetSecretDoorTurnListener(gameContext);
    listener.listenForTurnBegan();

    searchSecretDoor({
      gameContext,
      characterClass: "hero",
      die: new FixedDie(6),
      doors,
      spaceIdentifier: "hall",
      door: SECRET_DOOR,
    });
    expect(doors.maySearch()).toBe(false);

    const beginTurnCommand = new BeginTurn(gameContext);
    beginTurnCommand.run();
    expect(doors.maySearch()).toBe(true);

    const loaded = SecretDoorDiscoveries.open("hero", found);
    loadSecretDoorDiscoveries(store, loaded);
    expect(loaded.maySearch()).toBe(true);
  });
});
