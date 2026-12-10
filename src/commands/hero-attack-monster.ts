import {
  monsterCombatValues,
  type MonsterCombatValues,
} from "../catalogs/monster-combat-values.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { BattleConcluded } from "../events/battle-concluded.ts";
import { HeroAttackFailed } from "../events/hero-attack-failed.ts";
import { MonsterKilled } from "../events/monster-killed.ts";
import type { CharacterClass } from "../models/character-class.ts";

export function combatNumber(
  values: MonsterCombatValues,
  characterClass: CharacterClass,
): number {
  if (characterClass === "elf") {
    return values.elf;
  }
  if (characterClass === "superhero") {
    return values.superhero;
  }
  if (characterClass === "wizard") {
    return values.wizard;
  }
  return values.hero;
}

export class HeroAttackMonster extends EventTarget {
  constructor(private readonly gameContext: GameContext) {
    super();
  }

  call(attack: {
    monsterName: string;
    spaceIdentifier: string;
    characterClass: CharacterClass;
  }): void {
    const monsterName = attack.monsterName;
    const spaceIdentifier = attack.spaceIdentifier;
    const characterClass = attack.characterClass;
    const turn = this.gameContext.turn;
    if (turn.hasEnded() === true) {
      return;
    }
    const values = monsterCombatValues(monsterName);
    if (values === undefined) {
      return;
    }

    const die = this.gameContext.die;
    const firstFace = die.roll();
    const secondFace = die.roll();
    const total = firstFace + secondFace;
    const numberToBeat = combatNumber(values, characterClass);
    const eventBus = this.gameContext.eventBus;
    if (total >= numberToBeat) {
      const killed = new MonsterKilled(
        monsterName,
        spaceIdentifier,
        total,
        numberToBeat,
      );
      eventBus.publish(killed);
      const concluded = new BattleConcluded();
      eventBus.publish(concluded);
      return;
    }
    const missed = new HeroAttackFailed(
      monsterName,
      spaceIdentifier,
      total,
      numberToBeat,
    );
    eventBus.publish(missed);
  }
}
