import { ResetSecretDoorTurn } from "../commands/reset-secret-door-turn.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { listen } from "../events/listen.ts";
import { TurnBegan } from "../events/turn-began.ts";

export class ResetSecretDoorTurnListener {
  private readonly resetSecretDoorTurnCommand: ResetSecretDoorTurn;

  constructor(private readonly gameContext: GameContext) {
    this.resetSecretDoorTurnCommand = new ResetSecretDoorTurn(gameContext);
  }

  listenForTurnBegan(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, TurnBegan, () => {
      this.resetSecretDoorTurnCommand.execute();
    });
  }
}
