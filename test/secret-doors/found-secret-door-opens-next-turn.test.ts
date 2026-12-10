import { describe, expect, it } from "vitest";
import { BeginTurn } from "../../src/commands/begin-turn.ts";
import { FairDie } from "../../src/secret-doors/die.ts";
import { SecretDoorDiscoveries } from "../../src/secret-doors/secret-door-discoveries.ts";
import { searchSecretDoor } from "../../src/secret-doors/secret-door-search.ts";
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
    const doors = SecretDoorDiscoveries.open("hero", gameContext);
    const eventBus = gameContext.eventBus;
    doors.listenForTurnBegan(eventBus);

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
