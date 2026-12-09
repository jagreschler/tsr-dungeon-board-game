import { describe, expect, it } from "vitest";
import { FairDie } from "../../src/secret-doors/die.ts";
import { Turn } from "../../src/turns/turn.ts";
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
  it("does not share a found secret door with another player", () => {
    const board = hallAndNook();
    const events = new EventTarget();
    const elfContext = buildGameContextForTest(new FairDie(), { board });
    const heroContext = buildGameContextForTest();
    const elfDoors = SecretDoorDiscoveries.open("elf", elfContext);
    const heroDoors = SecretDoorDiscoveries.open("hero", heroContext);
    elfDoors.listenForTurnBegan(events);
    const turn = new Turn(events);

    searchSecretDoor({
      gameContext: elfContext,
      characterClass: "elf",
      die: new FixedDie(1),
      doors: elfDoors,
      spaceIdentifier: "hall",
      door: SECRET_DOOR,
    });
    turn.begin();

    expect(canStepIntoNook(board, elfDoors.usable())).toBe(true);
    expect(canStepIntoNook(board, heroDoors.usable())).toBe(false);
  });
});
