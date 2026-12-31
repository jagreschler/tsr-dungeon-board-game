import type { GameContext } from "../contexts/game-context.ts";
import { HeroCaged } from "../events/hero-caged.ts";
import { IsTrapCardQuery } from "../queries/is-trap-card-query.ts";

export class RollCageTrap {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(): void {
    const turn = this.gameContext.turn;
    if (turn.ended === true) {
      return;
    }
    const card = this.gameContext.monsterInPlay;
    if (card === undefined) {
      return;
    }
    const isTrapCardQuery = new IsTrapCardQuery();
    if (isTrapCardQuery.call(card.monsterName) === false) {
      return;
    }

    const die = this.gameContext.die;
    const turnsToSkip = die.roll();
    const eventBus = this.gameContext.eventBus;
    const caged = new HeroCaged(turnsToSkip, card.spaceIdentifier);
    eventBus.publish(caged);
  }
}
