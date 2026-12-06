export const EVENT_MONSTER_CARD_DRAWN = "MonsterCardDrawn";

export class MonsterCardDrawn extends Event {
  constructor(readonly monsterName: string) {
    super(EVENT_MONSTER_CARD_DRAWN);
  }
}
