import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { StopAtSecretDoor } from "../../src/commands/stop-at-secret-door.ts";
import { FairDie } from "../../src/models/die.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";

function spaceBesideSecretDoor(): string | undefined {
  for (const connection of dungeonBoard.connections) {
    if (connection.kind === "secretDoor") {
      return connection.fromSpaceIdentifier;
    }
  }
  return undefined;
}

describe("stopping beside an unfound secret door", () => {
  it("ends the turn", () => {
    const gameContext = buildGameContextForTest(new FairDie(), {
      board: dungeonBoard,
    });
    const spaceIdentifier = spaceBesideSecretDoor();
    expect(spaceIdentifier === undefined).toBe(false);
    if (spaceIdentifier === undefined) {
      return;
    }
    const stopAtSecretDoorCommand = new StopAtSecretDoor(gameContext);

    stopAtSecretDoorCommand.call("hero", spaceIdentifier, "step");

    expect(gameContext.turn.ended).toBe(true);
  });
});
