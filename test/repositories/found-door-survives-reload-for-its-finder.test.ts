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
    const found = gameContext.secretDoorsFound;
    const hero = SecretDoorDiscoveries.open("hero", found);
    gameContext.secretDoorDiscoveries = hero;
    const listener = new ResetSecretDoorTurnListener(gameContext);
    listener.listenForTurnBegan();
    searchSecretDoor({
      gameContext,
      characterClass: "hero",
      die: new FixedDie(2),
      doors: hero,
      spaceIdentifier: "hall",
      door: SECRET_DOOR,
    });
    const beginTurnCommand = new BeginTurn(gameContext);
    beginTurnCommand.run();

    const loadedHero = SecretDoorDiscoveries.open("hero", found);
    const loadedElf = SecretDoorDiscoveries.open("elf", found);

    expect(canStepIntoNook(board, loadedHero.usable())).toBe(true);
    expect(canStepIntoNook(board, loadedElf.usable())).toBe(false);
  });
});
