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

describe("a monster attack beside a secret door", () => {
  it("leaves the turn open", () => {
    const gameContext = buildGameContextForTest(new FairDie(), {
      board: dungeonBoard,
    });
    const spaceIdentifier = spaceBesideSecretDoor();
    expect(spaceIdentifier === undefined).toBe(false);
    if (spaceIdentifier === undefined) {
      return;
    }
    const stopAtSecretDoorCommand = new StopAtSecretDoor(gameContext);

    stopAtSecretDoorCommand.call("hero", spaceIdentifier, "monsterAttack");

    expect(gameContext.turn.ended).toBe(false);
  });
});
