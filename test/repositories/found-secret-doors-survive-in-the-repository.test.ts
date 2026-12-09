import { describe, expect, it } from "vitest";
import { FairDie } from "../../src/secret-doors/die.ts";
import { PlayerSecretDoorRecord } from "../../src/secret-doors/player-secret-door-record.ts";
import { searchSecretDoor } from "../../src/secret-doors/secret-door-search.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import {
  canStepIntoNook,
  FixedDie,
  hallAndNook,
  MemoryDoorStore,
  SECRET_DOOR,
} from "../../src/test-support/secret-door-search-fixture.ts";
import { Turn } from "../../src/turns/turn.ts";

describe("secret door search", () => {
  it("remembers found secret doors after they are stored in the repository and loaded", () => {
    const board = hallAndNook();
    const store = new MemoryDoorStore();
    const events = new EventTarget();
    const die = new FairDie();
    const gameContext = buildGameContextForTest(die, { doorStore: store });
    const doors = PlayerSecretDoorRecord.open("hero", gameContext);
    doors.listenForTurnBegan(events);
    const turn = new Turn(events);

    searchSecretDoor({
      board,
      characterClass: "hero",
      die: new FixedDie(2),
      doors,
      spaceIdentifier: "hall",
      door: SECRET_DOOR,
    });
    turn.begin();
    const loaded = PlayerSecretDoorRecord.open("hero", gameContext);

    expect(canStepIntoNook(board, loaded.usable())).toBe(true);
    expect(canStepIntoNook(board, [])).toBe(false);
  });
});