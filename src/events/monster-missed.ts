export const EVENT_MONSTER_MISSED = "MonsterMissed";

export class MonsterMissed extends Event {
  static readonly eventName = EVENT_MONSTER_MISSED;

  constructor(
    readonly monsterName: string,
    readonly spaceIdentifier: string,
    readonly total: number,
    readonly numberToBeat: number,
  ) {
    super(MonsterMissed.eventName);
  }
}
