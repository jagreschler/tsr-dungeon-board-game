export const EVENT_MONSTER_CARD_REPLAYED = "MonsterCardReplayed";

export class MonsterCardReplayed extends Event {
  static readonly eventName = EVENT_MONSTER_CARD_REPLAYED;

  readonly monsterName: string;
  readonly mustFight: boolean;

  constructor(monsterName: string, mustFight: boolean) {
    super(MonsterCardReplayed.eventName);
    this.monsterName = monsterName;
    this.mustFight = mustFight;
  }
}
