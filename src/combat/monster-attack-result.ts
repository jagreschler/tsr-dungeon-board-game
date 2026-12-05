export const MONSTER_ATTACK_KILLED = "Killed";
export const MONSTER_ATTACK_SERIOUS_WOUND = "SeriousWound";
export const MONSTER_ATTACK_LIGHT_WOUND = "LightWound";
export const MONSTER_ATTACK_STUNNED = "Stunned";
export const MONSTER_ATTACK_MISSED = "Missed";

export type MonsterAttackResult =
  | typeof MONSTER_ATTACK_KILLED
  | typeof MONSTER_ATTACK_SERIOUS_WOUND
  | typeof MONSTER_ATTACK_LIGHT_WOUND
  | typeof MONSTER_ATTACK_STUNNED
  | typeof MONSTER_ATTACK_MISSED;

export function monsterAttackResult(total: number): MonsterAttackResult {
  if (total <= 2) {
    return MONSTER_ATTACK_KILLED;
  }
  if (total === 3) {
    return MONSTER_ATTACK_SERIOUS_WOUND;
  }
  if (total <= 6) {
    return MONSTER_ATTACK_LIGHT_WOUND;
  }
  if (total <= 8) {
    return MONSTER_ATTACK_STUNNED;
  }
  return MONSTER_ATTACK_MISSED;
}
