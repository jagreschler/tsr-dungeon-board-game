import { describe, expect, it } from "vitest";
import { FairDie } from "../../src/models/die.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";
import {
  canWalkThroughTheRoom,
  clearTheRoom,
  MemoryClearedRoomStore,
} from "../support/cleared-room-reload-fixture.ts";

describe("a cleared room", () => {
  it("is still walked through after a reload", () => {
    const store = new MemoryClearedRoomStore();
    clearTheRoom(store);

    const die = new FairDie();
    const gameContext = buildGameContextForTest(die, { clearedRoomStore: store });
    const reloaded = gameContext.clearedRooms;

    expect(canWalkThroughTheRoom(reloaded)).toBe(true);
  });
});
