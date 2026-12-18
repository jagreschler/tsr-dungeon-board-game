import { afterEach, describe, expect, it } from "vitest";
import { EVENT_HERO_STUNNED } from "../../src/events/hero-stunned.ts";
import { EVENT_HERO_UNHARMED } from "../../src/events/hero-unharmed.ts";
import { prepareMissedFight } from "../support/missed-fight-setup.ts";
import { recordAttacks } from "../support/recorded-attacks.ts";

const stayed: readonly (readonly [number, string, string])[] = [
  [7, "You are stunned", EVENT_HERO_STUNNED],
  [8, "You are stunned", EVENT_HERO_STUNNED],
  [9, "The monster missed you", EVENT_HERO_UNHARMED],
  [12, "The monster missed you", EVENT_HERO_UNHARMED],
];

afterEach(() => {
  const freshBody = document.createElement("body");
  document.body.replaceWith(freshBody);
});

describe("a stunned or missed monster attack", () => {
  it.each(stayed)(
    "a roll of %s leaves the hero in the room able to fight again",
    (total, words, eventName) => {
      const fight = prepareMissedFight(total);
      const eventBus = fight.session.gameContext.eventBus;
      const attacks = recordAttacks(eventBus);

      fight.roll();

      const wounded = fight.session.heroTurnState();
      const result = document.querySelector("[data-fight-result]");
      expect(wounded.piece.spaceIdentifier).toBe(fight.roomIdentifier);
      expect(wounded.turnHasEnded).toBe(true);
      const resultText = result?.textContent ?? "";
      expect(resultText.includes("You missed")).toBe(true);
      expect(resultText.includes(`${words} (${total})`)).toBe(true);
      expect(attacks).toEqual([{ total, eventName }]);

      fight.session.beginNextTurn();
      const next = fight.session.heroTurnState();
      const replay = document.querySelector("[data-monster-card-overlay]");
      const roll = replay?.querySelector("[data-roll-attack]");
      const replayText = replay?.textContent ?? "";
      expect(next.turnHasEnded).toBe(false);
      expect(next.piece.spaceIdentifier).toBe(fight.roomIdentifier);
      expect(next.spacesHeroCanMoveTo.size > 0).toBe(true);
      expect(replayText.includes(fight.names.fought)).toBe(true);
      expect(replayText.includes(fight.names.next)).toBe(false);
      expect(roll instanceof HTMLButtonElement).toBe(true);
      if (roll instanceof HTMLButtonElement) {
        expect(roll.disabled).toBe(false);
      }
    },
  );
});
