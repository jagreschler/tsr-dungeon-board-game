import type { RoomType } from "../models/room-type.ts";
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
import type { MonsterInPlay } from "../models/monster-in-play.ts";

export class MonsterCardDealer {
  private readonly gameContext: GameContext;
  private readonly deck: Deck<string>;

  constructor(gameContext: GameContext, deck: Deck<string>) {
    this.gameContext = gameContext;
    this.deck = deck;
  }

  cardInPlay(): MonsterInPlay | undefined {
    return this.gameContext.monsterInPlay;
  }

  listenForRoomEntered(roomType: RoomType): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, RoomEntered, (event) => {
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

  listenForHeroMoved(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, HeroMoved, (event) => {
      this.returnCardInPlay(event.previousSpaceIdentifier);
    });
  }

  listenForTurnBegan(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, TurnBegan, () => {
      this.replayCardInPlay();
    });
  }

  drawForRoom(spaceIdentifier: string): void {
    if (this.gameContext.monsterInPlay !== undefined) {
      return;
    }

    const monsterName = this.deck.draw();
    if (monsterName === undefined) {
      return;
    }

    this.gameContext.monsterInPlay = {
      monsterName,
      spaceIdentifier,
      mustFight: true,
    };
    const eventBus = this.gameContext.eventBus;
    const drawn = new MonsterCardDrawn(monsterName);
    eventBus.publish(drawn);
  }

  returnCardInPlay(spaceIdentifier: string): void {
    const card = this.gameContext.monsterInPlay;
    if (card === undefined) {
      return;
    }
    if (card.spaceIdentifier !== spaceIdentifier) {
      return;
    }

    this.deck.putOnBottom(card.monsterName);
    this.gameContext.monsterInPlay = undefined;
    const eventBus = this.gameContext.eventBus;
    const returned = new MonsterCardReturned();
    eventBus.publish(returned);
  }

  private replayCardInPlay(): void {
    const card = this.gameContext.monsterInPlay;
    if (card === undefined) {
      return;
    }

    this.gameContext.monsterInPlay = {
      monsterName: card.monsterName,
      spaceIdentifier: card.spaceIdentifier,
      mustFight: false,
    };
    const eventBus = this.gameContext.eventBus;
    const replayed = new MonsterCardReplayed(card.monsterName, false);
    eventBus.publish(replayed);
  }
}
