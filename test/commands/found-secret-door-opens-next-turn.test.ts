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
  it("opens a found secret door on the next turn", () => {
    const board = hallAndNook();
    const gameContext = buildGameContextForTest(new FairDie(), { board });
    const found = gameContext.secretDoorsFound;
    const doors = SecretDoorDiscoveries.open("hero", found);
    gameContext.secretDoorDiscoveries = doors;
    const listener = new ResetSecretDoorTurnListener(gameContext);
    listener.listenForTurnBegan();

    const result = searchSecretDoor({
      gameContext,
      characterClass: "hero",
      die: new FixedDie(1),
      doors,
      spaceIdentifier: "hall",
      door: SECRET_DOOR,
    });

    expect(result?.found).toBe(true);
    expect(canStepIntoNook(board, doors.usable())).toBe(false);
    const beginTurnCommand = new BeginTurn(gameContext);
    beginTurnCommand.run();
    expect(canStepIntoNook(board, doors.usable())).toBe(true);
  });
});
