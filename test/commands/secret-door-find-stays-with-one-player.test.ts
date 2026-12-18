import { describe, expect, it } from "vitest";
import { BeginTurn } from "../../src/commands/begin-turn.ts";
import { SearchSecretDoor } from "../../src/commands/search-secret-door.ts";
import { FairDie } from "../../src/models/die.ts";
import { UsableSecretDoorsQuery } from "../../src/queries/usable-secret-doors-query.ts";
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

    const searchSecretDoorCommand = new SearchSecretDoor(elfContext);
    searchSecretDoorCommand.call({
      characterClass: "elf",
      die: new FixedDie(1),
      pieceIdentifier: "elf",
      spaceIdentifier: "hall",
      door: SECRET_DOOR,
    });
    const beginTurnCommand = new BeginTurn(elfContext);
    beginTurnCommand.call();

    const elfUsableSecretDoorsQuery = new UsableSecretDoorsQuery(elfContext);
    const heroUsableSecretDoorsQuery = new UsableSecretDoorsQuery(heroContext);
    const elfDoors = elfUsableSecretDoorsQuery.call("elf");
    const heroDoors = heroUsableSecretDoorsQuery.call("hero");
    expect(canStepIntoNook(board, elfDoors)).toBe(true);
    expect(canStepIntoNook(board, heroDoors)).toBe(false);
  });
});
