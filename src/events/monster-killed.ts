export const EVENT_MONSTER_KILLED = "MonsterKilled";

export class MonsterKilled extends Event {
  constructor(
    readonly monsterName: string,
    readonly spaceIdentifier: string,
    readonly total: number,
    readonly numberToBeat: number,
  ) {
    super(EVENT_MONSTER_KILLED);
  }
}
