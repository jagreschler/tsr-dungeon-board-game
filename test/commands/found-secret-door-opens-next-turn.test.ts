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
  it("opens a found secret door on the next turn", () => {
    const board = hallAndNook();
    const gameContext = buildGameContextForTest(new FairDie(), { board });
    const usableSecretDoorsQuery = new UsableSecretDoorsQuery(gameContext);

    const searchSecretDoorCommand = new SearchSecretDoor(gameContext);
    const result = searchSecretDoorCommand.call({
      characterClass: "hero",
      die: new FixedDie(1),
      pieceIdentifier: "hero",
      spaceIdentifier: "hall",
      door: SECRET_DOOR,
    });

    expect(result?.found).toBe(true);
    const shutThisTurn = usableSecretDoorsQuery.call("hero");
    expect(canStepIntoNook(board, shutThisTurn)).toBe(false);
    const beginTurnCommand = new BeginTurn(gameContext);
    beginTurnCommand.call();
    const openNextTurn = usableSecretDoorsQuery.call("hero");
    expect(canStepIntoNook(board, openNextTurn)).toBe(true);
  });
});
