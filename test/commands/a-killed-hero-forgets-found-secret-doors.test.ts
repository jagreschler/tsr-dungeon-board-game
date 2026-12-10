import { describe, expect, it } from "vitest";
import { ForgetSecretDoors } from "../../src/commands/forget-secret-doors.ts";
import { FairDie } from "../../src/models/die.ts";
import {
  readTurnFromStore,
  writeTurnToStore,
} from "../../src/repositories/turn-repository.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import {
  MemoryDoorStore,
  SECRET_DOOR,
} from "../../src/test-support/secret-door-search-fixture.ts";

describe("a killed hero", () => {
  it("no longer has the secret doors it found", () => {
    const store = new MemoryDoorStore();
    const gameContext = buildGameContextForTest(new FairDie(), {
      doorStore: store,
    });
    const found = gameContext.secretDoorsFound;
    found.recordFound("hero", SECRET_DOOR);
    found.recordFound("elf", SECRET_DOOR);
    const turn = gameContext.turn;
    turn.searchedForSecretDoors = true;
    turn.secretDoorsFoundThisTurn.push(SECRET_DOOR);
    writeTurnToStore(store, turn);
    const forgetSecretDoorsCommand = new ForgetSecretDoors(gameContext);

    forgetSecretDoorsCommand.execute("hero");

    expect(found.hasFound("hero", SECRET_DOOR)).toBe(false);
    expect(found.hasFound("elf", SECRET_DOOR)).toBe(true);
    const stored = readTurnFromStore(store);
    expect(stored.secretDoorsFoundThisTurn.length).toBe(0);
    expect(stored.searchedForSecretDoors).toBe(true);

    const reloaded = buildGameContextForTest(new FairDie(), {
      doorStore: store,
    });
    const loaded = reloaded.secretDoorsFound;
    expect(loaded.hasFound("hero", SECRET_DOOR)).toBe(false);
    expect(loaded.hasFound("elf", SECRET_DOOR)).toBe(true);
  });
});
