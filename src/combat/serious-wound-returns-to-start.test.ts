import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../board/dungeon-board.ts";
import { findSpace } from "../board/find-space.ts";
import { monsterAttackDetail } from "./monster-attack-detail.ts";
import { EVENT_MONSTER_ATTACKED } from "./monster-attack.ts";
import { MONSTER_ATTACK_SERIOUS_WOUND } from "./monster-attack-result.ts";
import { prepareMissedFight } from "../test-support/missed-fight-setup.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("a serious wound", () => {
  it("sends the hero to Start and keeps the secret doors it found", () => {
    const fight = prepareMissedFight(3, true);
    const knownBefore = fight.session.play().foundSecretDoors.length;
    const attacks: { total: number; result: string }[] = [];
    fight.session.addEventListener(EVENT_MONSTER_ATTACKED, (event) => {
      const detail = monsterAttackDetail(event);
      if (detail !== undefined) {
        attacks.push({ total: detail.total, result: detail.result });
      }
    });

    fight.roll();

    const play = fight.session.play();
    const space = findSpace(dungeonBoard, play.piece.spaceIdentifier);
    const result = document.querySelector("[data-fight-result]");
    const top = fight.deck.takeTopCard();
    const bottom = fight.deck.takeTopCard();
    expect(knownBefore > 0).toBe(true);
    expect(space?.isStart).toBe(true);
    expect(play.foundSecretDoors.length).toBe(knownBefore);
    const resultText = result?.textContent ?? "";
    expect(resultText.includes("You missed")).toBe(true);
    expect(resultText.includes("Serious wound (3)")).toBe(true);
    expect(attacks).toEqual([
      { total: 3, result: MONSTER_ATTACK_SERIOUS_WOUND },
    ]);
    expect(top).toBe(fight.names.next);
    expect(bottom).toBe(fight.names.fought);
  });
});
