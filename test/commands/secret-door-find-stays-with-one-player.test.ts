import { describe, expect, it } from "vitest";
import { BeginTurn } from "../../src/commands/begin-turn.ts";
import { searchSecretDoor } from "../../src/commands/secret-door-search.ts";
import { ResetSecretDoorTurnListener } from "../../src/event-handlers/reset-secret-door-turn-listener.ts";
import { FairDie } from "../../src/models/die.ts";
import { SecretDoorDiscoveries } from "../../src/models/secret-door-discoveries.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import {
  canStepIntoNook,
  FixedDie,
  hallAndNook,
  SECRET_DOOR,
} from "../../src/test-support/secret-door-search-fixture.ts";

describe("secret door search", () => {
  it("does not share a found secret door with another player", () => {
    const board = hallAndNook();
    const elfContext = buildGameContextForTest(new FairDie(), { board });
    const heroContext = buildGameContextForTest();
    const elfFound = elfContext.secretDoorsFound;
    const heroFound = heroContext.secretDoorsFound;
    const elfDoors = SecretDoorDiscoveries.open("elf", elfFound);
    const heroDoors = SecretDoorDiscoveries.open("hero", heroFound);
    elfContext.secretDoorDiscoveries = elfDoors;
    const listener = new ResetSecretDoorTurnListener(elfContext);
    listener.listenForTurnBegan();

    searchSecretDoor({
      gameContext: elfContext,
      characterClass: "elf",
      die: new FixedDie(1),
      doors: elfDoors,
      spaceIdentifier: "hall",
      door: SECRET_DOOR,
    });
    const beginTurnCommand = new BeginTurn(elfContext);
    beginTurnCommand.run();

    expect(canStepIntoNook(board, elfDoors.usable())).toBe(true);
    expect(canStepIntoNook(board, heroDoors.usable())).toBe(false);
  });
});
