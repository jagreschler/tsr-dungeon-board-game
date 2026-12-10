import { describe, expect, it } from "vitest";
import { BeginTurn } from "../../src/commands/begin-turn.ts";
import { HeroAttackMonster } from "../../src/commands/hero-attack-monster.ts";
import { EndTurnAfterBattleListener } from "../../src/event-handlers/end-turn-after-battle-listener.ts";
import { listen } from "../../src/events/listen.ts";
import { MonsterKilled } from "../../src/events/monster-killed.ts";
import type { CharacterClass } from "../../src/models/character-class.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import {
  meetingFaces,
  numberForClass,
  ScriptedDie,
  twoMonsterNames,
} from "../../src/test-support/monster-fight-fixture.ts";

const characterClass: CharacterClass = "hero";

describe("an ended turn", () => {
  it("allows no attack until the next turn begins", () => {
    const names = twoMonsterNames(characterClass);
    const numberToBeat = numberForClass(names.fought, characterClass);
    const faces = meetingFaces(numberToBeat);
    const die = new ScriptedDie([faces[0], faces[1], faces[0], faces[1]]);
    const gameContext = buildGameContextForTest(die);
    const heroAttackMonsterCommand = new HeroAttackMonster(gameContext);
    const endTurnAfterBattleListener = new EndTurnAfterBattleListener(
      gameContext,
    );
    endTurnAfterBattleListener.listenForBattleConcluded();
    const turn = gameContext.turn;
    const eventBus = gameContext.eventBus;
    const kills: MonsterKilled[] = [];
    listen(eventBus, MonsterKilled, (event) => {
      kills.push(event);
    });
    const attack = {
      monsterName: names.fought,
      spaceIdentifier: "room",
      characterClass,
    };

    heroAttackMonsterCommand.call(attack);
    heroAttackMonsterCommand.call(attack);

    expect(turn.hasEnded()).toBe(true);
    expect(kills).toHaveLength(1);

    const beginTurnCommand = new BeginTurn(gameContext);
    beginTurnCommand.run();
    heroAttackMonsterCommand.call(attack);

    expect(kills).toHaveLength(2);
  });
});
