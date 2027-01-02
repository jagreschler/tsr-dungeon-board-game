import type { GameContext } from "../contexts/game-context.ts";
import { GameWon } from "../events/game-won.ts";
import { HeroHasWonQuery } from "../queries/hero-has-won-query.ts";

export class ClaimVictory {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(pieceIdentifier: string): void {
    const heroHasWonQuery = new HeroHasWonQuery(this.gameContext);
    if (heroHasWonQuery.call(pieceIdentifier) === false) {
      return;
    }
    const player = this.gameContext.player;
    const characterClass = player.characterClass;
    const heroTreasure = this.gameContext.heroTreasure;
    const goldTotal = heroTreasure.goldTotal();
    const won = new GameWon(characterClass, goldTotal);
    const eventBus = this.gameContext.eventBus;
    eventBus.publish(won);
  }
}
