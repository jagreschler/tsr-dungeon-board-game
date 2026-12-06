import {
  MONSTER_ATTACK_RESULTS,
  type MonsterAttackResult,
} from "../combat/monster-attack-result.ts";

export const EVENT_MONSTER_ATTACKED = "MonsterAttacked";

export type MonsterAttackDetail = {
  monsterName: string;
  spaceIdentifier: string;
  heroTotal: number;
  total: number;
  result: MonsterAttackResult;
};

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
  const heroTotal = readHeroTotal(value);
  const total = readTotal(value);
  const result = readResult(value);
  if (monsterName === undefined) {
    return undefined;
  }
  if (spaceIdentifier === undefined) {
    return undefined;
  }
  if (heroTotal === undefined) {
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
    heroTotal,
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

function readHeroTotal(value: object): number | undefined {
  if ("heroTotal" in value === false) {
    return undefined;
  }
  if (typeof value.heroTotal !== "number") {
    return undefined;
  }
  return value.heroTotal;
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
  const result = MONSTER_ATTACK_RESULTS.find(
    (candidate) => candidate === value.result,
  );
  return result;
}
