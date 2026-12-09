import { describe, expect, it } from "vitest";
import { ForgetSecretDoors } from "../../src/commands/forget-secret-doors.ts";
import {
  readSecretDoorTurnRecordFromStore,
  writeSecretDoorTurnRecordToStore,
} from "../../src/repositories/secret-door-turn-record-repository.ts";
import { FairDie } from "../../src/secret-doors/die.ts";
import { secretDoorIdentifier } from "../../src/secret-doors/secret-door-list.ts";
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
    const doorIdentifier = secretDoorIdentifier(SECRET_DOOR);
    writeSecretDoorTurnRecordToStore(store, "hero", {
      alreadySearched: true,
      unopenedDoorIdentifiers: [doorIdentifier],
    });
    const forgetSecretDoorsCommand = new ForgetSecretDoors(gameContext);

    forgetSecretDoorsCommand.execute("hero");

    expect(found.hasFound("hero", SECRET_DOOR)).toBe(false);
    expect(found.hasFound("elf", SECRET_DOOR)).toBe(true);
    const turnRecord = readSecretDoorTurnRecordFromStore(store, "hero");
    expect(turnRecord.unopenedDoorIdentifiers.length).toBe(0);
    expect(turnRecord.alreadySearched).toBe(true);

    const reloaded = buildGameContextForTest(new FairDie(), {
      doorStore: store,
    });
    const loaded = reloaded.secretDoorsFound;
    expect(loaded.hasFound("hero", SECRET_DOOR)).toBe(false);
    expect(loaded.hasFound("elf", SECRET_DOOR)).toBe(true);
  });
});
