import { describe, expect, it } from "vitest";
import { BeginTurn } from "../../src/commands/begin-turn.ts";
import { searchSecretDoor } from "../../src/commands/secret-door-search.ts";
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

    searchSecretDoor({
      gameContext: elfContext,
      characterClass: "elf",
      die: new FixedDie(1),
      doors: elfDoors,
      pieceIdentifier: "elf",
      spaceIdentifier: "hall",
      door: SECRET_DOOR,
    });
    const beginTurnCommand = new BeginTurn(elfContext);
    beginTurnCommand.call();

    const elfTurn = elfContext.turn;
    const heroTurn = heroContext.turn;
    expect(canStepIntoNook(board, elfDoors.usable(elfTurn))).toBe(true);
    expect(canStepIntoNook(board, heroDoors.usable(heroTurn))).toBe(false);
  });
});
