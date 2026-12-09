import { findSpace } from "../board/find-space.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { TreasureFound } from "../events/treasure-found.ts";
import type { TreasureCard } from "../models/treasure-card.ts";

export class DiscoverNewTreasure {
  constructor(private readonly gameContext: GameContext) {}

  execute(spaceIdentifier: string): void {
    const board = this.gameContext.board;
    const space = findSpace(board, spaceIdentifier);
    if (space === undefined) {
      return;
    }
    if (space.kind !== "room") {
      return;
    }
    const deck = this.gameContext.treasureDecks[space.level];
    if (deck === undefined) {
      return;
    }
    const drawn = deck.draw();
    if (drawn === undefined) {
      return;
    }
    const heroTreasure = this.gameContext.heroTreasure;
    heroTreasure.receive(drawn);
    this.publishFound(drawn);
  }

  private publishFound(card: TreasureCard): void {
    const heroTreasure = this.gameContext.heroTreasure;
    const eventBus = this.gameContext.eventBus;
    const found = new TreasureFound(
      card.name,
      card.gold,
      heroTreasure.goldTotal(),
    );
    eventBus.publish(found);
  }
}
