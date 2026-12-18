import { afterEach, describe, expect, it } from "vitest";
import {
  armedFight,
  mountBoard,
  spaceIdentifierOf,
} from "../../src/test-support/grave-marker-fixture.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("killing a room monster", () => {
  it("shows a grave marker on that room", () => {
    const roomIdentifier = spaceIdentifierOf("room");
    const armed = armedFight();
    const svg = mountBoard(armed.session);

    armed.fight.call({
      monsterName: armed.monsterName,
      spaceIdentifier: roomIdentifier,
      characterClass: "hero",
    });

    const marker = svg.querySelector(
      `[data-grave-marker][data-space-identifier='${roomIdentifier}']`,
    );
    expect(marker === null).toBe(false);
  });
});
