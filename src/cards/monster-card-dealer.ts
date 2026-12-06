import type { RoomType } from "../board/room-type.ts";
import {
  EVENT_MONSTER_KILLED,
  MonsterKilled,
} from "../events/monster-killed.ts";
import { MonsterCardDrawn } from "../events/monster-card-drawn.ts";
import { MonsterCardReplayed } from "../events/monster-card-replayed.ts";
import { MonsterCardReturned } from "../events/monster-card-returned.ts";
import {
  EVENT_ROOM_ENTERED,
  RoomEntered,
} from "../events/room-entered.ts";
import { EVENT_SPACE_LEFT, SpaceLeft } from "../events/space-left.ts";
import { EVENT_TURN_BEGAN } from "../events/turn-began.ts";
import type { Deck } from "./deck.ts";

type CardInPlay = {
  monsterName: string;
  spaceIdentifier: string;
};

export class MonsterCardDealer extends EventTarget {
  private card: CardInPlay | undefined;

  constructor(private readonly deck: Deck<string>) {
    super();
  }

  cardInPlay(): CardInPlay | undefined {
    return this.card;
  }

  listenForRoomEntered(session: EventTarget, roomType: RoomType): void {
    session.addEventListener(EVENT_ROOM_ENTERED, (event) => {
      if ((event instanceof RoomEntered) === false) {
        return;
      }
      if (event.roomType !== roomType) {
        return;
      }
      this.drawForRoom(event.spaceIdentifier);
    });
  }

  listenForMonsterKilled(fight: EventTarget): void {
    fight.addEventListener(EVENT_MONSTER_KILLED, (event) => {
      if ((event instanceof MonsterKilled) === false) {
        return;
      }
      this.returnCardInPlay(event.spaceIdentifier);
    });
  }

  listenForSpaceLeft(session: EventTarget): void {
    session.addEventListener(EVENT_SPACE_LEFT, (event) => {
      if ((event instanceof SpaceLeft) === false) {
        return;
      }
      this.returnCardInPlay(event.spaceIdentifier);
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

    const monsterName = this.deck.draw();
    if (monsterName === undefined) {
      return;
    }

    this.card = { monsterName, spaceIdentifier };
    this.dispatchEvent(new MonsterCardDrawn(monsterName));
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
    this.dispatchEvent(new MonsterCardReturned());
  }

  private replayCardInPlay(): void {
    const card = this.card;
    if (card === undefined) {
      return;
    }

    this.dispatchEvent(new MonsterCardReplayed(card.monsterName));
  }
}
