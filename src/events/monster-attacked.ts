import type { MonsterAttackResult } from "../combat/monster-attack-result.ts";

export const EVENT_MONSTER_ATTACKED = "MonsterAttacked";

export class MonsterAttacked extends Event {
  static readonly eventName = EVENT_MONSTER_ATTACKED;

  constructor(
    readonly monsterName: string,
    readonly spaceIdentifier: string,
    readonly heroTotal: number,
    readonly total: number,
    readonly result: MonsterAttackResult,
  ) {
    super(MonsterAttacked.eventName);
  }
}
