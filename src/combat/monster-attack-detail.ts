import type { MonsterAttackDetail } from "./monster-attack.ts";
import {
  MONSTER_ATTACK_KILLED,
  MONSTER_ATTACK_LIGHT_WOUND,
  MONSTER_ATTACK_MISSED,
  MONSTER_ATTACK_SERIOUS_WOUND,
  MONSTER_ATTACK_STUNNED,
  type MonsterAttackResult,
} from "./monster-attack-result.ts";

export function monsterAttackDetail(
  event: Event,
): MonsterAttackDetail | undefined {
  if ((event instanceof CustomEvent) === false) {
    return undefined;
  }
  const value: unknown = event.detail;
  if (typeof value !== "object") {
    return undefined;
  }
  if (value === null) {
    return undefined;
  }
  const monsterName = readName(value);
  const spaceIdentifier = readSpace(value);
  const total = readTotal(value);
  const result = readResult(value);
  if (monsterName === undefined) {
    return undefined;
  }
  if (spaceIdentifier === undefined) {
    return undefined;
  }
  if (total === undefined) {
    return undefined;
  }
  if (result === undefined) {
    return undefined;
  }
  const detail: MonsterAttackDetail = {
    monsterName,
    spaceIdentifier,
    total,
    result,
  };
  return detail;
}

function readName(value: object): string | undefined {
  if ("monsterName" in value === false) {
    return undefined;
  }
  if (typeof value.monsterName !== "string") {
    return undefined;
  }
  return value.monsterName;
}

function readSpace(value: object): string | undefined {
  if ("spaceIdentifier" in value === false) {
    return undefined;
  }
  if (typeof value.spaceIdentifier !== "string") {
    return undefined;
  }
  return value.spaceIdentifier;
}

function readTotal(value: object): number | undefined {
  if ("total" in value === false) {
    return undefined;
  }
  if (typeof value.total !== "number") {
    return undefined;
  }
  return value.total;
}

function readResult(value: object): MonsterAttackResult | undefined {
  if ("result" in value === false) {
    return undefined;
  }
  if (value.result === MONSTER_ATTACK_KILLED) {
    return MONSTER_ATTACK_KILLED;
  }
  if (value.result === MONSTER_ATTACK_SERIOUS_WOUND) {
    return MONSTER_ATTACK_SERIOUS_WOUND;
  }
  if (value.result === MONSTER_ATTACK_LIGHT_WOUND) {
    return MONSTER_ATTACK_LIGHT_WOUND;
  }
  if (value.result === MONSTER_ATTACK_STUNNED) {
    return MONSTER_ATTACK_STUNNED;
  }
  if (value.result === MONSTER_ATTACK_MISSED) {
    return MONSTER_ATTACK_MISSED;
  }
  return undefined;
}
