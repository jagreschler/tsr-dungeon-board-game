import { listen } from "../events/listen.ts";
import { MonsterAttacked } from "../events/monster-attacked.ts";
import type { MonsterAttackResult } from "../combat/monster-attack-result.ts";

export type RecordedMonsterAttack = {
  total: number;
  result: MonsterAttackResult;
};

export function recordAttacks(session: EventTarget): RecordedMonsterAttack[] {
  const attacks: RecordedMonsterAttack[] = [];
  listen(session, MonsterAttacked, (event) => {
    const attack = { total: event.total, result: event.result };
    attacks.push(attack);
  });
  return attacks;
}
