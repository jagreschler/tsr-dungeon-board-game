import type { MonsterAttackDetail } from "../events/monster-attack-detail.ts";
import {
  MONSTER_ATTACK_KILLED,
  MONSTER_ATTACK_LIGHT_WOUND,
  MONSTER_ATTACK_SERIOUS_WOUND,
  MONSTER_ATTACK_STUNNED,
  type MonsterAttackResult,
} from "./monster-attack-result.ts";

export function monsterAttackWords(result: MonsterAttackResult): string {
  if (result === MONSTER_ATTACK_KILLED) {
    return "You were killed";
  }
  if (result === MONSTER_ATTACK_SERIOUS_WOUND) {
    return "Serious wound";
  }
  if (result === MONSTER_ATTACK_LIGHT_WOUND) {
    return "Light wound";
  }
  if (result === MONSTER_ATTACK_STUNNED) {
    return "You are stunned";
  }
  return "The monster missed you";
}

export function monsterAttackLabel(detail: MonsterAttackDetail): string {
  const words = monsterAttackWords(detail.result);
  const heroLine = `You missed (${detail.heroTotal})`;
  const monsterLine = `${words} (${detail.total})`;
  return `${heroLine}. ${monsterLine}`;
}
