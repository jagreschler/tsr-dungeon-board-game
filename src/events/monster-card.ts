export const EVENT_MONSTER_CARD_DRAWN = "MonsterCardDrawn";
export const EVENT_MONSTER_CARD_REPLAYED = "MonsterCardReplayed";
export const EVENT_MONSTER_CARD_RETURNED = "MonsterCardReturned";

export type MonsterCardDrawnDetail = {
  monsterName: string;
};

export type MonsterCardReplayedDetail = {
  monsterName: string;
};
