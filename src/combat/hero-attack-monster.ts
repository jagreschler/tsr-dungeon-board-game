import {
  monsterCombatValues,
  type MonsterCombatValues,
} from "../catalogs/monster-combat-values.ts";
import { HeroAttackFailed } from "../events/hero-attack-failed.ts";
import { listen } from "../events/listen.ts";
import { MonsterKilled } from "../events/monster-killed.ts";
import { TurnBegan } from "../events/turn-began.ts";
import type { CharacterClass } from "../models/character-class.ts";
import type { Die } from "../secret-doors/die.ts";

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

export function listenForResolvedFight(
  fight: EventTarget,
  onResolved: () => void,
): void {
  listen(fight, MonsterKilled, () => {
    onResolved();
  });
  listen(fight, HeroAttackFailed, () => {
    onResolved();
  });
}

export class HeroAttackMonster extends EventTarget {
  private spentRoll = false;

  constructor(
    private readonly characterClass: CharacterClass,
    private readonly die: Die,
  ) {
    super();
  }

  listenForTurnBegan(session: EventTarget): void {
    listen(session, TurnBegan, () => {
      this.spentRoll = false;
    });
  }

  call(attack: { monsterName: string; spaceIdentifier: string }): void {
    const monsterName = attack.monsterName;
    const spaceIdentifier = attack.spaceIdentifier;
    if (this.spentRoll) {
      return;
    }
    const values = monsterCombatValues(monsterName);
    if (values === undefined) {
      return;
    }

    this.spentRoll = true;
    const firstFace = this.die.roll();
    const secondFace = this.die.roll();
    const total = firstFace + secondFace;
    const numberToBeat = combatNumber(values, this.characterClass);
    if (total >= numberToBeat) {
      this.dispatchEvent(
        new MonsterKilled(monsterName, spaceIdentifier, total, numberToBeat),
      );
      return;
    }
    this.dispatchEvent(
      new HeroAttackFailed(monsterName, spaceIdentifier, total, numberToBeat),
    );
  }
}
