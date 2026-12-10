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
  MemoryDoorStore,
  SECRET_DOOR,
} from "../../src/test-support/secret-door-search-fixture.ts";
describe("secret door search", () => {
  it("remembers found secret doors after they are stored in the repository and loaded", () => {
    const board = hallAndNook();
    const store = new MemoryDoorStore();
    const die = new FairDie();
    const gameContext = buildGameContextForTest(die, {
      doorStore: store,
      board,
    });
    const doors = SecretDoorDiscoveries.open("hero", gameContext);
    const eventBus = gameContext.eventBus;
    doors.listenForTurnBegan(eventBus);

    searchSecretDoor({
      gameContext,
      characterClass: "hero",
      die: new FixedDie(2),
      doors,
      spaceIdentifier: "hall",
      door: SECRET_DOOR,
    });
    const beginTurnCommand = new BeginTurn(gameContext);
    beginTurnCommand.run();
    const loaded = SecretDoorDiscoveries.open("hero", gameContext);

    expect(canStepIntoNook(board, loaded.usable())).toBe(true);
    expect(canStepIntoNook(board, [])).toBe(false);
  });
});