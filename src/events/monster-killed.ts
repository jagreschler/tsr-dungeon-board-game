export const EVENT_MONSTER_KILLED = "MonsterKilled";

export class MonsterKilled extends Event {
  static readonly eventName = EVENT_MONSTER_KILLED;

  constructor(
    readonly monsterName: string,
    readonly spaceIdentifier: string,
    readonly total: number,
    readonly numberToBeat: number,
  ) {
    super(MonsterKilled.eventName);
  }
}
