import { describe, expect, it } from "vitest";
import { HeroAttackMonster } from "../../src/commands/hero-attack-monster.ts";
import { AllowAnotherAttackListener } from "../../src/event-handlers/allow-another-attack-listener.ts";
import { listen } from "../../src/events/listen.ts";
import { MonsterKilled } from "../../src/events/monster-killed.ts";
import { TurnBegan } from "../../src/events/turn-began.ts";
import type { CharacterClass } from "../../src/models/character-class.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import {
  meetingFaces,
  numberForClass,
  ScriptedDie,
  twoMonsterNames,
} from "../../src/test-support/monster-fight-fixture.ts";

const characterClass: CharacterClass = "hero";

describe("the next turn", () => {
  it("allows another attack", () => {
    const names = twoMonsterNames(characterClass);
    const numberToBeat = numberForClass(names.fought, characterClass);
    const faces = meetingFaces(numberToBeat);
    const die = new ScriptedDie([faces[0], faces[1], faces[0], faces[1]]);
    const gameContext = buildGameContextForTest(die);
    const heroAttackMonsterCommand = new HeroAttackMonster(gameContext);
    const allowAnotherAttackListener = new AllowAnotherAttackListener(
      gameContext,
    );
    allowAnotherAttackListener.listenForTurnBegan(heroAttackMonsterCommand);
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

    expect(kills).toHaveLength(1);

    const sessionEvents = gameContext.events;
    sessionEvents.dispatchEvent(new TurnBegan());
    heroAttackMonsterCommand.call(attack);

    expect(kills).toHaveLength(2);
  });
});
