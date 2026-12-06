export const EVENT_MONSTER_CARD_REPLAYED = "MonsterCardReplayed";

export class MonsterCardReplayed extends Event {
  constructor(readonly monsterName: string) {
    super(EVENT_MONSTER_CARD_REPLAYED);
  }
}
