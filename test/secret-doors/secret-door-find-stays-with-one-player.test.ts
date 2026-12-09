import { describe, expect, it } from "vitest";
import { Turn } from "../../src/turns/turn.ts";
import { PlayerSecretDoorRecord } from "../../src/secret-doors/player-secret-door-record.ts";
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
    const elfContext = buildGameContextForTest();
    const heroContext = buildGameContextForTest();
    const elfDoors = PlayerSecretDoorRecord.open("elf", elfContext);
    const heroDoors = PlayerSecretDoorRecord.open("hero", heroContext);
    elfDoors.listenForTurnBegan(events);
    const turn = new Turn(events);

    searchSecretDoor({
      board,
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
