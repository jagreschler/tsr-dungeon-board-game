import { afterEach, describe, expect, it } from "vitest";
import {
  MONSTER_ATTACK_MISSED,
  MONSTER_ATTACK_STUNNED,
} from "./monster-attack-result.ts";
import { prepareMissedFight } from "../test-support/missed-fight-setup.ts";
import { recordAttacks } from "../test-support/recorded-attacks.ts";

const stayed: readonly (readonly [number, string, string])[] = [
  [7, "You are stunned", MONSTER_ATTACK_STUNNED],
  [8, "You are stunned", MONSTER_ATTACK_STUNNED],
  [9, "The monster missed you", MONSTER_ATTACK_MISSED],
  [12, "The monster missed you", MONSTER_ATTACK_MISSED],
];

afterEach(() => {
  const freshBody = document.createElement("body");
  document.body.replaceWith(freshBody);
});

describe("a stunned or missed monster attack", () => {
  it.each(stayed)(
    "a roll of %s leaves the hero in the room able to fight again",
    (total, words, resultName) => {
      const fight = prepareMissedFight(total);
      const attacks = recordAttacks(fight.session);

      fight.roll();

      const wounded = fight.session.play();
      const result = document.querySelector("[data-fight-result]");
      expect(wounded.piece.spaceIdentifier).toBe(fight.roomIdentifier);
      expect(wounded.turnHasEnded).toBe(true);
      const resultText = result?.textContent ?? "";
      expect(resultText.includes("You missed")).toBe(true);
      expect(resultText.includes(`${words} (${total})`)).toBe(true);
      expect(attacks).toEqual([{ total, result: resultName }]);

      fight.session.beginNextTurn();
      const next = fight.session.play();
      const replay = document.querySelector("[data-monster-card-overlay]");
      const roll = replay?.querySelector("[data-roll-attack]");
      const replayText = replay?.textContent ?? "";
      expect(next.turnHasEnded).toBe(false);
      expect(next.piece.spaceIdentifier).toBe(fight.roomIdentifier);
      expect(next.stepCounts.size > 0).toBe(true);
      expect(replayText.includes(fight.names.fought)).toBe(true);
      expect(replayText.includes(fight.names.next)).toBe(false);
      expect(roll instanceof HTMLButtonElement).toBe(true);
      if (roll instanceof HTMLButtonElement) {
        expect(roll.disabled).toBe(false);
      }
    },
  );
});
