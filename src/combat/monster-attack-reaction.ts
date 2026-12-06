import {
  MONSTER_ATTACK_KILLED,
  MONSTER_ATTACK_LIGHT_WOUND,
  MONSTER_ATTACK_SERIOUS_WOUND,
  MONSTER_ATTACK_STUNNED,
  type MonsterAttackResult,
} from "./monster-attack-result.ts";

export type CardsDropped = "all" | "half" | "one" | "none";

export type MonsterAttackReaction = {
  goesToStart: boolean;
  retreatsToCorridor: boolean;
  forgetsSecretDoors: boolean;
  skipsNextTurn: boolean;
  cardsDropped: CardsDropped;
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
      cardsDropped: "all",
    };
  }
  if (result === MONSTER_ATTACK_SERIOUS_WOUND) {
    return {
      goesToStart: true,
      retreatsToCorridor: false,
      forgetsSecretDoors: false,
      skipsNextTurn: false,
      cardsDropped: "half",
    };
  }
  if (result === MONSTER_ATTACK_LIGHT_WOUND) {
    return {
      goesToStart: false,
      retreatsToCorridor: true,
      forgetsSecretDoors: false,
      skipsNextTurn: true,
      cardsDropped: "one",
    };
  }
  if (result === MONSTER_ATTACK_STUNNED) {
    return {
      goesToStart: false,
      retreatsToCorridor: false,
      forgetsSecretDoors: false,
      skipsNextTurn: false,
      cardsDropped: "one",
    };
  }
  return {
    goesToStart: false,
    retreatsToCorridor: false,
    forgetsSecretDoors: false,
    skipsNextTurn: false,
    cardsDropped: "none",
  };
}

export function droppedCardCount(
  cardsDropped: CardsDropped,
  heldCount: number,
): number {
  if (cardsDropped === "all") {
    return heldCount;
  }
  if (cardsDropped === "half") {
    return Math.ceil(heldCount / 2);
  }
  if (cardsDropped === "one") {
    if (heldCount === 0) {
      return 0;
    }
    return 1;
  }
  return 0;
}
