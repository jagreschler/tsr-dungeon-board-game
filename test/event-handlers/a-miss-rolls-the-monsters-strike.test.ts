import { describe, expect, it } from "vitest";
import { AttackHero } from "../../src/combat/attack-hero.ts";
import { RespondToHeroAttackListener } from "../../src/event-handlers/respond-to-hero-attack-listener.ts";
import { HeroAttackFailed } from "../../src/events/hero-attack-failed.ts";
import { HeroKilled } from "../../src/events/hero-killed.ts";
import {
  attackFaces,
  ScriptedDie,
} from "../../src/test-support/monster-fight-fixture.ts";
import { recordAttacks } from "../../src/test-support/recorded-attacks.ts";

describe("a missed swing", () => {
  it("rolls the monster's strike", () => {
    const events = new EventTarget();
    const fight = new EventTarget();
    const faces = attackFaces(2);
    const die = new ScriptedDie(faces);
    const attackHeroCommand = new AttackHero(die);
    const respondToHeroAttackListener = new RespondToHeroAttackListener(
      attackHeroCommand,
      fight,
      events,
    );
    respondToHeroAttackListener.listenForHeroAttackFailed();
    const attacks = recordAttacks(events);
    const missed = new HeroAttackFailed("monster", "room", 3, 5);
    fight.dispatchEvent(missed);

    expect(attacks).toHaveLength(1);
    const attack = attacks[0];
    if (attack === undefined) {
      throw new Error("the monster did not strike");
    }
    expect(attack.eventName).toBe(HeroKilled.eventName);
  });
});
