import {
  monsterCombatValues,
  type MonsterCombatValues,
} from "../cards/monster-combat-values.ts";
import type { CharacterClass } from "../secret-doors/character-class.ts";
import type { Die } from "../secret-doors/die.ts";
import { EVENT_TURN_BEGAN } from "../turns/turn.ts";

export const EVENT_MONSTER_KILLED = "MonsterKilled";
export const EVENT_MONSTER_MISSED = "MonsterMissed";

export type MonsterFightDetail = {
  monsterName: string;
  spaceIdentifier: string;
  total: number;
  numberToBeat: number;
};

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
  fight.addEventListener(EVENT_MONSTER_KILLED, onResolved);
  fight.addEventListener(EVENT_MONSTER_MISSED, onResolved);
}

export class MonsterFight extends EventTarget {
  private spentRoll = false;

  constructor(
    private readonly characterClass: CharacterClass,
    private readonly die: Die,
  ) {
    super();
  }

  listenForTurnBegan(session: EventTarget): void {
    session.addEventListener(EVENT_TURN_BEGAN, () => {
      this.spentRoll = false;
    });
  }

  roll(monsterName: string, spaceIdentifier: string): void {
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
    const detail: MonsterFightDetail = {
      monsterName,
      spaceIdentifier,
      total,
      numberToBeat,
    };
    if (total >= numberToBeat) {
      this.dispatchEvent(
        new CustomEvent<MonsterFightDetail>(EVENT_MONSTER_KILLED, { detail }),
      );
      return;
    }
    this.dispatchEvent(
      new CustomEvent<MonsterFightDetail>(EVENT_MONSTER_MISSED, { detail }),
    );
  }
}
