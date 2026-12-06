import {
  EVENT_MONSTER_ATTACKED,
  MonsterAttacked,
} from "../events/monster-attacked.ts";
import type { MonsterAttackResult } from "../combat/monster-attack-result.ts";

export type RecordedMonsterAttack = {
  total: number;
  result: MonsterAttackResult;
};

export function recordAttacks(session: EventTarget): RecordedMonsterAttack[] {
  const attacks: RecordedMonsterAttack[] = [];
  session.addEventListener(EVENT_MONSTER_ATTACKED, (event) => {
    if ((event instanceof MonsterAttacked) === false) {
      return;
    }
    const attack = { total: event.total, result: event.result };
    attacks.push(attack);
  });
  return attacks;
}
