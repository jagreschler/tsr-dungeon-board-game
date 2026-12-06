import { describe, expect, it } from "vitest";
import { SecretDoorDiscoveries } from "../secret-doors/secret-door-discoveries.ts";
import { searchSecretDoor } from "../secret-doors/secret-door-search.ts";
import {
  canStepIntoNook,
  FixedDie,
  hallAndNook,
  MemoryDoorStore,
  SECRET_DOOR,
} from "../test-support/secret-door-search-fixture.ts";
import { Turn } from "../turns/turn.ts";

describe("secret door search", () => {
  it("remembers found secret doors after they are saved and loaded", () => {
    const board = hallAndNook();
    const store = new MemoryDoorStore();
    const events = new EventTarget();
    const doors = SecretDoorDiscoveries.open("hero", { doorStore: store });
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
    const loaded = SecretDoorDiscoveries.open("hero", { doorStore: store });

    expect(canStepIntoNook(board, loaded.usable())).toBe(true);
    expect(canStepIntoNook(board, [])).toBe(false);
  });
});