import type { GameContext } from "../contexts/game-context.ts";
import { writeHeroTreasureToStore } from "../repositories/hero-treasure-repository.ts";

export class SaveHeroTreasure {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(): void {
    const heroTreasure = this.gameContext.heroTreasure;
    const cards = heroTreasure.heldCards();
    const heroTreasureStore = this.gameContext.heroTreasureStore;
    writeHeroTreasureToStore(heroTreasureStore, cards);
  }
}
