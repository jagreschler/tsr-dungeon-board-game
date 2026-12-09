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
  it("opens a found secret door on the next turn", () => {
    const board = hallAndNook();
    const events = new EventTarget();
    const gameContext = buildGameContextForTest();
    const doors = PlayerSecretDoorRecord.open("hero", gameContext);
    doors.listenForTurnBegan(events);
    const turn = new Turn(events);

    const result = searchSecretDoor({
      board,
      characterClass: "hero",
      die: new FixedDie(1),
      doors,
      spaceIdentifier: "hall",
      door: SECRET_DOOR,
    });

    expect(result?.found).toBe(true);
    expect(canStepIntoNook(board, doors.usable())).toBe(false);
    turn.begin();
    expect(canStepIntoNook(board, doors.usable())).toBe(true);
  });
});
