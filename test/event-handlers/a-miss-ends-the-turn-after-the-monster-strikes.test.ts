import { describe, expect, it } from "vitest";
import { HeroAttackMonster } from "../../src/commands/hero-attack-monster.ts";
import { EndTurnAfterBattleListener } from "../../src/event-handlers/end-turn-after-battle-listener.ts";
import { RespondToHeroAttackListener } from "../../src/event-handlers/respond-to-hero-attack-listener.ts";
import { HeroLightlyWounded } from "../../src/events/hero-lightly-wounded.ts";
import { listen } from "../../src/events/listen.ts";
import { TurnEnded } from "../../src/events/turn-ended.ts";
import type { CharacterClass } from "../../src/models/character-class.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import {
  attackFaces,
  missingFaces,
  numberForClass,
  ScriptedDie,
  twoMonsterNames,
} from "../../src/test-support/monster-fight-fixture.ts";

const characterClass: CharacterClass = "hero";

describe("a missed attack", () => {
  it("ends the turn after the monster strikes back", () => {
    const names = twoMonsterNames(characterClass);
    const numberToBeat = numberForClass(names.fought, characterClass);
    const heroMiss = missingFaces(numberToBeat);
    const monsterWound = attackFaces(5);
    const die = new ScriptedDie([
      heroMiss[0],
      heroMiss[1],
      monsterWound[0],
      monsterWound[1],
    ]);
    const gameContext = buildGameContextForTest(die);
    const sessionEvents = gameContext.events;
    const heard: string[] = [];
    listen(sessionEvents, HeroLightlyWounded, () => {
      heard.push(HeroLightlyWounded.eventName);
    });
    listen(sessionEvents, TurnEnded, () => {
      heard.push(TurnEnded.eventName);
    });
    const endTurnAfterBattleListener = new EndTurnAfterBattleListener(
      gameContext,
    );
    endTurnAfterBattleListener.listenForBattleConcluded();
    const respondToHeroAttackListener = new RespondToHeroAttackListener(
      gameContext,
    );
    respondToHeroAttackListener.listenForHeroAttackFailed(sessionEvents);
    const heroAttackMonsterCommand = new HeroAttackMonster(gameContext);

    heroAttackMonsterCommand.call({
      monsterName: names.fought,
      spaceIdentifier: "room",
      characterClass,
    });

    const turn = gameContext.turn;
    expect(turn.hasEnded()).toBe(true);
    expect(heard).toEqual([
      HeroLightlyWounded.eventName,
      TurnEnded.eventName,
    ]);
  });
});
