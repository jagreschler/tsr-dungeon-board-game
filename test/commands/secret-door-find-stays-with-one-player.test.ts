import { describe, expect, it } from "vitest";
import { BeginTurn } from "../../src/commands/begin-turn.ts";
import { searchSecretDoor } from "../../src/commands/secret-door-search.ts";
import { FairDie } from "../../src/models/die.ts";
import { UsableSecretDoors } from "../../src/queries/usable-secret-doors.ts";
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

    searchSecretDoor({
      gameContext: elfContext,
      characterClass: "elf",
      die: new FixedDie(1),
      pieceIdentifier: "elf",
      spaceIdentifier: "hall",
      door: SECRET_DOOR,
    });
    const beginTurnCommand = new BeginTurn(elfContext);
    beginTurnCommand.call();

    const elfUsableSecretDoorsQuery = new UsableSecretDoors(elfContext);
    const heroUsableSecretDoorsQuery = new UsableSecretDoors(heroContext);
    const elfDoors = elfUsableSecretDoorsQuery.call("elf");
    const heroDoors = heroUsableSecretDoorsQuery.call("hero");
    expect(canStepIntoNook(board, elfDoors)).toBe(true);
    expect(canStepIntoNook(board, heroDoors)).toBe(false);
  });
});
