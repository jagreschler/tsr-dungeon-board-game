import { afterEach, describe, expect, it } from "vitest";
import {
  armedFight,
  mountBoard,
  spaceIdentifierOf,
} from "../../src/test-support/grave-marker-fixture.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("a room cleared before the board is drawn", () => {
  it("shows a grave marker when the board loads", () => {
    const roomIdentifier = spaceIdentifierOf("room");
    const armed = armedFight();
    armed.fight.call({
      monsterName: armed.monsterName,
      spaceIdentifier: roomIdentifier,
      characterClass: "hero",
    });

    const svg = mountBoard(armed.session);

    const marker = svg.querySelector(
      `[data-grave-marker][data-space-identifier='${roomIdentifier}']`,
    );
    expect(marker === null).toBe(false);
  });
});
