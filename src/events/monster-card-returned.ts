export const EVENT_MONSTER_CARD_RETURNED = "MonsterCardReturned";

export class MonsterCardReturned extends Event {
  static readonly eventName = EVENT_MONSTER_CARD_RETURNED;

  constructor() {
    super(MonsterCardReturned.eventName);
  }
}
