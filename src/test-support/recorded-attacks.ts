import { monsterAttackDetail } from "../events/monster-attack-detail.ts";
import { EVENT_MONSTER_ATTACKED } from "../events/monster-attack-detail.ts";
import type { MonsterAttackResult } from "../combat/monster-attack-result.ts";

export type RecordedMonsterAttack = {
  total: number;
  result: MonsterAttackResult;
};

export function recordAttacks(session: EventTarget): RecordedMonsterAttack[] {
  const attacks: RecordedMonsterAttack[] = [];
  session.addEventListener(EVENT_MONSTER_ATTACKED, (event) => {
    const detail = monsterAttackDetail(event);
    if (detail === undefined) {
      return;
    }
    const attack = { total: detail.total, result: detail.result };
    attacks.push(attack);
  });
  return attacks;
}
