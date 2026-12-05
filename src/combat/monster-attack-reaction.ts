import {
  MONSTER_ATTACK_KILLED,
  MONSTER_ATTACK_LIGHT_WOUND,
  MONSTER_ATTACK_SERIOUS_WOUND,
  type MonsterAttackResult,
} from "./monster-attack-result.ts";

export type MonsterAttackReaction = {
  goesToStart: boolean;
  retreatsToCorridor: boolean;
  forgetsSecretDoors: boolean;
  skipsNextTurn: boolean;
};

export function reactionToMonsterAttack(
  result: MonsterAttackResult,
): MonsterAttackReaction {
  if (result === MONSTER_ATTACK_KILLED) {
    return {
      goesToStart: true,
      retreatsToCorridor: false,
      forgetsSecretDoors: true,
      skipsNextTurn: false,
    };
  }
  if (result === MONSTER_ATTACK_SERIOUS_WOUND) {
    return {
      goesToStart: true,
      retreatsToCorridor: false,
      forgetsSecretDoors: false,
      skipsNextTurn: false,
    };
  }
  if (result === MONSTER_ATTACK_LIGHT_WOUND) {
    return {
      goesToStart: false,
      retreatsToCorridor: true,
      forgetsSecretDoors: false,
      skipsNextTurn: true,
    };
  }
  return {
    goesToStart: false,
    retreatsToCorridor: false,
    forgetsSecretDoors: false,
    skipsNextTurn: false,
  };
}
