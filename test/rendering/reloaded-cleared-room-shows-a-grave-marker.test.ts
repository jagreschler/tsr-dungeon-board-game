import { afterEach, describe, expect, it } from "vitest";
import { MemoryClearedRoomStore } from "../../src/test-support/cleared-room-reload-fixture.ts";
import {
  armedFight,
  mountBoard,
  spaceIdentifierOf,
} from "../../src/test-support/grave-marker-fixture.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("a room cleared before a reload", () => {
  it("shows a grave marker when the board is opened again", () => {
    const store = new MemoryClearedRoomStore();
    const roomIdentifier = spaceIdentifierOf("room");
    const first = armedFight(store);
    first.fight.call({
      monsterName: first.monsterName,
      spaceIdentifier: roomIdentifier,
      characterClass: "hero",
    });
    document.body.replaceChildren();

    const second = armedFight(store);
    const svg = mountBoard(second.session);
    const marker = svg.querySelector("[data-grave-marker]");

    expect(marker === null).toBe(false);
  });
});
