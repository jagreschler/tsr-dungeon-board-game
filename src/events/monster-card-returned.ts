export const EVENT_MONSTER_CARD_RETURNED = "MonsterCardReturned";

export class MonsterCardReturned extends Event {
  constructor() {
    super(EVENT_MONSTER_CARD_RETURNED);
  }
}
