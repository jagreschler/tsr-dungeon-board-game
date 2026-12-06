export const EVENT_MONSTER_CARD_REPLAYED = "MonsterCardReplayed";

export class MonsterCardReplayed extends Event {
  static readonly eventName = EVENT_MONSTER_CARD_REPLAYED;

  constructor(readonly monsterName: string) {
    super(MonsterCardReplayed.eventName);
  }
}
