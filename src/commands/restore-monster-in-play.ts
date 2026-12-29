import type { GameContext } from "../contexts/game-context.ts";
import { MonsterCardReplayed } from "../events/monster-card-replayed.ts";
import { SavedMonsterInPlayQuery } from "../queries/saved-monster-in-play-query.ts";
import { MonsterDeckForRoomQuery } from "../queries/monster-deck-for-room-query.ts";

export class RestoreMonsterInPlay {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(): void {
    const savedMonsterInPlayQuery = new SavedMonsterInPlayQuery(
      this.gameContext,
    );
    const monsterInPlay = savedMonsterInPlayQuery.call();
    if (monsterInPlay === undefined) {
      return;
    }

    const monsterDeckForRoomQuery = this.monsterDeckForRoomQuery();
    const monsterDeck = monsterDeckForRoomQuery.call(
      monsterInPlay.spaceIdentifier,
    );
    if (monsterDeck === undefined) {
      return;
    }
    const removed = monsterDeck.remove(monsterInPlay.monsterName);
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

  private monsterDeckForRoomQuery(): MonsterDeckForRoomQuery {
    const monsterDeckForRoomQuery = new MonsterDeckForRoomQuery(
      this.gameContext,
    );
    return monsterDeckForRoomQuery;
  }
}
