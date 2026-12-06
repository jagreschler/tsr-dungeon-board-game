export const EVENT_MONSTER_CARD_DRAWN = "MonsterCardDrawn";

export class MonsterCardDrawn extends Event {
  static readonly eventName = EVENT_MONSTER_CARD_DRAWN;

  constructor(readonly monsterName: string) {
    super(MonsterCardDrawn.eventName);
  }
}
