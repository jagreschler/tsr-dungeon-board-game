export const EVENT_MONSTER_SURVIVED = "MonsterSurvived";

export class MonsterSurvived extends Event {
  static readonly eventName = EVENT_MONSTER_SURVIVED;

  constructor(
    readonly monsterName: string,
    readonly spaceIdentifier: string,
    readonly total: number,
    readonly numberToBeat: number,
  ) {
    super(MonsterSurvived.eventName);
  }
}
