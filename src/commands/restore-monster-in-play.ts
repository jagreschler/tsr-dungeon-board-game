import type { GameContext } from "../contexts/game-context.ts";
import { MonsterCardReplayed } from "../events/monster-card-replayed.ts";
import type { Deck } from "../models/deck.ts";
import { SavedMonsterInPlayQuery } from "../queries/saved-monster-in-play-query.ts";

export class RestoreMonsterInPlay {
  private readonly gameContext: GameContext;
  private readonly deck: Deck<string>;

  constructor(gameContext: GameContext, deck: Deck<string>) {
    this.gameContext = gameContext;
    this.deck = deck;
  }

  call(): void {
    const savedMonsterInPlayQuery = new SavedMonsterInPlayQuery(
      this.gameContext,
    );
    const monsterInPlay = savedMonsterInPlayQuery.call();
    if (monsterInPlay === undefined) {
      return;
    }

    const removed = this.deck.remove(monsterInPlay.monsterName);
    if (removed === false) {
      return;
    }

    this.gameContext.monsterInPlay = monsterInPlay;
    const turn = this.gameContext.turn;
    if (turn.ended === true) {
      return;
    }

    const eventBus = this.gameContext.eventBus;
    const replayed = new MonsterCardReplayed(
      monsterInPlay.monsterName,
      monsterInPlay.mustFight,
    );
    eventBus.publish(replayed);
  }
}
