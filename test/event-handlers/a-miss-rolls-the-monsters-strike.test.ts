import { describe, expect, it } from "vitest";
import { RespondToHeroAttackListener } from "../../src/event-handlers/respond-to-hero-attack-listener.ts";
import { MonsterSurvived } from "../../src/events/monster-survived.ts";
import { HeroKilled } from "../../src/events/hero-killed.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import {
  attackFaces,
  ScriptedDie,
} from "../../src/test-support/monster-fight-fixture.ts";
import { recordAttacks } from "../../src/test-support/recorded-attacks.ts";

describe("a missed swing", () => {
  it("rolls the monster's strike", () => {
    const sessionEvents = new EventTarget();
    const faces = attackFaces(2);
    const die = new ScriptedDie(faces);
    const gameContext = buildGameContextForTest(die);
    const eventBus = gameContext.eventBus;
    const respondToHeroAttackListener = new RespondToHeroAttackListener(
      gameContext,
    );
    respondToHeroAttackListener.listenForMonsterSurvived(sessionEvents);
    const attacks = recordAttacks(sessionEvents);
    const survived = new MonsterSurvived("monster", "room", 3, 5);
    eventBus.publish(survived);

    expect(attacks).toHaveLength(1);
    const attack = attacks[0];
    if (attack === undefined) {
      throw new Error("the monster did not strike");
    }
    expect(attack.eventName).toBe(HeroKilled.eventName);
  });
});
