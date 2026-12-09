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

describe("a found secret door", () => {
  it("stays open for the finder after a reload and shut for anyone else", () => {
    const board = hallAndNook();
    const store = new MemoryDoorStore();
    const events = new EventTarget();
    const die = new FairDie();
    const gameContext = buildGameContextForTest(die, { doorStore: store });
    const hero = PlayerSecretDoorRecord.open("hero", gameContext);
    hero.listenForTurnBegan(events);
    const turn = new Turn(events);
    searchSecretDoor({
      board,
      characterClass: "hero",
      die: new FixedDie(2),
      doors: hero,
      spaceIdentifier: "hall",
      door: SECRET_DOOR,
    });
    turn.begin();

    const loadedHero = PlayerSecretDoorRecord.open("hero", gameContext);
    const loadedElf = PlayerSecretDoorRecord.open("elf", gameContext);

    expect(canStepIntoNook(board, loadedHero.usable())).toBe(true);
    expect(canStepIntoNook(board, loadedElf.usable())).toBe(false);
  });
});
