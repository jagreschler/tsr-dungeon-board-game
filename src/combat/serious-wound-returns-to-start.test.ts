import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../board/dungeon-board.ts";
import { findSpace } from "../board/find-space.ts";
import { EVENT_HERO_SERIOUSLY_WOUNDED } from "../events/hero-seriously-wounded.ts";
import { prepareMissedFight } from "../test-support/missed-fight-setup.ts";
import { recordAttacks } from "../test-support/recorded-attacks.ts";

afterEach(() => {
  const freshBody = document.createElement("body");
  document.body.replaceWith(freshBody);
});

describe("a serious wound", () => {
  it("sends the hero to Start and keeps the secret doors it found", () => {
    const fight = prepareMissedFight(3, true);
    const knownBefore = fight.session.play().foundSecretDoors.length;
    const attacks = recordAttacks(fight.session);

    fight.roll();

    const play = fight.session.play();
    const space = findSpace(dungeonBoard, play.piece.spaceIdentifier);
    const result = document.querySelector("[data-fight-result]");
    const top = fight.deck.draw();
    const bottom = fight.deck.draw();
    expect(knownBefore > 0).toBe(true);
    expect(space?.isStart).toBe(true);
    expect(play.foundSecretDoors.length).toBe(knownBefore);
    const resultText = result?.textContent ?? "";
    expect(resultText.includes("You missed")).toBe(true);
    expect(resultText.includes("Serious wound (3)")).toBe(true);
    expect(attacks).toEqual([
      { total: 3, eventName: EVENT_HERO_SERIOUSLY_WOUNDED },
    ]);
    expect(top).toBe(fight.names.next);
    expect(bottom).toBe(fight.names.fought);
  });
});
