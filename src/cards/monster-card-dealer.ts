import type { RoomType } from "../board/room-type.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { HeroMoved } from "../events/hero-moved.ts";
import { listen } from "../events/listen.ts";
import { MonsterCardDrawn } from "../events/monster-card-drawn.ts";
import { MonsterCardReplayed } from "../events/monster-card-replayed.ts";
import { MonsterCardReturned } from "../events/monster-card-returned.ts";
import { MonsterKilled } from "../events/monster-killed.ts";
import { RoomEntered } from "../events/room-entered.ts";
import { TurnBegan } from "../events/turn-began.ts";
import type { Deck } from "../models/deck.ts";

type CardInPlay = {
  monsterName: string;
  spaceIdentifier: string;
};

export class MonsterCardDealer extends EventTarget {
  private card: CardInPlay | undefined;

  constructor(
    private readonly gameContext: GameContext,
    private readonly deck: Deck<string>,
  ) {
    super();
  }

  cardInPlay(): CardInPlay | undefined {
    return this.card;
  }

  listenForRoomEntered(session: EventTarget, roomType: RoomType): void {
    listen(session, RoomEntered, (event) => {
      if (event.roomType !== roomType) {
        return;
      }
      this.drawForRoom(event.spaceIdentifier);
    });
  }

  listenForMonsterKilled(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, MonsterKilled, (event) => {
      this.returnCardInPlay(event.spaceIdentifier);
    });
  }

  listenForHeroMoved(session: EventTarget): void {
    listen(session, HeroMoved, (event) => {
      this.returnCardInPlay(event.previousSpaceIdentifier);
    });
  }

  listenForTurnBegan(session: EventTarget): void {
    listen(session, TurnBegan, () => {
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
