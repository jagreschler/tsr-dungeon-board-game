import type { GameContext } from "../contexts/game-context.ts";
import { TurnBegan } from "../events/turn-began.ts";
import { Turn } from "../models/turn.ts";
import { writeTurnToStore } from "../repositories/turn-repository.ts";

export class BeginTurn {
  constructor(private readonly gameContext: GameContext) {}

  run(): void {
    const player = this.gameContext.player;
    if (player.turnsToSkip > 0) {
      player.turnsToSkip -= 1;
      const skipped = new Turn();
      skipped.ended = true;
      this.gameContext.turn = skipped;
      this.save();
      return;
    }
    const turn = new Turn();
    this.gameContext.turn = turn;
    this.save();
    const eventBus = this.gameContext.eventBus;
    const began = new TurnBegan();
    eventBus.publish(began);
  }

  private save(): void {
    const doorStore = this.gameContext.doorStore;
    const turn = this.gameContext.turn;
    writeTurnToStore(doorStore, turn);
  }
}
