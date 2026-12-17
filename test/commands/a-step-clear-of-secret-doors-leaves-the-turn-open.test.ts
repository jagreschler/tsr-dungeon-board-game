import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { StopAtSecretDoor } from "../../src/commands/stop-at-secret-door.ts";
import { FairDie } from "../../src/models/die.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";

function spaceClearOfSecretDoors(): string | undefined {
  const beside = new Set<string>();
  for (const connection of dungeonBoard.connections) {
    if (connection.kind === "secretDoor") {
      beside.add(connection.fromSpaceIdentifier);
    }
  }
  for (const space of dungeonBoard.spaces) {
    if (beside.has(space.identifier) === false) {
      return space.identifier;
    }
  }
  return undefined;
}

describe("a step clear of secret doors", () => {
  it("leaves the turn open", () => {
    const gameContext = buildGameContextForTest(new FairDie(), {
      board: dungeonBoard,
    });
    const spaceIdentifier = spaceClearOfSecretDoors();
    expect(spaceIdentifier === undefined).toBe(false);
    if (spaceIdentifier === undefined) {
      return;
    }
    const stopAtSecretDoorCommand = new StopAtSecretDoor(gameContext);

    stopAtSecretDoorCommand.call("hero", spaceIdentifier, "step");

    expect(gameContext.turn.ended).toBe(false);
  });
});
