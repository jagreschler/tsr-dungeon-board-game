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

describe("a found secret door", () => {
  it("stays open for the finder after a reload and shut for anyone else", () => {
    const board = hallAndNook();
    const store = new MemoryDoorStore();
    const events = new EventTarget();
    const hero = SecretDoorDiscoveries.open("hero", { doorStore: store });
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

    const loadedHero = SecretDoorDiscoveries.open("hero", { doorStore: store });
    const loadedElf = SecretDoorDiscoveries.open("elf", { doorStore: store });

    expect(canStepIntoNook(board, loadedHero.usable())).toBe(true);
    expect(canStepIntoNook(board, loadedElf.usable())).toBe(false);
  });
});
