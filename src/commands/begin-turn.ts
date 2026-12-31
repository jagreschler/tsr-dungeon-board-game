import { ReleaseHeroFromCage } from "./release-hero-from-cage.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { TurnBegan } from "../events/turn-began.ts";
import { Turn } from "../models/turn.ts";
import { writeTurnToStore } from "../repositories/turn-repository.ts";

export class BeginTurn {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(): void {
    if (this.shouldSkipTurn() === true) {
      const player = this.gameContext.player;
      player.turnsToSkip -= 1;
      this.createSkippedTurn();
      return;
    }

    this.createNewTurn();

    const releaseHeroFromCageCommand = new ReleaseHeroFromCage(this.gameContext);
    releaseHeroFromCageCommand.call();

    const eventBus = this.gameContext.eventBus;
    const began = new TurnBegan();
    eventBus.publish(began);
  }

  private shouldSkipTurn(): boolean {
    const player = this.gameContext.player;
    return player.turnsToSkip > 0;
  }

  private createNewTurn(): void {
    const turn = new Turn();
    this.gameContext.turn = turn;
    this.save();
  }

  private createSkippedTurn(): void {
    const skipped = new Turn();
    skipped.ended = true;
    this.gameContext.turn = skipped;
    this.save();
  }

  private save(): void {
    const doorStore = this.gameContext.doorStore;
    const turn = this.gameContext.turn;
    writeTurnToStore(doorStore, turn);
  }
}
