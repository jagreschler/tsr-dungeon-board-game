import { describe, expect, it } from "vitest";
import { Turn } from "../../src/turns/turn.ts";
import { SecretDoorDiscoveries } from "../../src/secret-doors/secret-door-discoveries.ts";
import { searchSecretDoor } from "../../src/secret-doors/secret-door-search.ts";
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
    const elfDoors = SecretDoorDiscoveries.open("elf", {});
    const heroDoors = SecretDoorDiscoveries.open("hero", {});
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
