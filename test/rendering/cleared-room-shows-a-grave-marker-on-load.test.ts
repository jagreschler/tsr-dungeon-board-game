import { afterEach, describe, expect, it } from "vitest";
import { HeroAttackMonster } from "../../src/commands/hero-attack-monster.ts";
import {
  armedFight,
  mountBoard,
  spaceIdentifierOf,
} from "../support/grave-marker-fixture.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("a room cleared before the board is drawn", () => {
  it("shows a grave marker when the board loads", () => {
    const roomIdentifier = spaceIdentifierOf("room");
    const armed = armedFight();
    const gameContext = armed.session.gameContext;
    const heroAttackMonsterCommand = new HeroAttackMonster(gameContext);
    heroAttackMonsterCommand.call({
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
