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
  MemoryDoorStore,
  SECRET_DOOR,
} from "../../src/test-support/secret-door-search-fixture.ts";
describe("a found secret door", () => {
  it("stays open for the finder after a reload and shut for anyone else", () => {
    const board = hallAndNook();
    const store = new MemoryDoorStore();
    const die = new FairDie();
    const gameContext = buildGameContextForTest(die, {
      doorStore: store,
      board,
    });
    const usableSecretDoorsQuery = new UsableSecretDoorsQuery(gameContext);
    const searchSecretDoorCommand = new SearchSecretDoor(gameContext);
    searchSecretDoorCommand.call({
      characterClass: "hero",
      die: new FixedDie(2),
      pieceIdentifier: "hero",
      spaceIdentifier: "hall",
      door: SECRET_DOOR,
    });
    const beginTurnCommand = new BeginTurn(gameContext);
    beginTurnCommand.call();

    const openForHero = usableSecretDoorsQuery.call("hero");
    const openForElf = usableSecretDoorsQuery.call("elf");

    expect(canStepIntoNook(board, openForHero)).toBe(true);
    expect(canStepIntoNook(board, openForElf)).toBe(false);
  });
});
