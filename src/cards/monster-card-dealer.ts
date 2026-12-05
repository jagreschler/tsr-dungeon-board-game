import {
  EVENT_ROOM_ENTERED,
  roomEnteredDetail,
  type RoomType,
} from "../board/room-type.ts";
import { monsterFightDetail } from "../combat/monster-fight-detail.ts";
import { EVENT_MONSTER_KILLED } from "../combat/monster-fight.ts";
import { EVENT_SPACE_LEFT, spaceLeftDetail } from "../movement/space-left.ts";
import { EVENT_TURN_BEGAN } from "../turns/turn.ts";
import { MonsterDeck } from "./monster-deck.ts";

export const EVENT_MONSTER_CARD_DRAWN = "MonsterCardDrawn";
export const EVENT_MONSTER_CARD_REPLAYED = "MonsterCardReplayed";
export const EVENT_MONSTER_CARD_RETURNED = "MonsterCardReturned";

export type MonsterCardDrawnDetail = {
  monsterName: string;
};

export type MonsterCardReplayedDetail = {
  monsterName: string;
};

type CardInPlay = {
  monsterName: string;
  spaceIdentifier: string;
};

export class MonsterCardDealer extends EventTarget {
  private card: CardInPlay | undefined;

  constructor(private readonly deck: MonsterDeck) {
    super();
  }

  cardInPlay(): CardInPlay | undefined {
    return this.card;
  }

  listenForRoomEntered(session: EventTarget, roomType: RoomType): void {
    session.addEventListener(EVENT_ROOM_ENTERED, (event) => {
      const detail = roomEnteredDetail(event);
      if (detail === undefined) {
        return;
      }
      if (detail.roomType !== roomType) {
        return;
      }
      this.drawForRoom(detail.spaceIdentifier);
    });
  }

  listenForMonsterKilled(fight: EventTarget): void {
    fight.addEventListener(EVENT_MONSTER_KILLED, (event) => {
      const detail = monsterFightDetail(event);
      if (detail === undefined) {
        return;
      }
      this.returnCardInPlay(detail.spaceIdentifier);
    });
  }

  listenForSpaceLeft(session: EventTarget): void {
    session.addEventListener(EVENT_SPACE_LEFT, (event) => {
      const detail = spaceLeftDetail(event);
      if (detail === undefined) {
        return;
      }
      this.returnCardInPlay(detail.spaceIdentifier);
    });
  }

  listenForTurnBegan(session: EventTarget): void {
    session.addEventListener(EVENT_TURN_BEGAN, () => {
      this.replayCardInPlay();
    });
  }

  drawForRoom(spaceIdentifier: string): void {
    if (this.card !== undefined) {
      return;
    }

    const monsterName = this.deck.takeTopCard();
    if (monsterName === undefined) {
      return;
    }

    this.card = { monsterName, spaceIdentifier };
    const detail: MonsterCardDrawnDetail = { monsterName };
    this.dispatchEvent(
      new CustomEvent<MonsterCardDrawnDetail>(EVENT_MONSTER_CARD_DRAWN, {
        detail,
      }),
    );
  }

  returnCardInPlay(spaceIdentifier: string): void {
    const card = this.card;
    if (card === undefined) {
      return;
    }
    if (card.spaceIdentifier !== spaceIdentifier) {
      return;
    }

    this.deck.putOnBottom(card.monsterName);
    this.card = undefined;
    this.dispatchEvent(new CustomEvent(EVENT_MONSTER_CARD_RETURNED));
  }

  private replayCardInPlay(): void {
    const card = this.card;
    if (card === undefined) {
      return;
    }

    const detail: MonsterCardReplayedDetail = {
      monsterName: card.monsterName,
    };
    this.dispatchEvent(
      new CustomEvent<MonsterCardReplayedDetail>(EVENT_MONSTER_CARD_REPLAYED, {
        detail,
      }),
    );
  }
}
