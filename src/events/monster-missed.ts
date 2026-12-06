export const EVENT_MONSTER_MISSED = "MonsterMissed";

export class MonsterMissed extends Event {
  constructor(
    readonly monsterName: string,
    readonly spaceIdentifier: string,
    readonly total: number,
    readonly numberToBeat: number,
  ) {
    super(EVENT_MONSTER_MISSED);
  }
}
