export const EVENT_MONSTER_KILLED = "MonsterKilled";
export const EVENT_MONSTER_MISSED = "MonsterMissed";

export type MonsterFightDetail = {
  monsterName: string;
  spaceIdentifier: string;
  total: number;
  numberToBeat: number;
};

export function monsterFightDetail(event: Event): MonsterFightDetail | undefined {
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
  if ("monsterName" in value === false) {
    return undefined;
  }
  if (typeof value.monsterName !== "string") {
    return undefined;
  }
  if ("spaceIdentifier" in value === false) {
    return undefined;
  }
  if (typeof value.spaceIdentifier !== "string") {
    return undefined;
  }
  if ("total" in value === false) {
    return undefined;
  }
  if (typeof value.total !== "number") {
    return undefined;
  }
  if ("numberToBeat" in value === false) {
    return undefined;
  }
  if (typeof value.numberToBeat !== "number") {
    return undefined;
  }
  const detail: MonsterFightDetail = {
    monsterName: value.monsterName,
    spaceIdentifier: value.spaceIdentifier,
    total: value.total,
    numberToBeat: value.numberToBeat,
  };
  return detail;
}
